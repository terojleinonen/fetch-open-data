import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const root=new URL('../',import.meta.url);
const read=async file=>JSON.parse(await readFile(new URL(`data/${file}.json`,root),'utf8'));
const cast=await read('it-cast');
let code=ts.transpileModule(await readFile(new URL('lib/it.ts',root),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
code=code.replace(/import cast from ['"]@\/data\/it-cast.json['"];?/,`const cast=${JSON.stringify(cast)};`);
const lib=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('IT hierarchy resolves to eight real, sourced main profiles without promoting every support entry',async()=>{
 const [characters,claims,apps,works]=await Promise.all(['characters','character-claims','character-appearances','works'].map(read));
 assert.equal(cast.characters.length,16);assert.equal(new Set(cast.characters.map(c=>c.slug)).size,16);
 const main=cast.characters.filter(c=>c.level==='main');assert.equal(main.length,8);assert.equal(cast.characters.filter(c=>c.level==='supporting').length,8);
 const work=works.find(w=>w.title==='It');
 for(const c of main){const person=characters.find(p=>p.name===c.name);assert.ok(person,c.name);assert.equal(c.profileHref,`/characters/${c.slug}`);assert.ok(apps.some(a=>a.characterId===person.id&&a.workId===work.id));if(c.slug!=='it-creature')assert.equal(claims.characters[person.id].primaryVerificationNeeded,true)}
 for(const c of cast.characters){assert.ok(cast.groups.some(g=>g.id===c.group));assert.ok(cast.sources.some(s=>s.id===c.sourceId))}
 assert.match(cast.methodology,/editorial/);assert.match(cast.scope,/1986 novel/);
});
test('IT relationships have valid endpoints and later revelations require opt-in',()=>{
 for(const r of cast.relationships){assert.ok(cast.characters.some(c=>c.slug===r.source));assert.ok(cast.characters.some(c=>c.slug===r.target));assert.ok(cast.sources.some(s=>s.id===r.sourceId))}
 assert.equal(cast.characters.filter(c=>c.group==='children').length,7);
 assert.ok(!lib.itRelationships('ben-hanscom').some(r=>r.spoiler));
 assert.ok(lib.itRelationships('ben-hanscom',true).some(r=>r.target==='beverly-marsh'&&r.spoiler));
 assert.equal(lib.itCharacter('it-creature').group,'staff');
});
