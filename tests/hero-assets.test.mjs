import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const root=new URL('../',import.meta.url);
const source=await readFile(new URL('lib/hero-assets.ts',root),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {heroScenes,heroSceneForPath,heroImageSet}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
test('every principal entrance has a hero while individual records keep their own layout',()=>{
 for(const path of ['/','/works','/characters','/places','/adaptations','/library','/library/trails','/multiverse','/sources','/timeline','/antagonists'])assert.ok(heroScenes.includes(heroSceneForPath(path)),path);
 for(const path of ['/works/it','/library/trails/hearts-to-the-tower','/multiverse/world/derry','/unknown'])assert.equal(heroSceneForPath(path),null);
 assert.match(heroImageSet('home','dark','desktop'),/home-campaign-v2-dark-desktop.avif.*image\/avif.*home-campaign-v2-dark-desktop.webp/);
});
test('hero originals never ship and every responsive rendition respects its file budget',async()=>{
 const manifests=['home-campaign-assets','section-hero-assets','detail-hero-assets'];
 const assets=(await Promise.all(manifests.map(async name=>JSON.parse(await readFile(new URL(`docs/${name}.json`,root),'utf8'))))).flat();
 const files=await readdir(new URL('public/art/heroes/',root));
 const declared=new Map(assets.map(a=>[a.filename,a]));
 assert.equal(declared.size,assets.length,'The active export manifests must not duplicate assets.');
 for(const scene of heroScenes)for(const theme of ['light','dark'])for(const size of ['desktop','mobile']){
  const urls=[...heroImageSet(scene,theme,size).matchAll(/url\("([^"]+)"\)/g)].map(match=>`public${match[1]}`);
  assert.equal(urls.length,2);
  for(const file of urls)assert.ok(declared.has(file),`Referenced hero is missing from the final manifests: ${file}`);
 }
 for(const asset of assets){
  const bytes=(await stat(new URL(asset.filename,root))).size;
  assert.equal(bytes,asset.bytes,asset.filename);
  const avif=asset.filename.endsWith('.avif');
  const mobile=asset.filename.includes('-mobile.');
  const budget=mobile?(avif?115000:215000):(avif?230000:430000);
  assert.ok(bytes<=budget,`Image exceeds its current rendition budget: ${asset.filename}`);
  if(asset.filename.includes('/detail-')&&avif)assert.ok(bytes<=145000,'Detail AVIF exceeds 145 kB.');
 }
 assert.ok(files.every(f=>/\.(avif|webp)$/.test(f)));
});
