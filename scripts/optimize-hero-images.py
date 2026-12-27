#!/usr/bin/env python3
"""Encode a source map outside the repository into budgeted, metadata-free hero assets.
Usage: python scripts/optimize-hero-images.py /absolute/path/to/sources.json
Requires Pillow with AVIF and WebP support. Source map: [{scene, theme, path}].
Only the final AVIF/WebP renditions and a small measurement report enter the project.
"""
import io,json,sys
from pathlib import Path
from PIL import Image,ImageOps
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/art/heroes'
SCENES={'home','works','characters','places','adaptations','desk','trails','multiverse','sources'}
def encode(image,fmt,quality):
 stream=io.BytesIO();options={'quality':quality}
 if fmt=='AVIF':options.update(speed=6,subsampling='4:2:0')
 else:options.update(method=6)
 image.save(stream,format=fmt,**options);return stream.getvalue()
def main():
 sources=json.loads(Path(sys.argv[1]).read_text()); expected={(s,t) for s in SCENES for t in ['light','dark']}
 if {(v['scene'],v['theme']) for v in sources}!=expected or len(sources)!=18:raise SystemExit('Expected exactly nine light/dark pairs')
 OUT.mkdir(parents=True,exist_ok=True);records=[];source_bytes=0;benchmark=None
 for source in sources:
  original=Path(source['path']);source_bytes+=original.stat().st_size
  with Image.open(original) as raw:image=ImageOps.exif_transpose(raw).convert('RGB')
  for size,dimensions in [('desktop',(1536,864)),('mobile',(768,432))]:
   resized=ImageOps.fit(image,dimensions,method=Image.Resampling.LANCZOS)
   for fmt,start,minquality in [('AVIF',57,38),('WEBP',78,58)]:
    budget=180_000 if size=='desktop' else 65_000
    quality=start;data=encode(resized,fmt,quality)
    while len(data)>budget and quality>minquality:quality-=3;data=encode(resized,fmt,quality)
    if len(data)>budget:raise SystemExit(f"Budget exceeded: {source['scene']} {source['theme']} {size} {fmt}")
    name=f"{source['scene']}-{source['theme']}-{size}.{fmt.lower()}";(OUT/name).write_bytes(data)
    records.append({'file':name,'bytes':len(data),'width':dimensions[0],'height':dimensions[1],'quality':quality})
   if source['scene']=='home' and source['theme']=='light' and size=='desktop':
    lossless=io.BytesIO();resized.save(lossless,format='WEBP',lossless=True,method=6)
    jpeg=io.BytesIO();resized.save(jpeg,format='JPEG',quality=80,optimize=True,progressive=True)
    benchmark={'scene':'home-light','dimensions':list(dimensions),'losslessWebpBytes':len(lossless.getvalue()),'jpegQuality80Bytes':len(jpeg.getvalue())}
 report={'sourceCount':18,'sourceBytes':source_bytes,'outputCount':len(records),'outputBytes':sum(r['bytes'] for r in records),'desktopBudgetBytes':180000,'mobileBudgetBytes':65000,'losslessComparison':benchmark,'files':records}
 (ROOT/'data/hero-image-audit.json').write_text(json.dumps(report,indent=2)+'\n')
 print(json.dumps({k:v for k,v in report.items() if k!='files'},indent=2))
if __name__=='__main__':main()
