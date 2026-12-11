from pathlib import Path
import json,hashlib
p=Path('index.html');s=p.read_text()
m=json.loads(Path('manifest.json').read_text())
old={f['path']:f['sha256'] for f in m['files'] if f['path'].startswith('data/')}
for f,h in old.items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h,f
if 'src="js/modules/brz-daily.js"' not in s:
 a='<script id="brz-desk-ui" src="js/modules/brz-desk-ui.js"'
 assert s.count(a)==1
 s=s.replace(a,'<script src="js/modules/brz-daily.js" data-brz-module="1"></script>\n'+a,1)
s=s.replace('MDIC nov/2026 · V54.1','MDIC nov/2026 · V55')
p.write_text(s)
items={f['path']:f for f in m['files']}
for f in ['js/modules/brz-daily.js','docs/v55-methodology.md']:items[f]={'path':f}
for f in items:
 b=Path(f).read_bytes();items[f]={'path':f,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()}
m['version']='V55';m['files']=sorted(items.values(),key=lambda x:x['path'])
Path('manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
