import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import test from 'node:test';
import ts from 'typescript';
import {cleanCatalogue,validateCatalogue} from '../scripts/lib/catalogue-cleanup.mjs';
const root=new URL('../',import.meta.url),baseline='archives/data-cleanup-baseline-v1/';
const read=async path=>JSON.parse(await readFile(new URL(path,root),'utf8'));
const data={};for(const file of (await readdir(new URL('data/',root))).filter(f=>f.endsWith('.json')).sort())data[file]=await read('data/'+file);
const before={};for(const file of ['works','characters','adaptations','character-appearances','character-claims','antagonist-status','book-editorial'])before[file]=await read(baseline+'data/'+file+'.json');
async function adapter(prefix=''){
 let source=await readFile(new URL(prefix+'lib/data.ts',root),'utf8');
 // Exercise legacy canonicalization with its historical inputs; active v2 is
 // independently verified in catalogue-site.test.mjs.
 if(source.includes('import snapshot from')){
  const names={works:'works',characters:'characters',appearances:'character-appearances',adaptations:'adaptations',editions:'editions',descriptions:'descriptions',characterClaims:'character-claims',awards:'awards',screenDetails:'screen-details',researchIndex:'research-index',antagonistStatus:'antagonist-status',workAliases:'work-id-aliases'};
  const snapshot={metadata:{},roles:[]};
  for(const [key,file] of Object.entries(names))snapshot[key]=await read(prefix+'data/'+file+'.json');
  source=source.replace('import snapshot from "@/catalogue-v2/public/site.json";',`const snapshot=${JSON.stringify(snapshot)};`);
 }

 for(const [,name,path] of source.matchAll(/import (\w+) from "@\/(data\/[^";]+)";/g))source=source.replace(`import ${name} from "@/${path}";`,`const ${name}=${JSON.stringify(await read(prefix+path))};`);
 source=source.replace('import {bookEditorial} from "@/lib/book-editorial";',`const bookEditorial=id=>(${JSON.stringify(before['book-editorial'].records)})[id];`);
 const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}

test('the original source snapshot is intact and cleanup never drops characters or appearances',async()=>{
 const manifest=await read(baseline+'manifest.json');
 for(const row of manifest.files)assert.equal(createHash('sha256').update(await readFile(new URL(baseline+row.path,root))).digest('hex'),row.sha256,row.path);
 for(const [file,key] of [['characters','id'],['adaptations','id'],['character-appearances','id']])assert.deepEqual(data[file+'.json'].map(r=>r[key]),before[file].map(r=>r[key]));
 assert.equal(before.works.length-data['works.json'].length,Object.keys(data['work-id-aliases.json']).length);
});

test('published work identity, URL slugs and effective years survive canonicalization',async()=>{
 const [old,current]=await Promise.all([adapter(baseline),adapter()]);
 assert.deepEqual(current.works.map(w=>[w.id,w.title,w.year]),old.works.map(w=>[w.id,w.title,w.year]));
 for(const [alias,target] of Object.entries(data['work-id-aliases.json'])){
  assert.equal(current.workById.get(alias).id,target);
  assert.deepEqual(current.workEditions(alias),current.workEditions(target));
  assert.ok(current.workCover(target),target);
 }
});

test('claim facts, source attribution and verification are preserved without promoting imported evidence',()=>{
 for(const [id,profile] of Object.entries(before['character-claims'].characters)){
  const after=data['character-claims.json'].characters[id];
  // New source reviews may append claims; every original claim must remain intact.
  assert.ok(after.claims.length>=profile.claims.length,id);
  for(let i=0;i<profile.claims.length;i++){
   for(const key of ['predicate','value','url','license','licenseUrl','attribution','changes','verification','spoiler'])assert.deepEqual(after.claims[i][key],profile.claims[i][key],id+':'+key);
   assert.ok(after.claims[i].sourceRef in data['sources.json'].records);
  }
 }
 assert.equal(data['character-appearances.json'].filter(e=>e.status==='proposed').length,before['character-appearances'].filter(e=>e.status==='proposed').length);
 for(const record of Object.values(data['antagonist-status.json'].characters)){
  const old=before['antagonist-status'].characters[record.characterId];
  assert.equal(record.isAntagonist,old.status==='candidate'?null:old.isAntagonist);
 }
});

test('cleanup is a no-op on clean data and fails before applying broken references or ambiguous identities',()=>{
 assert.deepEqual(cleanCatalogue(data).data,data);
 assert.equal(cleanCatalogue(data).changes.length,0);
 const orphan=structuredClone(data);orphan['editions.json'][0].workId='missing';assert.throws(()=>validateCatalogue(orphan),/Orphan edition/);
 const collision=structuredClone(data);collision['works.json'].push({...collision['works.json'][0],id:'different-work-same-title'});assert.throws(()=>cleanCatalogue(collision),/identity review/);
 const brokenClaim=structuredClone(data);brokenClaim['character-appearances.json'][0].claimIds=['claim:missing'];assert.throws(()=>validateCatalogue(brokenClaim),/different relationship/);
 const missingSource=structuredClone(data);missingSource['works.json'][0].sources[0].sourceRef='source:missing';assert.throws(()=>validateCatalogue(missingSource),/Orphan source/);
});

test('episode records remain separate and unpublished factual questions remain queued',()=>{
 const episodes=data['adaptations.json'].filter(a=>a.format==='episode');assert.equal(episodes.length,8);
 assert.ok(episodes.every(e=>e.parentRelationshipStatus==='needs-review'&&!e.parentAdaptationId));
 assert.equal(data['adaptations.json'].length,before.adaptations.length);
 const queue=data['review-queue.json'].records;
 assert.equal(new Set(queue.map(r=>r.id)).size,queue.length);
 for(const a of data['character-appearances.json'].filter(a=>a.status==='proposed'))assert.ok(queue.some(r=>r.entityId===a.id&&r.reason==='appearance-unverified'));
 for(const c of data['characters.json'])assert.ok(c.recordStatus==='published'&&c.reviewStatus!=='verified');
});
