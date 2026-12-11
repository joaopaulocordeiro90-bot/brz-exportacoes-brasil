from pathlib import Path
import json,hashlib,re
root=Path('.')
p=Path('index.html')
s=p.read_text()
m=json.loads(Path('manifest.json').read_text())
data={f['path']:f['sha256'] for f in m['files'] if f['path'].startswith('data/')}
for f,h in data.items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h
if 'css/102-global-layout.css' not in s:s=s.replace('</head>','<link rel="stylesheet" href="css/102-global-layout.css" data-brz-module="1">\n</head>',1)
s=s.replace('MDIC nov/2026 · V54','MDIC nov/2026 · V54.1') if 'MDIC nov/2026 · V54.1' not in s else s
s=s.replace('data-programs-open="Sorgo"','data-programs-open="Soja"')
s=s.replace('Line-up por Portos — evolução das nomeações','Lineup de soja por porto — evolução das nomeações')
s=s.replace('03/12 → 04/12 · abertura da variação diária','08/12 → 09/12 · abertura da variação diária')
# Avoid stale subtitle if previous wording differs by HTML entity; runtime dates remain the chart source of truth.
s=s.replace('03/12 → 04/12','08/12 → 09/12')
s=s.replace('Abrir Mesa de Análise →','Abrir inteligência de exportações →')
p.write_text(s)
items={f['path']:f for f in m['files']}
for f in ['css/102-global-layout.css','docs/v54-1-review.md']:items[f]={'path':f}
for f in items:
 b=Path(f).read_bytes();items[f]={'path':f,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()}
m['version']='V54.1';m['files']=sorted(items.values(),key=lambda x:x['path'])
Path('manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
