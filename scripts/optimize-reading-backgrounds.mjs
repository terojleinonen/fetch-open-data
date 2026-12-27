import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const nextRequire=createRequire(require.resolve('next/package.json'));
const sharp=nextRequire('sharp');
const {images}=JSON.parse(await fs.readFile('docs/reading-background-prompts.json','utf8'));
const audit=[];
for(const {theme,source} of images){for(const format of ['avif','webp']){
 const filename=`public/art/backgrounds/reading-${theme}-v1.${format}`;
 const info=await sharp(source).resize(1600,900,{fit:'cover'}).toFormat(format,{quality:format==='avif'?45:72,effort:3}).toFile(filename);
 audit.push({filename,width:info.width,height:info.height,bytes:info.size});
}}
await fs.writeFile('docs/reading-background-assets.json',JSON.stringify(audit,null,2)+'\n');
console.log(audit);
