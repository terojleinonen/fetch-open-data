import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const nextRequire = createRequire(require.resolve('next/package.json'));
const sharp = nextRequire('sharp');
const {images} = JSON.parse(await fs.readFile('docs/home-campaign-prompts.json', 'utf8'));
const audit=[];
for(const {theme,source} of images){
 for(const [size,width,height,position] of [['desktop',1920,1080,'centre'],['mobile',900,1200,theme==='light'?'east':'west']]){
  for(const format of ['avif','webp']){
   const filename=`public/art/heroes/home-campaign-v2-${theme}-${size}.${format}`;
   const info=await sharp(source).resize(width,height,{fit:'cover',position}).toFormat(format,{quality:format==='avif'?52:78}).toFile(filename);
   audit.push({filename,width,height,bytes:info.size});
  }
 }
}
await fs.writeFile('docs/home-campaign-assets.json',JSON.stringify(audit,null,2)+'\n');
console.log(audit);
