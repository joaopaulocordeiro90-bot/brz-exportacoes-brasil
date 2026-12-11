from pathlib import Path
import json,hashlib,re,subprocess
root=Path('.')
m=json.loads((root/'manifest.json').read_text())
expected={f['path']:f['sha256'] for f in m['files'] if f['path'].startswith('data/')}
for p,h in expected.items():assert hashlib.sha256(Path(p).read_bytes()).hexdigest()==h,p
p=Path('index.html');s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
# Same login, legacy cards and screens; added module is loaded alongside existing models.
if 'src="js/modules/brz-intelligence.js"' not in s:
 once('<script id="brz-desk-ui" src="js/modules/brz-desk-ui.js"','<script src="js/modules/brz-intelligence.js" data-brz-module="1"></script>\n<script id="brz-desk-ui" src="js/modules/brz-desk-ui.js"')
if 'href="css/101-intelligence.css"' not in s:once('</head>','<link rel="stylesheet" href="css/101-intelligence.css" data-brz-module="1">\n</head>')
# Retain existing page entrance and all destinations, make the hub name explicit.
s=s.replace('Mesa de Análise</button>','Inteligência</button>',1).replace('Mesa de Análise</div>','Inteligência</div>',1)
s=s.replace('MDIC nov/2026 · V53','MDIC nov/2026 · V54')
p.write_text(s)
# All legacy data and rendering/export modules other than additive SVG support are untouched.
for f,h in expected.items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h,f
m['version']='V54';m['status']='automated_parity_passed_visual_review_pending'
items={f['path']:f for f in m['files']}
for f in ['js/modules/brz-intelligence.js','css/101-intelligence.css','docs/v54-methodology.md']:
 items[f]={'path':f}
for f in items:
 b=Path(f).read_bytes();items[f]={'path':f,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()}
m['files']=sorted(items.values(),key=lambda x:x['path'])
Path('manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print('Data SHA-256 unchanged:',len(expected))
