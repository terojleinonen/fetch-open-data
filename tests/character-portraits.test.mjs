import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const root=new URL('../',import.meta.url);
const compiled=ts.transpileModule(await readFile(new URL('lib/character-portraits.ts',root),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {characterPortraits,portraitForHref,portraitImageSet}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
test('portrait studies preserve real record destinations without inventing missing biographies',async()=>{
 const characters=JSON.parse(await readFile(new URL('data/characters.json',root),'utf8'));
 assert.equal(characterPortraits.length,12);
 for(const p of characterPortraits.filter(p=>p.href))assert.ok(characters.some(c=>c.name===p.name));
 assert.equal(characterPortraits.find(p=>p.slug==='danny-torrance').href,'/characters/danny-torrance');
 assert.equal(characterPortraits.find(p=>p.slug==='roland-deschain').href,'/characters/roland-deschain');
 assert.equal(portraitForHref('/characters/annie-wilkes').name,'Annie Wilkes');
 assert.equal(portraitForHref('/works/misery'),undefined);assert.equal(portraitForHref('javascript:alert(1)'),undefined);
 assert.match(portraitImageSet('annie-wilkes','light','small'),/light-small.avif.*image\/avif.*light-small.webp/);
});
test('every character study has both codecs and sizes with no large masters in delivery',async()=>{
 const audit=JSON.parse(await readFile(new URL('data/character-portrait-audit.json',root),'utf8'));const files=await readdir(new URL('public/art/character-studies/',root));assert.equal(files.length,characterPortraits.length*8);let total=0;
 for(const p of characterPortraits)for(const theme of ['light','dark'])for(const size of ['large','small'])for(const ext of ['avif','webp']){
  const file=`${p.slug}-${theme}-${size}.${ext}`;assert.ok(files.includes(file));const bytes=(await stat(new URL(`public/art/character-studies/${file}`,root))).size;assert.ok(bytes<=(size==='large'?120000:45000),file);assert.equal(audit.files.find(f=>f.file===file).bytes,bytes);total+=bytes;
 }
 assert.equal(audit.outputBytes,total);assert.ok(total<8000000);assert.ok(files.every(f=>/\.(avif|webp)$/.test(f)));
});

test('new portrait subjects have sourced literary profiles and valid work relationships',async()=>{
 const read=async name=>JSON.parse(await readFile(new URL(`data/${name}.json`,root),'utf8'));
 const [characters,works,appearances,claims,antagonists]=await Promise.all(['characters','works','character-appearances','character-claims','antagonist-status'].map(read));
 for(const name of ['Danny Torrance','Roland Deschain']){
  const matches=characters.filter(c=>c.name===name);assert.equal(matches.length,1);const c=matches[0];
  assert.equal(antagonists.characters[c.id].isAntagonist,false);
  const links=appearances.filter(a=>a.characterId===c.id);assert.ok(links.length>=2);
  assert.ok(links.every(a=>works.some(w=>w.id===a.workId)));
  const profile=claims.characters[c.id];assert.ok(profile.claims.some(c=>c.predicate==='description'));
  assert.ok(profile.claims.every(c=>c.url.startsWith('https://stephenking.com/')&&c.verification!=='primary-verified'));
 }
});
