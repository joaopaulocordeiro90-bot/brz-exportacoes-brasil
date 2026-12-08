#!/usr/bin/env python3
from pathlib import Path
import json, hashlib, os, subprocess, shutil
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1]; B=R/'.v52-baseline'; C=R/'.v53-candidate'; screenshots=R/'v53-screenshots';screenshots.mkdir(exist_ok=True)
for f in C.rglob('*.js'): subprocess.run(['node','--check',str(f)],check=True,capture_output=True)
def dig(v):return hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
screens=['scr-exp','scr-lin','scr-corn','scr-mdic','scr-cg','scr-base','scr-desk']
tabs=['program','commitment','pipeline','execution','official','corridors','radar']
def capture(page):
    return page.evaluate("""()=>({mdic:MDIC,db:DB,physical:BRZ_PHYSICAL_PAYLOAD,operational:CORN_PROGRAM})""")
def visit(page,folder):
    errs=[]
    page.on('pageerror',lambda e:errs.append(str(e)))
    page.goto((folder/'index.html').as_uri(),wait_until='load',timeout=60000)
    page.wait_for_function('typeof BRZ_PHYSICAL_READY !== "undefined"',timeout=30000)
    page.evaluate('async()=>{await BRZ_PHYSICAL_READY}')
    page.wait_for_timeout(500)
    result={'data':dig(capture(page)),'screens':{},'tabs':{},'specs':{}}
    for s in screens:
        page.evaluate('(id)=>show(id)',s);page.wait_for_timeout(120)
        result['screens'][s]=page.evaluate("""s=>({cards:document.querySelectorAll('#'+s+' .p-card').length,svg:document.querySelectorAll('#'+s+' svg').length})""",s)
        if s!='scr-desk':
            specs=page.evaluate("""s=>[...document.querySelectorAll('#'+s+' .p-card[data-card]')].filter(c=>c.querySelector('.chart')).map(c=>{try{return [c.dataset.card,specFor(c.dataset.card,c)]}catch(e){return [c.dataset.card,{error:String(e)}]}})""",s)
            result['specs'][s]=dig(specs)
    for tab in tabs:
        page.locator('[data-desk-tab="'+tab+'"]').click(timeout=6000);page.wait_for_timeout(100)
        result['tabs'][tab]=page.evaluate("""()=>({cards:document.querySelectorAll('#desk-content .p-card').length,svg:document.querySelectorAll('#desk-content svg').length,kpi:[...document.querySelectorAll('#desk-content .desk-kpis')].map(x=>x.innerText)})""")
    page.evaluate('()=>show("scr-mdic")')
    for prod in ['Soja','Milho','Frango','Suíno']:
        page.locator('[data-mdic="'+prod+'"]').click(timeout=6000)
        assert page.evaluate('()=>MDIC_CUR')==prod
    page.evaluate('()=>BRZI18N.set("en")')
    assert page.evaluate('()=>BRZI18N.current()') in ('en','en-US')
    page.evaluate('()=>BRZI18N.set("pt")')
    result['errors']=errs
    return result
with sync_playwright() as p:
    executable=shutil.which('google-chrome') or shutil.which('chromium')
    browser=p.chromium.launch(executable_path=executable,headless=True,args=['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage'])
    baseline=browser.new_page(viewport={'width':1440,'height':1000})
    candidate=browser.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
    baseline.route('http**://**/*',lambda route:route.abort())
    candidate.route('http**://**/*',lambda route:route.abort())
    # Test actual public access screen without revealing or guessing the production password.
    gatepage=browser.new_page(viewport={'width':1440,'height':1000})
    gatepage.route('http**://**/*',lambda route:route.abort())
    gatepage.goto((C/'index.html').as_uri(),wait_until='load',timeout=60000)
    gate=gatepage.locator('#brz-access-gate')
    assert gate.is_visible()
    assert gatepage.locator('#brz-gate-heading').inner_text()=='Acesso ao painel'
    assert gatepage.locator('.topnav').evaluate("(e)=>getComputedStyle(e).visibility")=='hidden'
    gatepage.screenshot(path=str(screenshots/'access-desktop.png'))
    gatepage.set_viewport_size({'width':390,'height':844})
    gatepage.screenshot(path=str(screenshots/'access-mobile.png'))
    field=gatepage.locator('#brz-gate-password')
    field.fill('test-invalid-'+os.urandom(12).hex())
    gatepage.locator('#brz-gate-show').click()
    assert field.get_attribute('type')=='text'
    gatepage.locator('#brz-gate-show').click()
    gatepage.locator('#brz-gate-form button[type=submit]').click()
    gatepage.wait_for_function("document.querySelector('#brz-gate-error').textContent.length>0")
    assert gate.is_visible() and 'Senha incorreta' in gatepage.locator('#brz-gate-error').inner_text()
    # Exercise the same PBKDF2 code with a synthetic test-only credential in a separate local fixture.
    import tempfile,re
    with tempfile.TemporaryDirectory() as tmp:
        fixture=Path(tmp)
        handler=(C/'js/core/gate-handler.js').read_text()
        salt=bytes.fromhex(re.search(r"KDF_SALT='([0-9a-f]+)'",handler).group(1))
        iters=int(re.search(r'ITERATIONS=(\d+)',handler).group(1))
        pwd='fixture-'+os.urandom(16).hex()
        digest=hashlib.pbkdf2_hmac('sha256',pwd.encode(),salt,iters).hex()
        handler=re.sub(r"EXPECTED_HASH='[0-9a-f]+'","EXPECTED_HASH='"+digest+"'",handler,count=1)
        (fixture/'index.html').write_text('<!doctype html><html><head><meta charset="utf-8"><style>'+(C/'css/brz-gate.css').read_text()+'</style></head><body>'+(R/'tools/reference-usa/gate-brasil.html').read_text()+'<script>'+handler+'</script></body></html>')
        fp=browser.new_page()
        fp.goto((fixture/'index.html').as_uri())
        fp.locator('#brz-gate-password').fill(pwd)
        fp.locator('#brz-gate-form button[type=submit]').click()
        fp.locator('#brz-access-gate').wait_for(state='hidden',timeout=10000)
        fp.close()
    gatepage.close()
    # Test granted-session UI only; the real production verifier remains unchanged.
    candidate.add_init_script("try{sessionStorage.setItem('brz_brasil_local_gate_until_v2',String(Date.now()+3600000))}catch(e){}")
    a=visit(baseline,B);b=visit(candidate,C)
    assert candidate.locator('#brz-access-gate').is_hidden()
    candidate.evaluate('()=>show("scr-menu")')
    assert candidate.locator('#scr-menu .newscard').count()==8
    assert candidate.locator('#scr-menu .newscard .ov').count()==8
    assert candidate.locator('#scr-menu .newscard').first.evaluate("(e)=>getComputedStyle(e).height")=='340px'
    candidate.locator('#scr-menu .newscard[data-go="scr-base"]').focus()
    candidate.keyboard.press('Enter')
    assert candidate.locator('#scr-base').evaluate("(e)=>e.classList.contains('on')")
    candidate.evaluate('()=>show("scr-menu")')
    navfit=candidate.locator('#topmenu').evaluate("(e)=>({width:e.clientWidth,scroll:e.scrollWidth})")
    assert navfit['scroll']<=navfit['width']+2,navfit
    assert 'card-indicadores.svg' in candidate.locator('#scr-menu [data-go="scr-desk"]').get_attribute('style')
    assert 'card-safras.jpg' in candidate.locator('#scr-menu [data-programs-open]').get_attribute('style')
    gate_checks={'visible_before_login':True,'invalid_rejected':True,'show_hide_password':True,'synthetic_credential_verified':True,'session_restore':True,'home_cards':8,'keyboard_entry':True,'desktop_nav':navfit,'home_art':'Safras institutional imagery; no US flag','production_password':'same USA verifier; plaintext not tested','security':'local interface gate, not protection of public files'}

    assert not a['errors'],a['errors']
    assert not b['errors'],b['errors']
    for key in ('data','screens','tabs','specs'):assert a[key]==b[key],(key,a[key],b[key])
    tested={}
    for screen in ('scr-exp','scr-lin','scr-corn','scr-mdic','scr-cg'):
        candidate.evaluate('(s)=>show(s)',screen)
        cards=candidate.evaluate("""s=>[...document.querySelectorAll('#'+s+' .p-card[data-card]')].filter(c=>c.querySelector('.mini.dyn')&&c.getBoundingClientRect().width>0).map(c=>{try{let sp=specFor(c.dataset.card,c);return [c.dataset.card,sp&&sp.kind,sp&&brzNativeCompatible(sp)]}catch(e){return null}}).filter(Boolean)""",screen)
        for id,kind,native in cards:
            if not kind or kind in tested:continue
            card=candidate.locator('[data-card="'+id+'"]').first
            card.locator('.mini.dyn').click(timeout=6000)
            card.locator('.chart.dynon').wait_for(timeout=10000)
            if native:
                card.locator('.ndyn-svg svg').wait_for(timeout=10000)
            else:
                card.locator('.chart.dynon svg').first.wait_for(timeout=10000)
            tested[kind]={'id':id,'native':native}
            card.locator('.mini.dyn').click(timeout=6000)
            candidate.wait_for_timeout(60)
    assert tested and any(v['native'] for v in tested.values()),tested
    for screen in ['scr-menu','scr-exp','scr-corn','scr-mdic','scr-desk']:
        candidate.evaluate('(s)=>show(s)',screen);candidate.wait_for_timeout(120)
        candidate.screenshot(path=str(screenshots/(screen+'-desktop.png')),full_page=False)
    candidate.set_viewport_size({'width':390,'height':844})
    for screen in ['scr-menu','scr-exp','scr-corn','scr-mdic','scr-desk']:
        candidate.evaluate('(s)=>show(s)',screen);candidate.wait_for_timeout(120)
        candidate.screenshot(path=str(screenshots/(screen+'-mobile.png')),full_page=False)
    fit_checks={}
    for width in (1440,390):
        candidate.set_viewport_size({'width':width,'height':844})
        candidate.evaluate('()=>show("scr-mdic")')
        candidate.locator('[data-mdic="Suíno"]').click(timeout=6000)
        candidate.evaluate('()=>BRZ_AXIS_FIT.run()')
        candidate.wait_for_timeout(200)
        fit=candidate.evaluate("""()=>{const svg=[...document.querySelectorAll('#scr-mdic .p-card .chart > svg')].find(s=>s.getBoundingClientRect().width>0&&[...s.querySelectorAll('text.xlab')].filter(e=>/^20[0-9]{2}$/.test(e.textContent.trim())).length>=8);if(!svg)return {error:'annual chart not found'};const r=svg.getBoundingClientRect(),all=[...svg.querySelectorAll('text.xlab')].filter(e=>/^20[0-9]{2}$/.test(e.textContent.trim())),vis=all.filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>({label:e.textContent,r:e.getBoundingClientRect()})).sort((a,b)=>a.r.left-b.r.left);const overlap=vis.some((a,i)=>i&&a.r.left<vis[i-1].r.right-.5);const clipped=[...svg.querySelectorAll('text.ytick,text.xlab')].filter(e=>getComputedStyle(e).visibility!=='hidden').some(e=>{const b=e.getBoundingClientRect();return b.width&&(b.left<r.left-.8||b.right>r.right+.8||b.top<r.top-.8||b.bottom>r.bottom+.8)});return {all:all.length,visible:vis.map(a=>a.label),overlap,clipped,font:getComputedStyle(all[0]).fontSize,fit:svg.dataset.brzAxisFit}}""")
        assert fit.get('fit')=='1' and fit['all']>=8 and not fit['overlap'] and not fit['clipped'] and fit['font']=='13px',fit
        fit_checks[str(width)]=fit
        candidate.screenshot(path=str(screenshots/('mdic-axis-fit-'+str(width)+'.png')),full_page=False)
    fixes=json.loads((R/'tools/i18n-date-fixes.json').read_text())
    translation_checks=candidate.evaluate("""fixes=>Object.entries(fixes).map(([pt,en])=>({pt,expected:en,actual:BRZI18N.toEnglish(pt)}))""",fixes)
    assert all(x['actual']==x['expected'] for x in translation_checks),translation_checks
    candidate.set_viewport_size({'width':1440,'height':1000})
    translation_screens={}
    for screen in ('scr-menu','scr-exp','scr-lin','scr-corn','scr-mdic','scr-cg','scr-base','scr-desk'):
        candidate.evaluate('()=>BRZI18N.set("pt")')
        candidate.evaluate('(s)=>show(s)',screen)
        candidate.wait_for_timeout(80)
        pt=candidate.evaluate('(s)=>document.getElementById(s)?.innerText||""',screen)
        candidate.evaluate('()=>BRZI18N.set("en")')
        candidate.wait_for_timeout(100)
        en=candidate.evaluate('(s)=>document.getElementById(s)?.innerText||""',screen)
        candidate.screenshot(path=str(screenshots/(screen+'-en.png')),full_page=False)
        candidate.evaluate('()=>BRZI18N.set("pt")')
        candidate.wait_for_timeout(80)
        restored=candidate.evaluate('(s)=>document.getElementById(s)?.innerText||""',screen)
        translation_screens[screen]={'pt_chars':len(pt),'en_chars':len(en),'roundtrip_equal':pt==restored}
    assert not b['errors'],b['errors']
    browser.close()
report={'passed':True,'data_sha256':a['data'],'screen_parity':a['screens'],'desk_tab_parity':a['tabs'],'spec_hashes':a['specs'],'dynamic_types_tested':tested,'pageerrors':b['errors'],'languages':['pt','en'],'axis_fit':fit_checks,'gate':gate_checks,'date_translation_checks':translation_checks,'translation_screens':translation_screens,'screenshots':sorted(x.name for x in screenshots.glob('*.png')),'limitations':['Automated parity does not substitute for visual review or exhaustive translation audit.']}
(C/'docs/parity-v53.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
m=json.loads((C/'manifest.json').read_text());m['status']='automated_parity_passed_visual_review_pending';m['files']=[{'path':str(f.relative_to(C)),'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in sorted(C.rglob('*')) if f.is_file() and f.name!='manifest.json'];(C/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
