import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const root=new URL('../',import.meta.url);
const source=await readFile(new URL('lib/multiverse.ts',root),'utf8');
const compile=text=>ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const moduleUrl='data:text/javascript;base64,'+Buffer.from(compile(source)).toString('base64');
const {connections,atlasSources,worlds,libraryWorkLinks}=await import(moduleUrl);
const trailSource=(await readFile(new URL('lib/tower-trail.ts',root),'utf8')).replace('@/lib/multiverse',moduleUrl);
const {towerTrail}=await import('data:text/javascript;base64,'+Buffer.from(compile(trailSource)).toString('base64'));

test('each atlas claim has a unique stable ID and resolves its evidence references',()=>{
 assert.equal(new Set(connections.map(c=>c.id)).size,connections.length);
 assert.equal(new Set(atlasSources.map(s=>s.id)).size,atlasSources.length);
 for(const c of connections){assert.match(c.id,/^[a-z0-9-]+$/);assert.ok(c.relation);assert.ok(c.claim);for(const id of c.sourceIds)assert.ok(atlasSources.some(s=>s.id===id),`${c.id}: ${id}`);if(c.type!=='theory')assert.ok(c.sourceIds.length,`Evidence missing for ${c.id}`)}
 const theory=connections.find(c=>c.id==='mist-todash-theory');assert.equal(theory.type,'theory');assert.deepEqual(theory.sourceIds,[]);
});
test('the guided trail uses the atlas claims, with character evidence protected as a spoiler',()=>{
 assert.equal(towerTrail.reference,connections.find(c=>c.id==='derry-reference'));
 assert.equal(towerTrail.character,connections.find(c=>c.id==='patrick-danville-return'));
 assert.equal(towerTrail.reference.type,'reference');assert.equal(towerTrail.character.spoiler,true);
});
test('every atlas book link resolves to an existing library work record',async()=>{
 const works=JSON.parse(await readFile(new URL('catalogue-v2/public/site.json',root),'utf8')).works;
 const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 for(const world of worlds)for(const title of world.books)if(libraryWorkLinks[title])assert.ok(works.some(w=>slug(w.title)===libraryWorkLinks[title]),title);
 assert.equal(towerTrail.steps[0].href,'/works/insomnia');assert.equal(towerTrail.steps.at(-1).href,'/multiverse/sources#insomnia-to-the-tower');
});

const recordSource=(await readFile(new URL('lib/record-evidence.ts',root),'utf8')).replace('@/lib/multiverse',moduleUrl);
const {recordEvidence,recordClaimLinks}=await import('data:text/javascript;base64,'+Buffer.from(compile(recordSource)).toString('base64'));
test('record evidence is explicitly scoped and does not spread canon claims through shared settings',()=>{
 assert.deepEqual(recordEvidence('work','it'),[]);
 assert.deepEqual(recordEvidence('place','derry').map(c=>c.id),['derry-reference']);
 assert.deepEqual(recordEvidence('work','insomnia').map(c=>c.id),['patrick-danville-return']);
 assert.equal(recordEvidence('work','the-mist')[0].type,'theory');
 for(const [key,ids] of Object.entries(recordClaimLinks))for(const id of ids)assert.ok(connections.some(c=>c.id===id),`${key}: ${id}`);
});
test('all work-level atlas evidence resolves to an existing work record',async()=>{
 const works=JSON.parse(await readFile(new URL('catalogue-v2/public/site.json',root),'utf8')).works;
 const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 for(const key of Object.keys(recordClaimLinks).filter(k=>k.startsWith('work:')))assert.ok(works.some(w=>slug(w.title)===key.slice(5)),key);
});

const routesSource=(await readFile(new URL('lib/guided-routes.ts',root),'utf8')).replace('@/lib/multiverse',moduleUrl);
const {guidedRoutes,routeCharacter}=await import('data:text/javascript;base64,'+Buffer.from(compile(routesSource)).toString('base64'));
test('guided routes keep character claims sourced and spoiler-marked without leaking identity in public titles',()=>{
 assert.equal(new Set(guidedRoutes.map(r=>r.id)).size,guidedRoutes.length);
 for(const route of guidedRoutes){
  const claim=routeCharacter(route);assert.ok(claim);assert.equal(claim.type,'canon');assert.equal(claim.spoiler,true);
  assert.equal(route.stops.length,4);assert.equal(route.sourceIds.length,4);
  assert.equal(route.stops[2].id,'character');assert.ok(!route.title.includes(route.characterName));
  assert.deepEqual(route.sourceIds[2],claim.sourceIds);
  for(const ids of route.sourceIds)for(const id of ids)assert.ok(atlasSources.some(s=>s.id===id));
 }
});
test('guided route book links resolve to actual collection records',async()=>{
 const works=JSON.parse(await readFile(new URL('catalogue-v2/public/site.json',root),'utf8')).works;
 const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 for(const route of guidedRoutes){for(const href of [...route.characterBooks.map(b=>b.href),...route.stops.flatMap(s=>[s.href,s.other])].filter(h=>h.startsWith('/works/')))assert.ok(works.some(w=>slug(w.title)===href.slice(7)),href);}
});

const explorerSource=(await readFile(new URL('lib/atlas-explorer.ts',root),'utf8')).replace('@/lib/multiverse',moduleUrl);
const {atlasRoutes,atlasHref,readAtlasContext,claimHeading,claimSearchText,claimRecords}=await import('data:text/javascript;base64,'+Buffer.from(compile(explorerSource)).toString('base64'));
test('atlas route context validates claims and survives navigation without losing concealment',()=>{
 const context=readAtlasContext(new URLSearchParams('trail=insomnia-to-the-tower&claim=patrick-danville-return'));
 assert.deepEqual(context,{trail:'insomnia-to-the-tower',claim:'patrick-danville-return',spoilers:false});
 const target=atlasHref('/multiverse/graph#claim-patrick-danville-return',context);
 const parsed=new URL(target,'https://example.test');assert.equal(parsed.hash,'#connection-inspector');assert.ok(!target.includes('patrick-danville'));assert.ok(!atlasHref('/multiverse/sources#evidence-patrick-danville-return',context).includes('patrick-danville')); assert.deepEqual(readAtlasContext(parsed.searchParams),context);
 assert.equal(readAtlasContext(new URLSearchParams('trail=a-priest-to-mid-world&claim=patrick-danville-return')).claim,'');
 assert.deepEqual(readAtlasContext(new URLSearchParams('trail=unknown&claim=unknown&spoilers=true')),{trail:'',claim:'',spoilers:false});
 assert.throws(()=>atlasHref('//example.com',context));assert.throws(()=>atlasHref('javascript:alert(1)',context));
});
test('spoiler protection conceals identities in graph labels and search terms',()=>{
 for(const c of connections.filter(c=>c.spoiler)){
  assert.equal(claimHeading(c,false),'Covered story connection');assert.ok(!claimSearchText(c,false).includes(c.from));
  assert.ok(claimHeading(c,true).includes(c.from));assert.ok(claimSearchText(c,true).includes(c.claim));
 }
});
test('highlighted routes only reference existing claims, worlds and real library records',async()=>{
 const works=JSON.parse(await readFile(new URL('catalogue-v2/public/site.json',root),'utf8')).works;
 const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 for(const route of atlasRoutes){assert.ok(guidedRoutes.some(r=>r.id===route.id));for(const id of route.claims)assert.ok(connections.some(c=>c.id===id));for(const id of route.worlds)assert.ok(worlds.some(w=>w.slug===id));}
 for(const [claim,records] of Object.entries(claimRecords)){assert.ok(connections.some(c=>c.id===claim));for(const record of records.filter(r=>r.href.startsWith('/works/')))assert.ok(works.some(w=>slug(w.title)===record.href.slice(7)),record.href);}
});

const explorerModuleUrl='data:text/javascript;base64,'+Buffer.from(compile(explorerSource)).toString('base64');
const publicationSource=(await readFile(new URL('lib/atlas-publications.ts',root),'utf8')).replace('@/lib/multiverse',moduleUrl).replace('@/lib/atlas-explorer',explorerModuleUrl);
const {atlasPublications,filterPublications}=await import('data:text/javascript;base64,'+Buffer.from(compile(publicationSource)).toString('base64'));
test('publication routes preserve chronological order and identify their actual book records',async()=>{
 const works=JSON.parse(await readFile(new URL('catalogue-v2/public/site.json',root),'utf8')).works;
 const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 for(let i=1;i<atlasPublications.length;i++)assert.ok(atlasPublications[i-1].year<=atlasPublications[i].year);
 for(const publication of atlasPublications){const work=works.find(w=>slug(w.title)===publication.slug);assert.ok(work,publication.title);assert.ok(publication.publicationSource.startsWith('https://stephenking.com/'));assert.equal(work.year,publication.year,publication.title);for(const id of publication.claims)assert.ok(connections.some(c=>c.id===id));}
 assert.deepEqual(filterPublications({trail:'insomnia-to-the-tower',onlyRoute:true}).map(p=>p.year),[1994,2004]);
 assert.deepEqual(filterPublications({trail:'a-priest-to-mid-world',onlyRoute:true}).map(p=>p.year),[1975,2003]);
});
test('timeline certainty filters apply to attached claims and never search concealed character names',()=>{
 assert.ok(!filterPublications({certainty:'canon'}).some(p=>p.title==='The Talisman'));
 assert.deepEqual(filterPublications({trail:'talisman-to-the-tower',onlyRoute:true}).map(p=>p.year),[1984,2001]);
 assert.deepEqual(filterPublications({trail:'talisman-to-the-tower',onlyRoute:true,certainty:'reference'}).map(p=>p.title),['The Talisman','Black House']);
 assert.deepEqual(filterPublications({trail:'insomnia-to-the-tower',onlyRoute:true,certainty:'reference'}).map(p=>p.title),['Insomnia']);
 assert.equal(filterPublications({certainty:'theory'}).length,0);
 assert.equal(filterPublications({query:'Patrick Danville'}).length,0);
 assert.equal(filterPublications({query:'Father Callahan'}).length,0);
 assert.equal(filterPublications({query:'wolves mid-world'})[0].title,'Wolves of the Calla');
 assert.equal(filterPublications({trail:'unknown',onlyRoute:true}).length,atlasPublications.length);
});

test('the Territories route separates a public reference from a concealed cosmological claim',()=>{
 const route=guidedRoutes.find(r=>r.id==='talisman-to-the-tower');
 assert.equal(route.disclosureKind,'cosmology');
 assert.equal(routeCharacter(route).relation,'Cosmological connection');
 assert.deepEqual(recordEvidence('work','the-talisman').map(c=>c.id),['territories-reference']);
 const context=readAtlasContext(new URLSearchParams('trail=talisman-to-the-tower&claim=story-02'));
 assert.equal(context.claim,'black-house-tower');assert.equal(context.spoilers,false);
 assert.ok(!atlasHref('/multiverse/graph#claim-black-house-tower',context).includes('black-house-tower'));
 assert.equal(readAtlasContext(new URLSearchParams('trail=talisman-to-the-tower&claim=callahan-return')).claim,'');
});


test('guided stop survives book and atlas links while invalid progress is discarded',()=>{
 const context=readAtlasContext(new URLSearchParams('trail=talisman-to-the-tower&claim=story-02&step=3'));
 assert.equal(context.step,3);assert.equal(context.spoilers,false);
 for(const path of ['/works/black-house','/multiverse/graph','/library/trails/talisman-to-the-tower#route-stops']){
  const url=new URL(atlasHref(path,context),'https://example.test');
  assert.deepEqual(readAtlasContext(url.searchParams),context);assert.ok(!url.href.includes('black-house-tower'));
 }
 for(const step of ['0','5','-1','2.5','03','NaN','<script>'])assert.equal(readAtlasContext(new URLSearchParams({trail:context.trail,step})).step,undefined);
 assert.equal(readAtlasContext(new URLSearchParams('trail=unknown&step=3')).step,undefined);
 assert.ok(!atlasHref('/multiverse?step=3',{trail:'',claim:'',spoilers:false,step:3}).includes('step='));
});


test('Hearts route scopes the appearance to Low Men, separates the title novella and conceals the name',()=>{
 const route=guidedRoutes.find(r=>r.id==='hearts-to-the-tower');assert.equal(route.characterName,'Ted Brautigan');
 assert.equal(routeCharacter(route).spoiler,true);assert.deepEqual(recordEvidence('work','hearts-in-atlantis'),[]);
 assert.deepEqual(recordEvidence('work','low-men-in-yellow-coats').map(c=>c.id),['ted-brautigan-return']);
 assert.deepEqual(filterPublications({trail:route.id,onlyRoute:true}).map(p=>[p.slug,p.year]),[['hearts-in-atlantis-collection',1999],['the-dark-tower',2004]]);
 const context=readAtlasContext(new URLSearchParams('trail=hearts-to-the-tower&claim=story-09&step=3'));
 assert.equal(context.claim,'ted-brautigan-return');assert.equal(context.spoilers,false);
 assert.ok(!atlasHref('/multiverse/sources#evidence-ted-brautigan-return',context).includes('ted-brautigan'));
 assert.equal(filterPublications({query:'Ted Brautigan'}).length,0);
});
