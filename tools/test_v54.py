from playwright.sync_api import sync_playwright
from pathlib import Path
import json,hashlib,base64,struct
out=Path('v54-review');out.mkdir(exist_ok=True)
checks={}
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--allow-file-access-from-files'])
 page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('http**://**/*',lambda route:route.abort())
 page.add_init_script("try{sessionStorage.setItem('brz_brasil_local_gate_until_v2',String(Date.now()+3600000))}catch(e){}")
 page.goto(Path('index.html').resolve().as_uri(),wait_until='load',timeout=90000)
 page.wait_for_function("window.BRZDesk && BRZDesk.result() && window.BRZIntelligence",timeout=90000)
 page.evaluate('()=>show("scr-desk")')
 page.locator('[data-desk-tab="overview"]').click()
 page.wait_for_timeout(200)
 assert page.locator('.desk-grid .p-card').count()>=3
 assert page.evaluate('()=>BRZ_PHYSICAL_PAYLOAD.snapshots.length')==85
 assert page.evaluate('()=>BRZ_PHYSICAL_PAYLOAD.snapshotDate')=='2026-12-09'
 page.screenshot(path=str(out/'overview.png'))
 checks['overview']=True
 # Exact source-level monthly grouping, both cutoff and future year/month handling.
 for prod,want in [('Soja',.068),('Milho',.6726)]:
  page.locator('[data-desk-tab="schedule"]').click()
  page.locator('[data-desk-filter="scheduleProduct"]').select_option(prod)
  r=page.evaluate('()=>{const r=BRZDesk.result();return {v:r.values,total:r.total,rows:r.detail.rows,months:r.months}}')
  assert abs(r['v'][2]-want)<.0001,(prod,r['v'])
  assert abs(sum(x[6] for x in r['rows'])/1e6-r['total'])<1e-8
  checks[prod+'Schedule']=r['v']
 page.screenshot(path=str(out/'schedule.png'))
 # PNG export must invoke original exportCard, with a real 3× image.
 card=page.locator('.desk-grid .p-card.v54-card').first
 assert card.locator('svg use[href="#brzlogo"]').count()==1
 rect=card.bounding_box()
 assert abs(rect['width']-438)<2 and abs(rect['height']-286)<2,rect
 geom=card.evaluate("""c=>{const a=c.querySelector('.v54-card-heading').getBoundingClientRect(),b=c.querySelector('.cardtools').getBoundingClientRect(),l=c.querySelector('.lg').getBoundingClientRect();return {headingRight:a.right,toolsLeft:b.left,legendRight:l.right,cardRight:c.getBoundingClientRect().right,sourceVisible:getComputedStyle(c.querySelector('.foot')).display!=='none'}}""")
 assert geom['headingRight']<=geom['toolsLeft']+1 and geom['sourceVisible'],geom
 checks['headerGeometry']=geom
 card.screenshot(path=str(out/'card-screen.png'))
 with page.expect_download(timeout=20000) as event:card.locator('.mini.png').click()
 file=out/'original-export.png';event.value.save_as(str(file))
 raw=file.read_bytes();assert raw[:8]==b'\x89PNG\r\n\x1a\n'
 w,h=struct.unpack('>II',raw[16:24]);assert abs(w-round(rect['width']*3))<=1 and abs(h-round(rect['height']*3))<=1,(w,h,rect)
 checks['png']=[w,h]
 with page.expect_download(timeout=20000) as event:card.locator('[data-dx-action="csv"]').click()
 event.value.save_as(str(out/'monthly-card.csv'))
 assert (out/'monthly-card.csv').stat().st_size>20
 page.locator('[data-desk-tab="arcs"]').click()
 page.locator('[data-desk-filter="arcProduct"]').select_option('Milho')
 page.locator('[data-desk-filter="arcYear"]').select_option('2026')
 ar=page.evaluate('()=>{const r=BRZDesk.result();return {last:r.detail.rows.at(-1),crosses:r.crosses}}')
 assert abs(ar['last'][1]-2.229415)<1e-8,ar
 assert abs(ar['last'][2]-4.128522)<1e-8,ar
 checks['arcLast']=ar['last'];checks['crosses']=ar['crosses']
 page.screenshot(path=str(out/'arcs.png'))
 page.locator('[data-desk-tab="commitment"]').click()
 for prod in ['Soja','Milho','Farelo','Óleo','Sorgo','Canola','DDG']:
  page.locator('[data-desk-filter="product"]').select_option(prod)
  assert page.locator('.desk-grid .p-card').count()>0,prod
  if prod in ['Canola','DDG']:assert page.evaluate('()=>BRZDesk.result().mode!=="operational"')
 checks['products']=True
 for tab in ['execution','official','pipeline','program','corridors','radar','overview']:
  page.locator('[data-desk-tab="'+tab+'"]').click()
  assert page.locator('#desk-content').inner_text().strip(),tab
 checks['allDeskTabs']=True
 for screen in ['scr-menu','scr-exp','scr-corn','scr-lin','scr-mdic','scr-base','scr-cg','scr-desk']:
  page.evaluate('(s)=>show(s)',screen);page.wait_for_timeout(60)
  assert page.locator('#'+screen).evaluate('(e)=>e.classList.contains("on")')
 checks['legacyScreens']=True
 page.locator('[data-desk-tab="schedule"]').click()
 page.evaluate('()=>BRZI18N.set("en")')
 page.wait_for_timeout(150)
 assert 'Monthly lineup' in page.locator('.desk-tabs').inner_text()
 page.evaluate('()=>BRZI18N.set("pt")')
 assert 'Lineup por mês' in page.locator('.desk-tabs').inner_text()
 checks['PT_EN']=True
 page.set_viewport_size({'width':390,'height':844})
 page.screenshot(path=str(out/'schedule-mobile.png'))
 checks['pageErrors']=errors
 assert not errors,errors
 b.close()
Path('docs/v54-audit.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2))
m=json.loads(Path('manifest.json').read_text());f=Path('docs/v54-audit.json');raw=f.read_bytes();m['files']=[x for x in m['files'] if x['path']!=str(f)]+[{'path':str(f),'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}];Path('manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(checks,ensure_ascii=False))
