from playwright.sync_api import sync_playwright
from pathlib import Path
import json,hashlib,struct
out=Path('v541-review');out.mkdir(exist_ok=True)
checks={}
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--allow-file-access-from-files'])
 page=b.new_page(viewport={'width':1920,'height':1080},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('http**://**/*',lambda r:r.abort())
 page.add_init_script("try{sessionStorage.setItem('brz_brasil_local_gate_until_v2',String(Date.now()+3600000))}catch(e){}")
 page.goto(Path('index.html').resolve().as_uri(),wait_until='load',timeout=90000)
 page.wait_for_function("window.BRZDesk && BRZDesk.result()",timeout=90000)
 def visible(id):
  assert page.locator('#'+id).evaluate('(e)=>e.classList.contains("on")'),id
 def navigate(id):
  page.locator('.topmenu [data-go="'+id+'"]').first.click()
  visible(id)
  page.wait_for_timeout(100)
 def check_cards(id):
  v=page.locator('#'+id+' .p-card:visible').evaluate_all('''cards=>cards.map(c=>({id:c.dataset.card,w:c.getBoundingClientRect().width,h:c.getBoundingClientRect().height,heading:c.querySelector(".p-card-h")?.getBoundingClientRect().width||0}))''')
  assert v,id
  for c in v:assert abs(c['w']-438)<3 and abs(c['h']-286)<3,(id,c)
  return len(v)
 navigate('scr-menu')
 page.screenshot(path=str(out/'home-1920.png'))
 for selector in ['#scr-menu [data-programs-open]','.topmenu [data-programs-open]']:
  navigate('scr-menu');page.locator(selector).click();visible('scr-desk')
  assert page.evaluate('()=>BRZDesk.state.tab')=='commitment'
  assert page.locator('.topmenu [data-programs-open]').evaluate('(b)=>b.classList.contains("active")')
 navigate('scr-desk');assert page.evaluate('()=>BRZDesk.state.tab')=='overview'
 checks['realProgramEntry']=True
 for id in ['scr-exp','scr-corn','scr-lin','scr-mdic','scr-cg','scr-desk']:
  navigate(id);checks[id]=check_cards(id);page.screenshot(path=str(out/(id+'-1920.png')))
 for tab in ['commitment','arcs','schedule','execution','official','pipeline','program','corridors','radar','overview']:
  page.locator('[data-desk-tab="'+tab+'"]').click()
  if tab!='radar':checks['desk-'+tab]=check_cards('scr-desk')
  assert page.locator('#desk-content').inner_text().strip()
 for prod in ['Soja','Milho','Farelo','Óleo','Sorgo','Canola','DDG']:
  page.locator('[data-desk-tab="commitment"]').click();page.locator('[data-desk-filter="product"]').select_option(prod)
  assert page.evaluate('()=>BRZDesk.state.commitProduct')==prod
 checks['products']=True
 page.locator('[data-desk-tab="commitment"]').click();page.locator('[data-desk-filter="product"]').select_option('Soja')
 page.screenshot(path=str(out/'commitment-1920.png'))
 for id in ['scr-desk','scr-exp','scr-corn','scr-lin','scr-mdic','scr-cg']:
  if id!='scr-desk':navigate(id)
  card=page.locator('#'+id+' .p-card:visible').first
  card.scroll_into_view_if_needed()
  with page.expect_download(timeout=25000) as ev:card.locator('.mini.png').click()
  f=out/(id+'.png');ev.value.save_as(str(f))
  raw=f.read_bytes();assert raw[:8]==b'\x89PNG\r\n\x1a\n'
  assert struct.unpack('>II',raw[16:24])==(1314,858),(id,struct.unpack('>II',raw[16:24]))
 checks['pngAllScreens']=True
 navigate('scr-cg')
 for tab in ['overview','ports','flows','history','vessels','analytics']:
  page.locator('[data-cg-tab="'+tab+'"]').click()
  assert page.locator('[data-cg-tab="'+tab+'"]').evaluate('(b)=>b.classList.contains("on")')
 checks['cargonaveTabs']=True
 page.locator('[data-cg-tab="overview"]').click()
 page.evaluate('()=>BRZ_AXIS_FIT.run()')
 page.screenshot(path=str(out/'cg-final.png'))
 # Real navigation at mobile width, not a direct call to show().
 page.set_viewport_size({'width':390,'height':844})
 navigate('scr-menu');page.locator('#scr-menu [data-programs-open]').click();visible('scr-desk')
 assert page.evaluate('()=>BRZDesk.state.tab')=='commitment'
 checks['mobileEntry']=True
 page.screenshot(path=str(out/'mobile-commitment.png'))
 page.evaluate('()=>BRZI18N.set("en")')
 assert 'Programs by product' in page.locator('.desk-tabs').inner_text()
 page.evaluate('()=>BRZI18N.set("pt")')
 checks['PTEN']=True
 checks['errors']=errors;assert not errors,errors
 b.close()
f=Path('docs/v54-1-audit.json');f.write_text(json.dumps(checks,ensure_ascii=False,indent=2))
m=json.loads(Path('manifest.json').read_text());raw=f.read_bytes();m['files']=[x for x in m['files'] if x['path']!=str(f)]+[{'path':str(f),'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}];Path('manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(checks,ensure_ascii=False))
