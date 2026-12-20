from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import re
root=Path(__file__).resolve().parents[1]
out=root.parent/'outputs'
out.mkdir(exist_ok=True)
scripts={'models.py','files.json','verify.cjs','sim.cjs','build.mjs','smoke.py','logistics.test.mjs','pack.py'}
for kind in ['Web','Source']:
 dest=out/f'EastAsia-v2.0-{kind}.zip'
 with ZipFile(dest,'w',ZIP_DEFLATED,compresslevel=8) as z:
  for d in ['src','runtime','public','scripts']:
   for f in sorted((root/d).rglob('*')):
    if not f.is_file():continue
    if d=='scripts' and (kind=='Web' or f.name not in scripts):continue
    if d=='src' and kind=='Web' and f.suffix!='.js':continue
    if f.suffix=='.glb' and f.parent.name=='assets':continue
    z.write(f,f.relative_to(root).as_posix())
  for name in ['index.html','style.css','v2.css','THREE-LICENSE.txt']+(['README.md','package.json','tsconfig.json','audit.jsonl','observer.jsonl'] if kind=='Source' else []):
   z.write(root/name,name)
 with ZipFile(dest) as z:
  assert not z.testzip()
  assert len([k for k in z.namelist() if k.endswith('.glb')])==11
  for f in re.findall(r'(?:src|href)="([^"]+)"',z.read('index.html').decode()):
   if not f.startswith(('#','http','data:')):assert f in z.namelist(),f
  print(dest,len(z.namelist()),dest.stat().st_size)
