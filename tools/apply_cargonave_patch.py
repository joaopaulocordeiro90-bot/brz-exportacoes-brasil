#!/usr/bin/env python3
"""Validate an append-only Cargonave data patch against the production BRZ modules."""
import base64, gzip, hashlib, json, math, re, sys, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
MODULES=('data/brz-physical-data.js','data/cargonavi-data.js')
sha=lambda b:hashlib.sha256(b).hexdigest()
def payload(b):
    m=re.fullmatch(rb'document\.getElementById\("[^"]+"\)\.textContent="([A-Za-z0-9+/=]+)";\s*',b)
    if not m:raise ValueError('Unexpected module format')
    return json.loads(gzip.decompress(base64.b64decode(m[1],validate=True)))
def eq(a,b):
    assert a==b,'Historical or out-of-scope data differs'
def close(a,b):assert math.isclose(a,b,abs_tol=0.001,rel_tol=0),(a,b)
path=Path(sys.argv[1])
assert re.fullmatch(r'BRZ_Cargonave_\d{4}-\d{2}-\d{2}_patch\.zip',path.name)
with zipfile.ZipFile(path) as z:
    audit_names=[n for n in z.namelist() if re.fullmatch(r'docs/cargonave-\d{4}-\d{2}-\d{2}-audit\.json',n)]
    assert len(audit_names)==1
    audit_name=audit_names[0]
    assert sorted(z.namelist())==sorted([*MODULES,audit_name])
    report_bytes=z.read(audit_name);report=json.loads(report_bytes)
    new={n:z.read(n) for n in MODULES}
old={n:(ROOT/n).read_bytes() for n in MODULES}
for n in MODULES:
    eq(sha(new[n]),report['newModuleSHA256'][n])
    if all(sha(old[k])==report['newModuleSHA256'][k] for k in MODULES):
        print('Patch already applied.');sys.exit(0)
    eq(sha(old[n]),report['oldModuleSHA256'][n])
before,after=payload(old[MODULES[0]]),payload(new[MODULES[0]])
cg0,cg1=payload(old[MODULES[1]]),payload(new[MODULES[1]])
for key in ('official','programs','officialCutoff','officialScopeChanges','sourceArchives','update51','update52'):
    eq(before[key],after[key])
eq(before['coverage']['consolidatedPrograms'],after['coverage']['consolidatedPrograms'])
eq(before['coverage']['officialByProduct'],after['coverage']['officialByProduct'])
n=len(before['snapshots'])
eq(after['snapshots'][:n],before['snapshots'])
eq(cg1['history'][:n],cg0['history'])
added=after['snapshots'][n:];hist=cg1['history'][n:]
assert added and len(added)==len(hist)==len(report['updates'])
eq([s['snapshotDate'] for s in added],[x['date'] for x in report['updates']])
dates=[s['snapshotDate'] for s in after['snapshots']]
eq(dates,sorted(set(dates)))
eq(after['snapshotDate'],dates[-1]);eq(cg1['snapshotDate'],dates[-1]);eq(after['coverage']['cargonave'],dates[-1]);eq(report['cargonaveCutoff'],dates[-1])
assert len(after['snapshots'])==report['newSnapshots']
for snap,h,u in zip(added,hist,report['updates']):
    eq(snap['sha256'],u['sha256']);eq(h,u['summary'])
    rows=snap['rows'];eq(len(rows),h['rows']);eq(len({r['id'] for r in rows}),len(rows))
    assert all(r['status'] in {'WTNG','LDNG','DISCH','SAILED'} and r['statusObserved'] and isinstance(r['quantity'],(int,float)) and math.isfinite(r['quantity']) and r['quantity']>=0 for r in rows)
    active=[r for r in rows if r['status'] in {'WTNG','LDNG','DISCH'}]
    close(sum(r['quantity'] for r in rows),h['totalQty'])
    close(sum(r['quantity'] for r in active),h['activeQty'])
    for cargo in ('SB','MZ'):
        close(sum(r['quantity'] for r in active if r['cargo']==cargo),h['activeCargo'][cargo])
    for k,v in h['byStatus'].items():close(sum(r['quantity'] for r in rows if r['status']==k),v)
    for k,v in h['activePorts'].items():close(sum(r['quantity'] for r in active if r['port']==k),v)
fields=list(cg0['rows'][0])
eq(cg1['rows'],[{k:r[k] for k in fields} for r in added[-1]['rows']])
manifest=json.loads((ROOT/'manifest.json').read_text())
for f in manifest['files']:
    p=ROOT/f['path']
    eq(sha(p.read_bytes()),f['sha256'])
for name,b in new.items():(ROOT/name).write_bytes(b)
(ROOT/audit_name).write_bytes(report_bytes)
items={f['path']:f for f in manifest['files']}
for name in (*MODULES,audit_name):
    b=(ROOT/name).read_bytes();items[name]={'path':name,'bytes':len(b),'sha256':sha(b)}
manifest['files']=sorted(items.values(),key=lambda x:x['path'])
manifest['cargonaveCutoff']=dates[-1]
(ROOT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'oldSnapshots':n,'newSnapshots':len(after['snapshots']),'cutoff':dates[-1],'programsUnchanged':True,'officialUnchanged':True},ensure_ascii=False))
