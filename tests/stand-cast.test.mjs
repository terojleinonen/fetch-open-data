import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const root=new URL('../',import.meta.url);
const read=async file=>JSON.parse(await readFile(new URL(`data/${file}.json`,root),'utf8'));
const cast=await read('stand-cast');
let code=ts.transpileModule(await readFile(new URL('lib/stand.ts',root),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
code=code.replace(/import cast from ['"]@\/data\/stand-cast.json['"];?/,`const cast=${JSON.stringify(cast)};`);
const lib=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('Stand keeps a broad cast, distinct aliases and real main profiles scoped to the expanded novel',async()=>{
 const [characters,claims,apps,works]=await Promise.all(['characters','character-claims','character-appearances','works'].map(read));
 assert.equal(cast.characters.length,54);assert.equal(new Set(cast.characters.map(c=>c.slug)).size,54);
 assert.equal(cast.characters.filter(c=>c.level==='main').length,13);
 assert.equal(cast.characters.filter(c=>c.level==='supporting').length,19);
 assert.equal(cast.characters.filter(c=>c.level==='wider').length,22);
 const uncut=works.find(w=>w.title==='The Stand Uncut'),original=works.find(w=>w.title==='The Stand');
 for(const c of cast.characters){
  assert.ok(cast.groups.some(g=>g.id===c.group),c.name);assert.ok(cast.sources.some(s=>s.id===c.sourceId));assert.ok(c.summary);assert.ok(c.facts.length);assert.match(c.referenceEdition,/1990/);
  if(c.profileHref){const person=characters.find(p=>p.name===c.name);assert.ok(person,c.name);assert.equal(c.profileHref,`/characters/${c.slug}`);assert.ok(apps.some(a=>a.characterId===person.id&&a.workId===uncut.id));}
  if(c.level==='main')assert.ok(c.profileHref);
  if(c.editionNote)assert.ok(cast.sources.some(s=>s.id===c.editionSourceId));
 }
 for(const name of ['Stu Redman','Frannie Goldsmith','Nick Andros','Larry Underwood','Mother Abagail','Tom Cullen','Glen Bateman','Ralph Brentner','Nadine Cross']){
  const c=characters.find(c=>c.name===name);assert.equal(claims.characters[c.id].primaryVerificationNeeded,true);
 }
 const kid=characters.find(c=>c.name==='The Kid');assert.equal(apps.find(a=>a.characterId===kid.id&&a.workId===original.id).status,'proposed');
 assert.match(lib.standCharacter('the-kid').editionNote,/1990/);assert.match(lib.standCharacter('len-creighton').editionNote,/Carsleigh/);
 assert.equal(cast.characters.filter(c=>c.aliases.includes('Joe')).length,1);assert.equal(cast.characters.filter(c=>c.aliases.includes('Big Steve')).length,1);
 assert.notEqual(lib.standCharacter('peter-goldsmith').slug,lib.standCharacter('peter-goldsmith-redman').slug);
});
test('filters search aliases without indexing concealed late-story facts and tolerate empty combinations',()=>{
 assert.equal(lib.filterStandCharacters().length,32);assert.equal(lib.filterStandCharacters({tier:'main'}).length,13);assert.equal(lib.filterStandCharacters({tier:'wider'}).length,54);
 assert.equal(lib.filterStandCharacters({tier:'wider',query:'Big Steve'})[0].slug,'kojak');
 assert.equal(lib.filterStandCharacters({tier:'wider',query:'Carsleigh'})[0].slug,'len-creighton');
 assert.equal(lib.filterStandCharacters({tier:'wider',query:'Trashcan Man'})[0].slug,'donald-merwin-elbert');
 assert.equal(lib.filterStandCharacters({group:'outbreak',tier:'main'}).length,0);
 assert.equal(lib.filterStandCharacters({query:'there is no such person'}).length,0);
 assert.equal(lib.filterStandCharacters({tier:'wider',query:'nuclear weapon'}).length,0);
});
test('graph endpoints, community roles, sources, later-story protection and layout remain consistent',()=>{
 const ids=new Set(cast.characters.map(c=>c.slug));
 for(const r of cast.relationships){assert.ok(ids.has(r.source)&&ids.has(r.target),r.id);assert.ok(cast.sources.some(s=>s.id===r.sourceId));assert.equal(typeof r.spoiler,'boolean');}
 for(const r of cast.communityRoles){assert.ok(ids.has(r.slug));assert.ok(cast.groups.some(g=>g.id===r.group));assert.ok(cast.sources.some(s=>s.id===r.sourceId));}
 assert.ok(!lib.standRelationships('nadine-cross').some(r=>r.target==='harold-lauder'));
 assert.ok(lib.standRelationships('nadine-cross',true).some(r=>r.target==='harold-lauder'&&r.spoiler));
 for(const tier of ['main','supporting','wider'])for(const group of ['all',...cast.groups.map(g=>g.id)]){
  const shown=lib.filterStandCharacters({group,tier});const layout=lib.standLayout(shown);assert.equal(layout.nodes.length,shown.length);
  assert.ok(Number.isFinite(layout.height));for(const n of layout.nodes){assert.ok(Number.isFinite(n.x)&&Number.isFinite(n.y));assert.ok(n.x>0&&n.x<1200);assert.ok(n.y+55<layout.height)}
  for(const g of layout.groups){const nodes=layout.nodes.filter(n=>n.group===g.id);for(let i=1;i<nodes.length;i++)assert.ok(nodes[i].y-nodes[i-1].y>=160)}
 }
});
