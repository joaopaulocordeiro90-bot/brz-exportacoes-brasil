#!/usr/bin/env python3
"""Reproducible V53 migration: preserve V52 business data, adapt shared BRZ UI."""
import hashlib, json, pathlib, re, shutil, zipfile, html, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
BASE=ROOT/'.v52-baseline'
OUT=ROOT/'.v53-candidate'
for p in (BASE,OUT):
    if p.exists(): shutil.rmtree(p)
    p.mkdir()
with zipfile.ZipFile(ROOT/'site.zip') as z:
    for item in z.infolist():
        assert (BASE/item.filename).resolve().is_relative_to(BASE.resolve())
    z.extractall(BASE)
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
old=json.loads((BASE/'manifest.json').read_text())
for f in old['files']:
    assert sha(BASE/f['path'])==f['sha256'], f['path']
shutil.copytree(BASE,OUT,dirs_exist_ok=True)
def read(p): return p.read_text(encoding='utf-8')
def write(p,s):
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(s,encoding='utf-8')
def replace_once(s,a,b):
    assert s.count(a)==1, (a,s.count(a))
    return s.replace(a,b,1)
idx=read(OUT/'index.html')
mapping={}
for p in (OUT/'assets/css').glob('*.css'):
    dest='css/'+('01-base.css' if p.name=='base.css' else p.name)
    mapping[str(p.relative_to(OUT))]=dest
for p in (OUT/'assets/js').glob('*.js'):
    n=p.name
    group='core' if n in ('brz-core.js','brz-i18n.js') else 'charts' if n=='brz-desk-svg.js' else 'modules'
    mapping[str(p.relative_to(OUT))]='js/'+group+'/'+n
for a,b in mapping.items():
    p=OUT/b; p.parent.mkdir(parents=True,exist_ok=True)
    shutil.move(OUT/a,p)
    idx=idx.replace(a,b)
for d in (OUT/'assets/css',OUT/'assets/js',OUT/'assets'):
    if d.exists() and not any(d.iterdir()): d.rmdir()
core_path=OUT/'js/core/brz-core.js'
core=read(core_path)
# Separate two large JSON literal declarations, keeping exact serialized values.
data_proof={}
for name,path in [('MDIC','data/mdic-legacy.js'),('DB','data/operational-legacy.js')]:
    m=re.search(r'(?m)^const '+name+r'=\s*(?=\{)',core)
    assert m, name
    value,end=json.JSONDecoder().raw_decode(core,m.end())
    assert core[end]==';'
    block=core[m.start():end+1]
    write(OUT/path,block+'\n')
    data_proof[name]={'bytes':len(block.encode()),'sha256':hashlib.sha256(block.encode()).hexdigest(),'path':path}
    core=core[:m.start()]+('// '+name+' loaded from '+path+'\n')+core[end+1:]
    # External classic scripts share the global lexical environment.
    tag='<script src="'+path+'" data-brz-module="1"></script>\n'
    anchor='<script src="js/core/brz-core.js"'
    assert idx.count(anchor)==1
    idx=idx.replace(anchor,tag+anchor)
# Use the exact USA engine for conservative compatible chart types only.
# Multi-pie, range bands, treemap, waterfall and other specialized models retain V52's renderer.
native=read(ROOT/'tools/reference-usa/js/charts/dyn-native.js')
native=replace_once(native,"a.download='BRZ_EUA_'","a.download='BRZ_BRASIL_'")
native=replace_once(native,"fs=big?11:8.5,two=yas.length>1","fs=13,two=yas.length>1")
native=replace_once(native,"(big?50:34)","(big?58:46)")
native=replace_once(native,"b:big?26:17","b:big?30:23")
# Preserve solid analytical series and reference lines; keep cursor crosshair distinction.
native=replace_once(native,"stroke:lc,'stroke-dasharray':'4 3','stroke-width':1.1","stroke:lc,'stroke-width':1.1")
write(OUT/'js/charts/dyn-native.js',native)
write(OUT/'css/02-dinamico-nativo.css',read(ROOT/'tools/reference-usa/css/02-e88-dinamico.css'))
# Compatibility dispatch: original lite renderer remains intact for specialized charts.
core=replace_once(core,"function openDynModal(card,id){\n  if(!window.echarts){openLiteModal(card,id);return;}","function brzNativeCompatible(sp){return !!sp && (['line','tline','xline','hbars','tbars'].includes(sp.kind)||(sp.kind==='bars'&&!sp.stacked));}\nfunction openDynModal(card,id){\n  if(!window.echarts||!brzNativeCompatible(specFor(id,card))){openLiteModal(card,id);return;}")
core=replace_once(core,"  try{ await ensureECharts(); }\n  catch(e){ toast('Sem acesso ao CDN — modo dinâmico leve (offline).'); return renderLite(card,id); }","  if(!brzNativeCompatible(sp))return renderLite(card,id);\n  try{ await ensureECharts(); }\n  catch(e){ return renderLite(card,id); }")
core=replace_once(core,"  const fsY=big?11:(_T[3]||8.5), fsX=big?11:(_T[4]||8.5);","  const fsY=(_T[3]||13), fsX=(_T[4]||13);")
core=replace_once(core,"legend:Object.assign({top:0,left:0,","legend:Object.assign({top:0,right:0,")
# Fallback/reference strokes in charts only, not edit outlines or crosshair overlays.
core=replace_once(core,"    clone.querySelectorAll('.sel').forEach(el=>el.classList.remove('sel'));","    clone.querySelectorAll('.sel').forEach(el=>el.classList.remove('sel'));\n    const originalMarks=svg.querySelectorAll('text, path, line'), clonedMarks=clone.querySelectorAll('text, path, line');\n    originalMarks.forEach((el,i)=>{const c=clonedMarks[i],s=getComputedStyle(el);if(!c)return;if(el.tagName.toLowerCase()==='text'){c.style.fontSize=s.fontSize;c.style.visibility=s.visibility;}if(el.hasAttribute('stroke-dasharray'))c.style.strokeDasharray=s.strokeDasharray;});")
write(core_path,core)
# Read original typography state; change only X/Y sizes, retain all user choices.
m=re.search(r'data-typo="([^"]*)"',idx)
assert m
typo=json.loads(html.unescape(m.group(1)))
typo['sizes']['3']=13;typo['sizes']['4']=13
idx=idx[:m.start(1)]+html.escape(json.dumps(typo,separators=(',',':')),quote=True)+idx[m.end(1):]
anchor='<script src="js/core/brz-core.js"'
idx=idx.replace(anchor,'<script src="js/charts/dyn-native.js" data-brz-module="1"></script>\n'+anchor,1)
style='''/* BRZ institutional skin: adapted to V52 DOM, not a wholesale CSS replacement. */
:root{--font:'Arial Nova Cond','Arial Nova Condensed','Arial Narrow',Arial,sans-serif;--cond:var(--font)}
html,body,button,input,select,textarea,table.db{font-family:var(--font)!important}
.p-card .cardtools{align-items:flex-end}
.p-card .lg,.dyn-legend{justify-content:flex-end}
.ndyn-top{flex-direction:row-reverse}
.ndyn-leg{justify-content:flex-end;margin-left:auto}
.p-card .chart svg .ytick,.p-card .chart svg .xlab{font-size:13px;fill:#000}
.p-card .chart svg path[stroke-dasharray],.p-card .chart svg line[stroke-dasharray]:not([data-ui]){stroke-dasharray:none}
.p-card .chart svg [data-ui] [stroke-dasharray]{stroke-dasharray:3 3}
@media(max-width:820px){.grid2{grid-template-columns:minmax(0,1fr);gap:16px}.p-card{min-width:0}.topnav .brand{flex-shrink:0}.pgrid{grid-template-columns:minmax(0,1fr);gap:16px}}
@media(max-width:520px){.topnav{gap:6px;padding:0 8px}.topnav .brand b{font-size:12px}.p-card-h{flex-wrap:wrap}.p-card .cardtools{margin-left:auto;max-width:100%}.lg{max-width:100%}.ndyn-top{flex-wrap:wrap}.ndyn-leg{max-width:100%}}
'''
write(OUT/'css/99-brz-standard.css',style)
idx=replace_once(idx,'</head>','<link rel="stylesheet" href="css/02-dinamico-nativo.css" data-brz-module="1">\n<link rel="stylesheet" href="css/99-brz-standard.css" data-brz-module="1">\n</head>')
write(OUT/'js/charts/axis-fit.js',read(ROOT/'tools/axis-fit.js'))
idx=replace_once(idx,'</body>','<script src="js/charts/axis-fit.js" data-brz-module="1"></script>\n</body>')
# Correct legacy translation literals without changing PT sources or data.
i18n_path=OUT/'js/core/brz-i18n.js'
i18n=read(i18n_path)
fixes=json.loads(read(ROOT/'tools/i18n-date-fixes.json'))
for pt,en in fixes.items():
    pat=r'(?m)(^\s*'+re.escape(json.dumps(pt,ensure_ascii=False))+r'\s*:\s*)"(?:[^"\\]|\\.)*"'
    i18n,n=re.subn(pat,lambda m:m.group(1)+json.dumps(en,ensure_ascii=False),i18n)
    assert n>=1,pt
write(i18n_path,i18n)
write(OUT/'index.html',idx)
# Original already externalized source data must remain bit-for-bit identical.
for p in (BASE/'data').glob('*'):
    assert sha(p)==sha(OUT/'data'/p.name),p.name
# Original inline state must remain bit-for-bit identical.
extract_state=lambda h:re.search(r'<script id="brz-state">(.*?)</script>',h,re.S).group(1)
assert extract_state(read(BASE/'index.html'))==extract_state(idx)
proof={'source_version':'V52','candidate':'V53','unchanged_data':{p.name:sha(p) for p in (BASE/'data').glob('*')},'extracted_literals':data_proof,'inline_state_sha256':hashlib.sha256(extract_state(idx).encode()).hexdigest(),'reference':json.loads(read(ROOT/'tools/reference-usa/provenance.json')),'native_types':['line','tline','xline','hbars','tbars','unstacked bars'],'specialized_charts':'V52 renderer retained','limitations':['Axis labels requested at 13 px; visual fit must be checked by screen and viewport','The shared engine is adapted only for compatible charts; not a claim of identical rendering for all specialized views']}
write(OUT/'docs/migration-v53.json',json.dumps(proof,ensure_ascii=False,indent=2))
write(OUT/'README.md','# BRZ Exportações Brasil — V53\n\nEstrutura alinhada ao BRZ Exportações USA: css/, js/core/, js/charts/, js/modules/, data/ e docs/. Dados e cortes V52 preservados. Motor dinâmico nativo nos tipos compatíveis; renderizador original nos demais. Consulte docs/migration-v53.json e docs/parity-v53.json. A publicação depende da homologação e do merge para main.\n')
# Keep prior audit records clearly identified as V52, not new test evidence.
for name in ['audit-v52.json','audit-browser.json']:
    if (OUT/name).exists():
        (OUT/'docs').mkdir(exist_ok=True);shutil.move(OUT/name,OUT/'docs'/('v52-'+name))
def manifest():
    m={**old,'version':'V53','status':'candidate','files':[]}
    for p in sorted(OUT.rglob('*')):
        if p.is_file() and p.name!='manifest.json':
            m['files'].append({'path':str(p.relative_to(OUT)),'bytes':p.stat().st_size,'sha256':sha(p)})
    write(OUT/'manifest.json',json.dumps(m,ensure_ascii=False,indent=2))
manifest()
print(json.dumps({'candidate_files':len(list(OUT.rglob('*'))),'data_proof':data_proof},ensure_ascii=False))
