#!/usr/bin/env python3
"""Encode a numbered character-art batch; retain originals outside the repository.
Usage: python scripts/optimize-character-art-batch.py /absolute/source-map.json 02
Source entries: {slug, theme, path}. Requires Pillow AVIF/WebP support.
"""
import importlib.util,json,sys,re
from pathlib import Path
from PIL import Image,ImageOps
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('hero_encoder',ROOT/'scripts/optimize-hero-images.py')
encoder=importlib.util.module_from_spec(spec);spec.loader.exec_module(encoder)
def main():
 sources=json.loads(Path(sys.argv[1]).read_text());batch=sys.argv[2] if len(sys.argv)>2 else '01'
 if not re.fullmatch(r'[0-9]{2}',batch):raise SystemExit('Expected two-digit batch id')
 slugs={s['slug'] for s in sources}
 if not 1<=len(slugs)<=6 or any(not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',slug) for slug in slugs) or len(sources)!=2*len(slugs) or {(s['slug'],s['theme']) for s in sources}!={(slug,t) for slug in slugs for t in ['light','dark']}:raise SystemExit('Expected unique light/dark pairs')
 out=ROOT/'public/art/character-studies';out.mkdir(parents=True,exist_ok=True);files=[]
 for source in sources:
  with Image.open(source['path']) as raw:im=ImageOps.exif_transpose(raw).convert('RGB')
  for size,dims,budget in [('large',(768,1024),120000),('small',(384,512),45000)]:
   image=ImageOps.fit(im,dims,method=Image.Resampling.LANCZOS)
   for fmt,start,floor in [('AVIF',57,27),('WEBP',78,35)]:
    quality=start;data=encoder.encode(image,fmt,quality)
    while len(data)>budget and quality>floor:quality-=3;data=encoder.encode(image,fmt,quality)
    if len(data)>budget:raise SystemExit('Character art exceeds budget')
    name=f"{source['slug']}-{source['theme']}-{size}.{fmt.lower()}";(out/name).write_bytes(data)
    files.append({'file':name,'bytes':len(data),'width':dims[0],'height':dims[1],'quality':quality})
 report={'sourceCount':len(sources),'sourceBytes':sum(Path(s['path']).stat().st_size for s in sources),'outputCount':len(files),'outputBytes':sum(f['bytes'] for f in files),'largeBudgetBytes':120000,'smallBudgetBytes':45000,'files':files}
 (ROOT/f'data/character-art-batch-{batch}-audit.json').write_text(json.dumps(report,indent=2)+'\n')
 audit_path=ROOT/'data/character-portrait-audit.json';audit=json.loads(audit_path.read_text())
 old=[f for f in audit['files'] if not any(f['file'].startswith(slug+'-') for slug in slugs)]
 audit['files']=old+files;audit['outputCount']=len(audit['files']);audit['outputBytes']=sum(f['bytes'] for f in audit['files']);audit['sourceCount']=6+sum(json.loads(p.read_text())['sourceCount'] for p in (ROOT/'data').glob('character-art-batch-*-audit.json'))
 audit['sourceBytes']=14398503+sum(json.loads(p.read_text())['sourceBytes'] for p in (ROOT/'data').glob('character-art-batch-*-audit.json'));audit_path.write_text(json.dumps(audit,indent=2)+'\n')
 print(json.dumps({k:v for k,v in report.items() if k!='files'},indent=2))
if __name__=='__main__':main()
