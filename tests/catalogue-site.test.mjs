import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {bootstrap,root} from '../catalogue-v2/lib/database.mjs';
import {siteSnapshot} from '../catalogue-v2/scripts/export-site.mjs';
const db=new PGlite();await bootstrap(db);const site=await siteSnapshot(db);
test.after(()=>db.close());
test('active site snapshot exactly reflects PostgreSQL identities and current reviewed inputs',async()=>{
 const stored=JSON.parse(await readFile(new URL('../catalogue-v2/public/site.json',import.meta.url)));
 const {inputHash,...metadata}=stored.metadata;
 assert.deepEqual({...stored,metadata},JSON.parse(JSON.stringify(site)));
 const hash=createHash('sha256');for(const f of (await readdir(new URL('reviewed/',root))).filter(f=>f.endsWith('.json')).sort())hash.update(await readFile(new URL('reviewed/'+f,root)));
 assert.equal(inputHash,hash.digest('hex'));
 assert.equal(site.works.length,292);assert.equal(site.characters.length,1151);
 assert.ok(site.works.every(w=>w.id.startsWith('work:')));
 assert.ok(site.characters.every(c=>c.id.startsWith('character:')));
});
test('covers and posters resolve through database asset ownership and preserve attribution',async()=>{
 assert.equal(site.editions.length,120);assert.equal(site.adaptations.length,84);
 const assets=(await db.query('SELECT * FROM catalogue_v2.media_asset')).rows;
 const files=(await db.query('SELECT * FROM catalogue_v2.media_file')).rows;
 assert.equal(files.length,203);
 for(const f of files){const bytes=await readFile(new URL('../public'+f.public_path,import.meta.url));assert.equal(bytes.length,f.byte_size);assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256);}
 for(const e of site.editions){const a=assets.find(a=>a.id===e.id);assert.equal(a.entity_id,e.workId);assert.equal(files.find(f=>f.asset_id===a.id).public_path,e.cover.imageUrl);assert.ok(e.cover.attribution);}
 for(const a of site.adaptations){const poster=site.screenDetails.records[a.id].posterUrl;if(poster)assert.ok(assets.some(m=>m.entity_id===a.id&&m.asset_kind==='poster'&&files.find(f=>f.asset_id===m.id)?.public_path===poster));}
 assert.ok(!site.adaptations.some(a=>a.title==='The Stand (2020 miniseries)'||a.title==='Fairy Tale (TV series)'));
 assert.equal(site.adaptations.filter(a=>a.title.startsWith('Carrie (')).length,3);
});
test('unreviewed profiles, legacy casts and pending screen links cannot leak into the public catalogue',()=>{
 assert.deepEqual(site.descriptions,{works:{},characters:{},adaptations:{}});
 assert.ok(site.adaptations.every(a=>!a.facts.originalWorkTitle));
 assert.ok(site.appearances.every(a=>!a.spoiler));
 for(const record of Object.values(site.characterClaims.characters))assert.ok(record.claims.every(c=>!c.spoiler));
 const ben=site.dossiers.characterFacts['ben-mears'];assert.equal(ben.length,1);assert.equal(ben[0].text,'Wears a sweater.');
 assert.equal(site.dossiers.characterFacts['dud-rogers'],undefined);
});
test('website entry modules use the PostgreSQL view and rebuild it before dev and production builds',async()=>{
 for(const name of ['lib/data.ts','lib/places.ts','lib/text-dossiers.ts','lib/book-editorial.ts','lib/collection-membership.ts']){
  const text=await readFile(new URL('../'+name,import.meta.url),'utf8');assert.ok(text.includes('catalogue-v2/public/site.json'));assert.ok(!text.includes('@/data/'));
 }
 const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url)));
 assert.equal(pkg.scripts.predev,'pnpm catalogue:v2:export');assert.equal(pkg.scripts.prebuild,'pnpm catalogue:v2:export');
});

test('all app-reachable catalogue modules are disconnected from legacy JSON',async()=>{
 const base=new URL('../',import.meta.url),seen=new Set();
 async function walk(file){
  if(seen.has(file))return;seen.add(file);
  const text=await readFile(new URL(file,base),'utf8');
  assert.ok(!/from\s+['"]@\/data\//.test(text),`Legacy data reachable through ${file}`);
  for(const [,path] of text.matchAll(/(?:from\s+|import\s*)['"](@\/[^'"]+|\.\.?\/[^'"]+)['"]/g)){
   const url=path.startsWith('@/')?new URL(path.slice(2),base):new URL(path,new URL(file,base));
   const rel=decodeURIComponent(url.pathname.slice(base.pathname.length));
   for(const suffix of ['', '.ts','.tsx','/index.ts','/index.tsx']){
    const candidate=rel+suffix;
    if(!/\.tsx?$/.test(candidate))continue;
    try{await readFile(new URL(candidate,base));}catch{continue;}
    await walk(candidate);break;
   }
  }
 }
 async function appFiles(dir){for(const item of await readdir(new URL(dir,base),{withFileTypes:true})){const file=dir+'/'+item.name;if(item.isDirectory())await appFiles(file);else if(/\.tsx?$/.test(file))await walk(file);}}
 await appFiles('app');assert.ok(seen.size>30);
});


test('Bunyan background reaches the public IT cast while remaining separate from physical claims',()=>{
 assert.ok(site.appearances.some(a=>a.characterId==='character:paul-bunyan'&&a.workId==='work:novel:it'));
 const context=site.characterClaims.characters['character:paul-bunyan'].claims.filter(c=>c.predicate==='culturalContext');
 assert.equal(context.length,3);assert.ok(context.every(c=>c.workId==='work:novel:it'&&!c.spoiler));
 assert.ok(context.some(c=>c.url.includes('mnhs.org')&&c.value.includes('not a documented historical person')));
 assert.ok(context.some(c=>c.value.includes('1914')));
 assert.ok(context.some(c=>c.value.includes('statue at Derry')));
 assert.equal(site.dossiers.characterFacts['paul-bunyan'],undefined);
});

test('reviewed literary aliases retain their source and are removed from the public view when marked as spoilers', async () => {
 const id = 'character:frank-macintosh';
 const publicAlias = snapshot => snapshot.characterClaims.characters[id].claims
   .find(claim => claim.predicate === 'characterAlias' && claim.value === 'Solar Elvis');
 assert.equal(publicAlias(site)?.workId, 'work:novel:billy-summers');
 assert.match(publicAlias(site)?.sourceLocator ?? '', /Chapter 1/);
 await db.transaction(async transaction => {
   await transaction.query('UPDATE catalogue_v2.assertion SET spoiler = true WHERE id = $1', [publicAlias(site).id]);
   assert.equal(publicAlias(await siteSnapshot(transaction)), undefined);
   await transaction.rollback();
 });
});
