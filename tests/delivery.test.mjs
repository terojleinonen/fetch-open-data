import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
const root = new URL('../',import.meta.url);

test('keep public files below 48 MiB and individual images below 512 KiB',async()=>{
  let bytes=0;
  for(const name of await readdir(new URL('public/',root),{recursive:true})){
    const file=await stat(new URL('public/'+name,root));
    if(!file.isFile())continue;
    bytes+=file.size;
    if(/\.(webp|avif|png|jpe?g)$/i.test(name))assert.ok(file.size<=512*1024,name);
  }
  assert.ok(bytes<48*1024*1024,bytes+' public bytes');
});
test('search stays separate and the homepage HTML stays below 25 KiB gzipped',async()=>{
  const base=new URL('.next/server/app/',root);
  const html=await readFile(new URL('index.html',base),'utf8');
  assert.ok(gzipSync(html).length<25*1024);
  assert.doesNotMatch(html,/The Stand — Character room/);
  const index=JSON.parse(await readFile(new URL('search-index.json.body',base),'utf8'));
  assert.ok(index.some(item=>item.href==='/works/carrie'));
});
test('literal artwork and index references resolve',async()=>{
  const assets=new Set();
  for(const folder of ['app','lib','components','catalogue-v2/public']){
    const dir=new URL(folder+'/',root);
    for(const name of await readdir(dir,{recursive:true})){
      if(!/\.(css|tsx?|json)$/.test(name))continue;
      if(!(await stat(new URL(name,dir))).isFile())continue;
      const source=await readFile(new URL(name,dir),'utf8');
      for(const path of source.match(/\/(?:art|textures|character-search)\/[\w/.-]+\.(?:png|webp|avif|jpe?g|json)\b/g)??[])assets.add(path);
    }
  }
  for(const path of assets)assert.ok((await stat(new URL('public'+path,root))).isFile(),path);
});
