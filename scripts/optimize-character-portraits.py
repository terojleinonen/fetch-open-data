#!/usr/bin/env python3
"""Encode the three paired character studies. PNG sources stay outside the project.
Usage: python scripts/optimize-character-portraits.py /absolute/source-map.json
Source map: [{slug, theme, path}]. Requires Pillow with AVIF/WebP support.
"""
import importlib.util,json,sys
from pathlib import Path
from PIL import Image,ImageOps
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('hero_encoder',ROOT/'scripts/optimize-hero-images.py')
encoder=importlib.util.module_from_spec(spec);spec.loader.exec_module(encoder)
SLUGS={'annie-wilkes','danny-torrance','roland-deschain'}
def main():
 sources=json.loads(Path(sys.argv[1]).read_text())
 if len(sources)!=6 or {(s['slug'],s['theme']) for s in sources}!={(slug,t) for slug in SLUGS for t in ['light','dark']}:raise SystemExit('Expected three light/dark pairs')
 out=ROOT/'public/art/character-studies';out.mkdir(parents=True,exist_ok=True);files=[];source_bytes=0
 for source in sources:
  path=Path(source['path']);source_bytes+=path.stat().st_size
  with Image.open(path) as raw:im=ImageOps.exif_transpose(raw).convert('RGB')
  for size,dims,budget in [('large',(768,1024),120000),('small',(384,512),45000)]:
   image=ImageOps.fit(im,dims,method=Image.Resampling.LANCZOS)
   for fmt,start,floor in [('AVIF',57,39),('WEBP',78,57)]:
    quality=start;data=encoder.encode(image,fmt,quality)
    while len(data)>budget and quality>floor:quality-=3;data=encoder.encode(image,fmt,quality)
    if len(data)>budget:raise SystemExit('Portrait exceeds budget')
    name=f"{source['slug']}-{source['theme']}-{size}.{fmt.lower()}";(out/name).write_bytes(data)
    files.append({'file':name,'bytes':len(data),'width':dims[0],'height':dims[1],'quality':quality})
 report={'sourceCount':6,'sourceBytes':source_bytes,'outputCount':len(files),'outputBytes':sum(f['bytes'] for f in files),'largeBudgetBytes':120000,'smallBudgetBytes':45000,'files':files}
 for batch_path in sorted((ROOT/'data').glob('character-art-batch-*-audit.json')):
  batch=json.loads(batch_path.read_text());report['files']+=batch['files'];report['sourceCount']+=batch['sourceCount'];report['sourceBytes']+=batch['sourceBytes'];report['outputCount']=len(report['files']);report['outputBytes']=sum(f['bytes'] for f in report['files'])
 (ROOT/'data/character-portrait-audit.json').write_text(json.dumps(report,indent=2)+'\n')
 print(json.dumps({k:v for k,v in report.items() if k!='files'},indent=2))
if __name__=='__main__':main()
