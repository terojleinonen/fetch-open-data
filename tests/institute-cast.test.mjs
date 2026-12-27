import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const root=new URL('../',import.meta.url);
const read=async file=>JSON.parse(await readFile(new URL(`data/${file}.json`,root),'utf8'));
const cast=await read('institute-cast');
let code=ts.transpileModule(await readFile(new URL('lib/institute.ts',root),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
code=code.replace(/import cast from ['"]@\/data\/institute-cast.json['"];?/,`const cast=${JSON.stringify(cast)};`);
const lib=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('Institute hierarchy resolves to five real, sourced main profiles without promoting every support entry',async()=>{
 const [characters,claims,apps,works]=await Promise.all(['characters','character-claims','character-appearances','works'].map(read));
 assert.equal(cast.characters.length,13);assert.equal(new Set(cast.characters.map(c=>c.slug)).size,13);
 const main=cast.characters.filter(c=>c.level==='main');assert.equal(main.length,5);assert.equal(cast.characters.filter(c=>c.level==='supporting').length,8);
 const work=works.find(w=>w.title==='The Institute');
 for(const c of main){const person=characters.find(p=>p.name===c.name);assert.ok(person,c.name);assert.equal(c.profileHref,`/characters/${c.slug}`);assert.ok(apps.some(a=>a.characterId===person.id&&a.workId===work.id));assert.equal(claims.characters[person.id].primaryVerificationNeeded,true)}
 for(const c of cast.characters){assert.ok(cast.groups.some(g=>g.id===c.group));assert.ok(cast.sources.some(s=>s.id===c.sourceId))}
 assert.match(cast.methodology,/editorial/);assert.match(cast.scope,/2019 novel/);
});
test('later-story relationships are opt-in and every graph edge has a valid endpoint and source',()=>{
 for(const r of cast.relationships){assert.ok(cast.characters.some(c=>c.slug===r.source));assert.ok(cast.characters.some(c=>c.slug===r.target));assert.ok(cast.sources.some(s=>s.id===r.sourceId))}
 assert.ok(!lib.instituteRelationships('luke-ellis').some(r=>r.spoiler));
 assert.ok(lib.instituteRelationships('luke-ellis',true).some(r=>r.source==='tim-jamieson'&&r.spoiler));
 assert.ok(!lib.instituteRelationships('maureen-alvorson').some(r=>r.target==='luke-ellis'));
 assert.equal(lib.instituteCharacter('mrs-sigsby').group,'staff');
});
