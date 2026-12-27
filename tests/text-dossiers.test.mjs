import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const root=new URL('../',import.meta.url);
const compile=async(file,transform=s=>s)=>{
 let source=transform(await readFile(new URL(file,root),'utf8'));
 for(const [,name,path] of source.matchAll(/import (\w+) from ['"]@\/((?:data|catalogue-v2\/public)\/[^'"]+)['"];?/g)){
  source=source.replace(new RegExp(`import ${name} from ['"]@/${path.replaceAll('.','\\.')}['"];?`),`const ${name}=${await readFile(new URL(path,root),'utf8')};`);
 }
 const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
};
const {characterDossier,characterDescription,placeDossier}=await compile('lib/text-dossiers.ts');
const {places}=await compile('lib/places.ts',s=>s.replace(/import \{ works \} from "@\/lib\/data";/,'const works=[];'));

test('descriptive evidence is v2 scoped, not inherited ages or earlier profile material',()=>{
 assert.equal(characterDescription('danny-torrance'),'');
 assert.equal(characterDescription('roland-deschain'),'');
 assert.equal(characterDescription('ben-mears'),'Wears a sweater.');
 assert.match(characterDossier('ben-mears').facts[0].scope,/First park meeting with Susan/);
 assert.equal(characterDossier('a-record-with-no-physical-evidence').facts.length,0);
});
test('spoiler facts and unverified research leads never enter the public card summary',()=>{
 assert.equal(characterDescription('little-sisters'),'');
 assert.equal(characterDossier('henry-bowers').facts.length,0);
 assert.equal(characterDossier('henry-bowers').lead,undefined);
 assert.equal(characterDescription('dud-rogers'),'');
});
test('every v2 place retains a written orientation and an explicit source without invented coordinates',()=>{
 for(const place of places){
  const dossier=placeDossier(place);
  assert.ok(dossier.orientation.length>10,place.name);
  assert.equal(dossier.facts[0].url,place.source.url,place.name);
  assert.ok(dossier.facts[0].text.includes(place.region),place.name);
  assert.equal(place.mapStatus,'unmapped');
  for(const fact of dossier.facts)assert.ok(fact.url.startsWith('https://'),place.name);
 }
 assert.ok(places.some(p=>p.id==='overlook-hotel'));
 assert.ok(places.some(p=>p.id==='seven-oaks-farm'));
});
