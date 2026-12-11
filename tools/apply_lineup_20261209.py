#!/usr/bin/env python3
"""Apply the audited combined 09-Dec Cargonave and Lineup patch; preserve the V53 design."""
import base64, datetime as dt, gzip, hashlib, json, math, re, sys, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PHYS='data/brz-physical-data.js'; CG='data/cargonavi-data.js'; CORN='data/corn-program-data.js'; DB='data/operational-legacy.js'
MODULES=(PHYS,CG,CORN,DB)
AUDIT='docs/lineup-2026-12-09-audit.json'; CARGO_AUDIT='docs/cargonave-2026-12-09-audit.json'
sha=lambda b:hashlib.sha256(b).hexdigest()
jd=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def eq(a,b,where):assert a==b,where
def close(a,b,where):assert math.isclose(a,b,abs_tol=1e-8,rel_tol=0),where
def packed(b):
    m=re.fullmatch(rb'document\.getElementById\("[^"]+"\)\.textContent="([A-Za-z0-9+/=]+)";\s*',b)
    assert m,'packed module format'
    return json.loads(gzip.decompress(base64.b64decode(m[1],validate=True)))
def corn(b):
    return json.loads(json.loads(b.decode().split('textContent=',1)[1].strip().rstrip(';')))
def db(b):
    m=re.fullmatch(r'const DB=\s*(\{[\s\S]*\});\s*',b.decode())
    assert m,'legacy module format'
    return json.loads(m[1])
def replace_one(s,a,b):
    eq(s.count(a),1,a)
    return s.replace(a,b,1)
path=Path(sys.argv[1]);eq(path.name,'BRZ_Exportacoes_2026-12-09_patch.zip','package name')
with zipfile.ZipFile(path) as z:
    eq(sorted(z.namelist()),sorted([*MODULES,AUDIT,CARGO_AUDIT]),'package entries')
    assert z.testzip() is None
    content={n:z.read(n) for n in z.namelist()}
report=json.loads(content[AUDIT]);cga=json.loads(content[CARGO_AUDIT])
old={n:(ROOT/n).read_bytes() for n in MODULES};new={n:content[n] for n in MODULES}
cut='2026-12-09'; dates=['2026-12-07','2026-12-08',cut]
products=('Soja','Milho','Farelo','Óleo','Sorgo')
eq(report['cargonaveCutoff'],cut,'cargo cutoff')
eq(report['programCutoffs'],dict.fromkeys(products,cut),'program cutoff')
for n in MODULES:eq(sha(new[n]),report['newModuleSHA256'][n],n+' new hash')
manifest=json.loads((ROOT/'manifest.json').read_text())
for f in manifest['files']:
    p=ROOT/f['path'];eq(sha(p.read_bytes()),f['sha256'],str(p)+' existing manifest')
if all(sha(old[n])==sha(new[n]) for n in MODULES):
    eq(manifest['cargonaveCutoff'],cut,'already applied cargo cutoff')
    eq(manifest['programCutoffs'],dict.fromkeys(products,cut),'already applied program cutoff')
    print('Patch already applied.');sys.exit(0)
cargo_base=all(sha(old[n])==report['oldModuleSHA256'][n] for n in (PHYS,CG))
cargo_intermediate=all(sha(old[n])==report['intermediateCargonaveSHA256'][n] for n in (PHYS,CG))
assert cargo_base or cargo_intermediate,'unexpected Cargonave base, no mutation'
for n in (CORN,DB):eq(sha(old[n]),report['oldModuleSHA256'][n],n+' baseline hash')
p0,p1=packed(old[PHYS]),packed(new[PHYS]);g0,g1=packed(old[CG]),packed(new[CG])
d0,d1=db(old[DB]),db(new[DB]);c0,c1=corn(old[CORN]),corn(new[CORN])
for k in ('official','officialCutoff','officialScopeChanges','sourceArchives','update51','update52'):
    eq(p0[k],p1[k],k+' unchanged')
eq(p0['coverage']['officialByProduct'],p1['coverage']['officialByProduct'],'official coverage')
eq(p0['coverage']['official'],p1['coverage']['official'],'MDIC cutoff')
eq(p1['coverage']['cargonave'],cut,'Cargonave coverage')
eq(p1['coverage']['consolidatedPrograms'],dict.fromkeys(products,cut),'consolidated coverage')
eq(len(p1['snapshots']),85,'snapshot count')
eq(len(g1['history']),85,'history count')
n=len(p0['snapshots'])
eq(p1['snapshots'][:n],p0['snapshots'],'historical snapshots')
eq(g1['history'][:len(g0['history'])],g0['history'],'historical summaries')
all_dates=[s['snapshotDate'] for s in p1['snapshots']];eq(all_dates,sorted(set(all_dates)),'unique sorted snapshots')
eq(all_dates[-3:],dates,'three added cargo dates')
eq(p1['snapshotDate'],cut,'physical current date');eq(g1['snapshotDate'],cut,'Cargonave current date')
for snap,summary,u in zip(p1['snapshots'][-3:],g1['history'][-3:],cga['updates']):
    eq(snap['sha256'],u['sha256'],'source hash')
    eq(snap['snapshotDate'],u['date'],'source date')
    eq(summary,u['summary'],'cargo summary')
    rows=snap['rows']
    eq(len(rows),summary['rows'],'cargo row count')
    eq(len({r['id'] for r in rows}),len(rows),'unique cargo id')
    assert all(r['status'] in {'WTNG','LDNG','DISCH','SAILED'} and r['statusObserved'] and isinstance(r['quantity'],(int,float)) and math.isfinite(r['quantity']) and r['quantity']>=0 for r in rows)
    active=[r for r in rows if r['status'] in {'WTNG','LDNG','DISCH'}]
    close(sum(r['quantity'] for r in rows),summary['totalQty'],'cargo total')
    close(sum(r['quantity'] for r in active),summary['activeQty'],'active total')
    for cargo in ('SB','MZ'):
        close(sum(r['quantity'] for r in active if r['cargo']==cargo),summary['activeCargo'][cargo],cargo)
fields=list(g0['rows'][0]);eq(g1['rows'],[{k:r[k] for k in fields} for r in p1['snapshots'][-1]['rows']],'current photo')
for prod in products:
    a,b=p0['programs'][prod],p1['programs'][prod]
    eq(b['rows'][:len(a['rows'])],a['rows'],prod+' historical rows')
    extra=b['rows'][len(a['rows']):]
    eq([r['date'] for r in extra],dates,prod+' appended dates')
    eq(extra,report['added'][prod],prod+' audited observations')
    eq(b['sourceSHA256'],report['sourceSHA256'],prod+' workbook hash')
    for r in extra:
        for k in ('month_shipped','nominations','ytd_shipped','commitment'):
            assert isinstance(r[k],(int,float)) and math.isfinite(r[k]) and r[k]>=0
        close(r['commitment'],r['ytd_shipped']+r['nominations'],prod+' commitment identity')
    for k in a:
        if k not in ('rows','sourceSHA256','sourceFile','previousSources'):eq(a[k],b[k],prod+' '+k)
eq(c1['secexMonthly'],c0['secexMonthly'],'corn SECEX unchanged')
for k in ('operationalColumns','portColumns','definitions','version'):eq(c0[k],c1[k],k)
for k in ('operationalRows','portRows'):
    eq(c1[k][:len(c0[k])],c0[k],k+' prefix')
    eq([r[0] for r in c1[k][len(c0[k]):]],dates,k+' dates')
eq(c1['portRows'][-3:],report['cornPortRowsAdded'],'corn ports')
for r,src in zip(c1['operationalRows'][-3:],report['added']['Milho']):
    eq(r,[0 if src.get(k) is None else src[k] for k in c1['operationalColumns']],'corn operation')
eq(c1['snapshotDate'],cut,'corn program date')
eq(c1['cargonaveSnapshotDate'],cut,'corn cargo date')
cf=list(c0['cargonaveActiveCorn'][0]);eq(c1['cargonaveActiveCorn'],[{k:r[k] for k in cf} for r in p1['snapshots'][-1]['rows'] if r['cargo']=='MZ' and r['status'] in {'WTNG','LDNG'}],'corn active scope')
for k in ('exp','lin'):
    eq(d0[k]['cols'],d1[k]['cols'],k+' columns')
    eq(d1[k]['rows'][:len(d0[k]['rows'])],d0[k]['rows'],k+' history')
    eq([r[0] for r in d1[k]['rows'][-3:]],dates,k+' dates')
eq(d1['lin']['rows'][-3:],report['soyPortRowsAdded'],'soy ports')
soykeys='month_total month_shipped nominations month_china_total month_china china_nominations china_nom_delta ytd_shipped commitment'.split()
for r,src in zip(d1['exp']['rows'][-3:],report['added']['Soja']):
    eq(r,[src['date']]+['' if src[k] is None else src[k] for k in soykeys],'soy operation')
# Update only the pre-existing current-cut labels and old embedded legacy data state;
# do not restyle, rebuild or change analysis logic. Bump the state revision to block stale browser data.
idx=(ROOT/'index.html').read_text()
state_rx=r'(<script id="brz-state">)window\.__SAVED__=([\s\S]*?);(</script>)'
m=re.search(state_rx,idx);assert m,'state'
state=json.loads(m[2]);eq(state['db'],d0,'embedded state baseline')
state['db']=d1;state['revision']=state['sourceRevision']='v53-lineup-cargonave-2026-12-09'
repls=[
 ('27/nov/26 · 04/dez/25 · 04/dez/26','02/dez/26 · 09/dez/25 · 09/dez/26'),
 ('Posição 04/dez/2026 · 323 cargas','Posição 09/dez/2026 · 370 cargas'),
 ('Fonte: agências marítimas · último dado 04/12/26: 2,6 mi t','Fonte: agências marítimas · último dado 09/12/26: 2,3 mi t'),
 ('04/dez','09/dez'),('04/12/2026','09/12/2026'),('04/12/26','09/12/26'),
 ('dez/26 parcial até dia 04','dez/26 parcial até dia 09')]
def labels(s):
    for a,b in repls:s=s.replace(a,b)
    return s
for k,card in state.get('cards',{}).items():
    if k.startswith(('e','c','l')):card['html']=labels(card['html'])
idx=idx[:m.start()]+m[1]+'window.__SAVED__='+jd(state).replace('</','<\\/')+';'+m[3]+idx[m.end():]
# Avoid replacing actual historical ISO data; these are human-readable cutoff labels only.
# Do not alter embedded state a second time.
m=re.search(state_rx,idx);idx=labels(idx[:m.start()])+m[0]+labels(idx[m.end():])
def fmt(x,n=3):return f'{x:.{n}f}'.replace('.',',')
def signed(x,n=1):return ('+' if x>=0 else '−')+fmt(abs(x),n)
new_translations={}
for prod,screen in (('Soja','scr-exp'),('Milho','scr-corn')):
    rows=p1['programs'][prod]['rows'];latest=rows[-1];previous=rows[-2]
    ly=next(r for r in reversed(rows) if r['date']<='2025-12-09' and r['date'].startswith('2025-'))
    eq(ly['date'],'2025-12-09',prod+' comparable date')
    diffs=[(latest[k]/ly[k]-1)*100 for k in ('ytd_shipped','nominations','commitment')]
    d=diffs[-1];signal='Leitura: '+fmt(abs(d),1)+'% '+('acima' if d>=0 else 'abaixo')+' de 2025'
    new_translations[signal]='Reading: '+f'{abs(d):.1f}'+'% '+('above' if d>=0 else 'below')+' 2025'
    values=[fmt(latest[k]) for k in ('ytd_shipped','nominations','commitment')]+[signed(latest['commitment']-previous['commitment'],3)]
    foot=['mi t · '+signed(x)+'% vs 2025' for x in diffs]+['mi t vs 08/dez']
    for txt,x in zip(foot[:3],diffs):new_translations[txt]='Mmt · '+signed(x).replace(',','.')+'% vs 2025'
    new_translations['mi t vs 08/dez']='Mmt vs Dec 8'
    start=idx.index('id="'+screen+'"');end=idx.index('<div class="grid2',start)
    segment=idx[start:end]
    segment,n=re.subn(r'(<span class="program-signal )(?:weak|strong)( etext">)[^<]*(</span>)',lambda m:m[1]+('strong' if d>=0 else 'weak')+m[2]+signal+m[3],segment)
    eq(n,1,prod+' reading label')
    counter=[0]
    def kpi(m):
        i=counter[0];counter[0]+=1
        return m[1]+values[i]+m[2]+foot[i]+m[3]
    segment,n=re.subn(r'(<div class="program-kpi(?: program-kpi-main)?">[\s\S]*?<b>)[^<]*(</b><small class="etext">)[^<]*(</small></div>)',kpi,segment)
    eq(n,4,prod+' KPI count')
    idx=idx[:start]+segment+idx[end:]
# Add English equivalents for updated exact labels without removing historical translations.
i18n_path='js/core/brz-i18n.js';i18n=(ROOT/i18n_path).read_text()
exact=i18n[i18n.index('const EXACT={'):i18n.index('};',i18n.index('const EXACT={'))]
for line in exact.splitlines():
    m=re.fullmatch(r'\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*"),?\s*',line)
    if not m:continue
    pt,en=map(json.loads,m.groups());newpt=labels(pt)
    if newpt==pt:continue
    newen=en.replace('Nov 27/26 · Dec 4/25 · Dec 4/26','Dec 2/26 · Dec 9/25 · Dec 9/26').replace('Dec 4','Dec 9').replace('day 4','day 9').replace('2.6 Mmt','2.3 Mmt')
    new_translations[newpt]=newen
new_translations['Operacional 09/dez/2026 · MDIC nov/2026 · V53']='Operational Dec 9, 2026 · MDIC Nov 2026 · V53'
new_translations['Posição 09/dez/2026 · 370 cargas']='Snapshot Dec 9, 2026 · 370 cargo lines'
new_translations['09/12/2026']='12/09/2026'
i18n=replace_one(i18n,'const EXACT={','const EXACT={\n'+''.join('    '+jd(k)+':'+jd(v)+',\n' for k,v in new_translations.items()))
changes={**content,'index.html':idx.encode(),i18n_path:i18n.encode()}
for name,data in changes.items():(ROOT/name).write_bytes(data)
items={f['path']:f for f in manifest['files']}
for name,data in changes.items():items[name]={'path':name,'bytes':len(data),'sha256':sha(data)}
manifest['files']=sorted(items.values(),key=lambda x:x['path'])
manifest['cargonaveCutoff']=cut;manifest['programCutoffs']=dict.fromkeys(products,cut)
(ROOT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'cutoff':cut,'snapshots':len(p1['snapshots']),'addedProgramRows':15,'officialUnchanged':True,'updatedKPI':True,'stateRevision':state['revision'],'sourceDivergences':report['exceptions']},ensure_ascii=False))
