import base64,copy,gzip,hashlib,json,lzma,re,sys,zipfile
from pathlib import Path
ROOT=Path(sys.argv[1]); delta=Path(sys.argv[2]); dest=Path(sys.argv[3])
packed=lambda p:json.loads(gzip.decompress(base64.b64decode(re.fullmatch(rb'document\.getElementById\("[^"]+"\)\.textContent="([A-Za-z0-9+/=]+)";\s*',p.read_bytes())[1])))
jd=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False)
raw=base64.b64decode(''.join(delta.read_text().split()),validate=True)
assert hashlib.sha256(raw).hexdigest()=='f48f551ae3df99ebd7ccbff0693469191b43c5ed511ffe2cd2549ba070d0b8e5'
D=json.loads(lzma.decompress(raw));report=json.loads(D['audit']['docs/lineup-2026-12-09-audit.json'])
phys='data/brz-physical-data.js';cg='data/cargonavi-data.js';corn='data/corn-program-data.js';db='data/operational-legacy.js'
for p in (phys,cg,corn,db):assert hashlib.sha256((ROOT/p).read_bytes()).hexdigest()==report['oldModuleSHA256'][p],p
P=packed(ROOT/phys);G=packed(ROOT/cg);C=json.loads(json.loads((ROOT/corn).read_text().split('textContent=',1)[1].strip().rstrip(';')));B=json.loads((ROOT/db).read_text().split('=',1)[1].strip().rstrip(';'))
def ops(root,changes):
 for op,path,val in changes:
  d=root
  for k in path[:-1]:d=d[k]
  k=path[-1]
  if op=='s':d[k]=val
  elif op=='a':d[k].extend(val)
  elif op=='p':d[k]=val+d[k]
  else:raise ValueError(op)
def v(r):
 q=r['quantity'];q=int(q) if q is not None and q==int(q) else q
 return [r[k] if k!='quantity' else q for k in D['vkeys']]+[int(isinstance(r.get('rawValues',[None]*7)[6],float)),r.get('rawValues',[None]*9)[8]]
def record(day,num,vr):
 port,vessel,arr,etb,ets,status,q,cargo,trader,dest,berth,call,rawfloat,extra=vr
 return dict(zip(D['keys'],[f'{day}-{num:04d}',port,vessel,arr,etb,ets,status,status,float(q),'',cargo,trader,dest,berth,[port,vessel,arr,etb,ets,status,float(q) if rawfloat else int(q),cargo,extra,None,trader,dest,berth],True,vessel=='TBN',call,call+'|'+cargo]))
vectors=[v(r) for s in P['snapshots'] for r in s['rows']]
for s in D['snapshots']:
 rows=[]
 for num,i,*rest in s['rows']:
  if i==-1:vr=rest
  else:
   vr=vectors[i].copy();mask,*vals=rest;pos=iter(vals)
   for j in range(len(vr)):
    if mask&(1<<j):vr[j]=next(pos)
   assert next(pos,None) is None
  vectors.append(vr);rows.append(record(s['snapshotDate'],num,vr))
 P['snapshots'].append({k:rows if k=='rows' else s[k] for k in P['snapshots'][-1]})
ops(P,D['physicalOps']);ops(G,D['cargonaviOps']);ops(C,D['cornOps']);ops(B,D['dbOps'])
fields=list(G['rows'][0]);G['rows']=[{k:r[k] for k in fields} for r in P['snapshots'][-1]['rows']]
fields=list(C['cargonaveActiveCorn'][0]);C['cargonaveActiveCorn']=[{k:r[k] for k in fields} for r in P['snapshots'][-1]['rows'] if r['cargo']=='MZ' and r['status'] in {'WTNG','LDNG'}]
def pack(p,obj):
 raw=gzip.compress(jd(obj).encode(),compresslevel=9,mtime=0);raw=raw[:9]+b'\xff'+raw[10:];return f'document.getElementById("{p}").textContent="{base64.b64encode(raw).decode()}";\n'.encode()
modules={phys:pack('brz-physical-data',P),cg:pack('cargonavi-data',G),corn:('document.getElementById("corn-program-data").textContent='+jd(jd(C))+';\n').encode(),db:('const DB='+jd(B)+';\n').encode()}
for p,body in modules.items():
 got=hashlib.sha256(body).hexdigest();assert got==report['newModuleSHA256'][p],(p,got,report['newModuleSHA256'][p])
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p,data in {**modules,**{k:v.encode() for k,v in D['audit'].items()}}.items():z.writestr(p,data)
print('Reconstructed all four original module SHA-256 digests exactly')
