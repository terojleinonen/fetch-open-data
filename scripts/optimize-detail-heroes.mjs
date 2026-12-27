import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const nextRequire = createRequire(require.resolve('next/package.json'));
const sharp = nextRequire('sharp');
const {images} = JSON.parse(await fs.readFile('docs/detail-hero-prompts.json', 'utf8'));
const selected = new Set(process.argv.slice(2));
const audit = selected.size
 ? JSON.parse(await fs.readFile('docs/detail-hero-assets.json', 'utf8')).filter(asset => !selected.has(asset.scene))
 : [];
for(const {scene,theme,source} of images.filter(image => !selected.size || selected.has(image.scene))){
 for(const [size,width,height] of [['desktop',1920,1080],['mobile',900,1200]]){
  for(const format of ['avif','webp']){
   const filename=`public/art/heroes/detail-v1-${scene}-${theme}-${size}.${format}`;
   const info=await sharp(source).resize(width,height,{fit:'cover',position:'centre'}).toFormat(format,{quality:format==='avif'?50:77,effort:3}).toFile(filename);
   audit.push({scene,theme,size,filename,width,height,bytes:info.size});
  }
 }
 console.log(`Optimized ${scene} / ${theme}`);
}
await fs.writeFile('docs/detail-hero-assets.json',JSON.stringify(audit,null,2)+'\n');
const max=Math.max(...audit.filter(a=>a.filename.endsWith('.avif')).map(a=>a.bytes));
console.log(`${audit.length} assets. Largest AVIF: ${Math.round(max/1024)} KiB.`);
