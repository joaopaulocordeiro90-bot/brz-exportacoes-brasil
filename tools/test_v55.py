from pathlib import Path
from playwright.sync_api import sync_playwright
import json,hashlib,struct
out=Path('v55-review');out.mkdir(exist_ok=True)
report={}
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--allow-file-access-from-files'])
 page=b.new_page(viewport={'width':1920,'height':1080},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('http**://**/*',lambda r:r.abort())
 page.add_init_script("try{sessionStorage.setItem('brz_brasil_local_gate_until_v2',String(Date.now()+3600000))}catch(e){}")
 page.goto(Path('index.html').resolve().as_uri(),wait_until='load',timeout=90000)
 page.wait_for_function("window.BRZDesk && BRZDesk.result() && window.BRZDaily",timeout=90000)
 page.locator('.topmenu [data-go="scr-desk"]').click()
 def tab(x):page.locator('[data-desk-tab="'+x+'"]').click()
 def result(expr):return page.evaluate('()=>{const r=BRZDesk.result();return '+expr+'}')
 def png(name):
  card=page.locator('#desk-grid .p-card:visible').first;card.scroll_into_view_if_needed()
  r=card.bounding_box();assert abs(r['width']-438)<3 and abs(r['height']-286)<3,r
  with page.expect_download(timeout=25000) as e:card.locator('.mini.png').click()
  f=out/(name+'.png');e.value.save_as(str(f));assert struct.unpack('>II',f.read_bytes()[16:24])==(1314,858)
 tab('daily')
 d=result('{cut:r.cutoff,table:r.detail.rows,queue:r.queue}')
 assert d['cut']=='2026-12-09'
 assert len(d['table'])==5
 assert abs(d['queue']['current'][2]-7.053543)<1e-7,d['queue']['current']
 assert abs(d['queue']['current'][1]-.672606)<1e-7
 assert abs(d['table'][1][10]-.756)<.002,d['table'][1]
 for row in d['table']:
  if all(isinstance(row[i],(int,float)) for i in [8,9,10]):assert abs(row[8]+row[9]-row[10])<.002,row
 report['radar']=d
 page.screenshot(path=str(out/'radar-screen.png'));png('radar-card')
 # historical as-of must not leak later observations
 page.locator('[data-desk-filter="dailyDate"]').select_option('2026-12-04')
 assert result('r.cutoff')=='2026-12-04'
 assert result('r.comparisons.every(x=>!x.a||x.a.date<="2026-12-04")')
 page.locator('[data-desk-filter="dailyDate"]').select_option('')
 tab('pace')
 v=result('{windows:r.windows,required:r.required,events:r.events}')
 assert len(v['windows'])==3 and v['required']>0
 assert len({e['id'] for e in v['events']})==len(v['events'])
 for e in v['events']:assert e['previous']<e['date']<='2026-12-09'
 for w in v['windows']:
  if w['observedRate'] is not None:assert abs(w['observedRate']-w['observedVolume']*1000/w['observedDays'])<1e-8
 report['pace']={**v,'events':len(v['events'])}
 page.screenshot(path=str(out/'pace-screen.png'));png('pace-card')
 page.locator('[data-desk-filter="pacePort"]').select_option('SANTOS')
 assert result('r.windows.every(w=>w.operationalRate===null)')
 assert result('r.events.every(e=>e.port==="SANTOS")')
 page.locator('[data-desk-filter="pacePort"]').select_option('')
 tab('scenario')
 projections={}
 for prod in ['Soja','Milho','Farelo','Óleo','Sorgo']:
  page.locator('[data-desk-filter="scenarioProduct"]').select_option(prod)
  f=result('r.forecast');year=result('r.yearClose')
  assert all(x['latestTraining']<x['start'] for x in f.get('backtest',[])),prod
  if f['available']:
   assert f['sample']>=12 and f['tests']>=6 and f['low']<=f['base']<=f['high']
   assert f['method']==('adjusted' if f['adjMAE']<f['baseMAE'] else 'linear')
  else:assert year is None
  projections[prod]={k:v for k,v in f.items() if k not in ['examples','backtest']};projections[prod]['yearClose']=year
 report['forecast']=projections
 page.locator('[data-desk-filter="scenarioProduct"]').select_option('Milho')
 page.screenshot(path=str(out/'scenario-screen.png'));png('scenario-card')
 # Existing V54.1 navigation is still functional and same actual underlying data.
 page.locator('.topmenu [data-programs-open]').click()
 assert page.evaluate('()=>BRZDesk.state.tab')=='commitment'
 for x in ['overview','arcs','schedule','execution','official','pipeline','program','corridors','radar','daily','pace','scenario']:
  tab(x);assert page.locator('#desk-content').inner_text().strip()
 page.evaluate('()=>BRZI18N.set("en")');assert 'Daily radar' in page.locator('.desk-tabs').inner_text()
 page.evaluate('()=>BRZI18N.set("pt")');assert 'Radar diário' in page.locator('.desk-tabs').inner_text()
 page.set_viewport_size({'width':390,'height':844});tab('daily');page.screenshot(path=str(out/'radar-mobile.png'))
 report['navigation']=True;report['errors']=errors;assert not errors,errors
 b.close()
f=Path('docs/v55-audit.json');f.write_text(json.dumps(report,ensure_ascii=False,indent=2))
m=json.loads(Path('manifest.json').read_text());raw=f.read_bytes();m['files']=[x for x in m['files'] if x['path']!=str(f)]+[{'path':str(f),'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()}];Path('manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print('V55 validated:',report['forecast'])
