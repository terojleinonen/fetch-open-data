import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const root=new URL('../',import.meta.url);
const readJson=async path=>JSON.parse(await readFile(new URL(path,root),'utf8'));
const rawWorks=await readJson('data/works.json');
const workAliases=await readJson('data/work-id-aliases.json');
const {records}=await readJson('data/book-editorial.json');
const byTitle=title=>Object.values(records).find(record=>record.title===title);

test('every existing book has a separately attributed introduction and publication review',()=>{
 const books=rawWorks.filter(work=>['book','collection'].includes(work.type));
 assert.ok(Object.keys(records).length>=books.length);
 for(const work of books)assert.ok(records[workAliases[work.id]||work.id],work.title);
 for(const work of rawWorks.filter(work=>records[work.id])){
  const record=records[work.id];assert.equal(record.title,work.title);
  assert.ok(record.synopsis.text.split(/\s+/).length>=25,work.title);
  assert.ok(record.synopsis.text.split(/\s+/).length<=65,work.title);
  assert.equal(record.synopsis.authorship,'Original editorial introduction');
  assert.equal(record.synopsis.spoilers,'premise-only');
  assert.equal(record.publication.precision,'year');
  assert.ok(Number.isInteger(record.publication.year));
  for(const section of [record.publication,record.synopsis]){
   assert.ok(section.sources.length);
   for(const source of section.sources){assert.equal(new URL(source.url).protocol,'https:');assert.ok(source.supports);}
  }
 }
 for(const record of Object.values(records).filter(record=>record.publication.medium==='in-collection'))assert.ok(['novella','short fiction'].includes(record.form));
});

test('original publications are distinct from compilations, trade releases and revisions',()=>{
 for(const [title,year] of [['Rage',1977],['Roadwork',1981],['The Eyes of the Dragon',1984],['Cycle of the Werewolf',1983],['The Dark Tower: The Gunslinger',1982],['The Green Mile',1996]])assert.equal(byTitle(title).publication.year,year,title);
 assert.match(byTitle('The Green Mile').publication.scope,/serialization/);
 assert.match(byTitle('The Green Mile').publication.note,/2000/);
 assert.match(byTitle('The Eyes of the Dragon').publication.note,/1987/);
 assert.match(byTitle('The Dark Tower: The Gunslinger').publication.note,/2003/);
 for(const title of ['Elevation',"Gwendy's Button Box"])assert.equal(byTitle(title).form,'novella');
});

test('source disagreements remain provisional with competing public sources',()=>{
 assert.deepEqual(Object.values(records).filter(r=>r.publication.status==='review-needed').map(r=>r.title).sort(),['Dolores Claiborne','The Stand Uncut']);
 for(const title of ['Dolores Claiborne','The Stand Uncut']){
  assert.ok(byTitle(title).publication.sources.length>=2);
  assert.match(byTitle(title).publication.note,/199[023]|1989/);
 }
 assert.match(byTitle('The Stand Uncut').publication.note,/unresolved/);
 assert.match(byTitle('Dolores Claiborne').publication.note,/not been conclusively reconciled/);
});

test('the live data adapter uses the new catalogue without inheriting legacy editorial years',async()=>{
 let source=await readFile(new URL('lib/data.ts',root),'utf8');
 const snapshot=await readJson('catalogue-v2/public/site.json');
 source=source.replace('import snapshot from "@/catalogue-v2/public/site.json";',`const snapshot=${JSON.stringify(snapshot)};`);
 const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
 const {works}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
 assert.equal(works.length,snapshot.works.length);
 assert.ok(works.every(work=>work.id.startsWith('work:')));
 assert.ok(works.every(work=>!records[work.id]));
 assert.ok(works.every(work=>!work.sources.some(s=>s.name==='Free Stephen King API')));
});

test('If It Bleeds novellas use collection publication years and preserve their distinct identities',()=>{
 const collection=rawWorks.find(work=>work.title==='If It Bleeds (Collection)');
 const novellas=["Mr. Harrigan's Phone",'The Life of Chuck','Rat','If It Bleeds'];
 assert.equal(Object.values(records).filter(record=>record.publication.containerWorkId===collection.id).length,4);
 for(const title of novellas){
  const work=rawWorks.find(work=>work.title===title);const record=records[work.id];
  assert.equal(work.type,'novella');assert.equal(record.publication.year,2020);
  assert.equal(record.publication.medium,'in-collection');
  assert.equal(record.publication.containerWorkId,collection.id);
  assert.equal(record.publication.legacyYear,work.legacyYear??work.year);
  assert.equal(record.publication.status,'source-checked');
  assert.ok(record.publication.sources.some(source=>source.url.includes('/novella/')));
  assert.ok(record.publication.sources.some(source=>source.url.includes('/collection/')));
  assert.notEqual(work.id,collection.id);
 }
});

test('Different Seasons novellas retain original 1982 collection publication, not later edition years',async()=>{
 const collection=rawWorks.find(work=>work.title==='Different Seasons');
 const titles=['Rita Hayworth and Shawshank Redemption','Apt Pupil','The Body','The Breathing Method'];
 const membership=await readJson('data/collection-membership.json');
 for(const title of titles){
  const work=rawWorks.find(work=>work.title===title);const record=records[work.id];
  assert.equal(record.publication.year,1982);assert.equal(record.publication.medium,'in-collection');
  assert.equal(record.publication.containerWorkId,collection.id);assert.equal(record.publication.legacyYear,work.legacyYear??work.year);
  assert.equal(record.publication.status,'source-checked');assert.equal(record.reviewedOn,'2026-11-08');
  assert.ok(record.publication.sources.some(source=>source.url.includes('/novella/')));
  assert.ok(record.publication.sources.some(source=>source.url.endsWith('/collection/different-seasons.html')));
  assert.ok(membership[collection.id].items.some(item=>item.workId===work.id));
 }
 assert.equal(byTitle('The Breathing Method').publication.legacyYear,1984);
});

test('Four Past Midnight stories use their first collection publication and retain later legacy years separately',async()=>{
 const collection=rawWorks.find(work=>work.title==='Four Past Midnight');
 const titles=['The Langoliers','Secret Window, Secret Garden','The Library Policeman','The Sun Dog'];
 const membership=await readJson('data/collection-membership.json');
 assert.equal(Object.values(records).filter(record=>record.publication.containerWorkId===collection.id).length,4);
 for(const title of titles){
  const work=rawWorks.find(work=>work.title===title);const record=records[work.id];
  assert.equal(record.publication.year,1990);assert.equal(record.publication.medium,'in-collection');
  assert.equal(record.publication.containerWorkId,collection.id);assert.equal(record.publication.legacyYear,work.legacyYear??work.year);
  assert.equal(record.publication.status,'source-checked');assert.equal(record.reviewedOn,'2026-11-08');
  assert.ok(record.publication.sources.some(source=>source.url.includes('/novella/')));
  assert.ok(record.publication.sources.some(source=>source.url.endsWith('/collection/four-past-midnight.html')));
  assert.ok(membership[collection.id].items.some(item=>item.workId===work.id));
 }
 for(const title of titles.filter(title=>title!=='The Langoliers'))assert.equal(byTitle(title).publication.legacyYear,1991);
});

test('Full Dark, No Stars reviews preserve original four-story contents and 2010 publication',async()=>{
 const collection=rawWorks.find(work=>work.title==='Full Dark, No Stars');
 const titles=['1922','Big Driver','Fair Extension','A Good Marriage'];
 const membership=await readJson('data/collection-membership.json');
 assert.equal(membership[collection.id].items.length,4);
 assert.ok(!membership[collection.id].items.some(item=>item.title==='Under the Weather'));
 for(const title of titles){
  const work=rawWorks.find(work=>work.title===title);const record=records[work.id];
  assert.equal(record.publication.year,2010);assert.equal(record.publication.medium,'in-collection');
  assert.equal(record.publication.containerWorkId,collection.id);assert.equal(record.publication.legacyYear,work.legacyYear??work.year);
  assert.equal(record.publication.status,'source-checked');assert.equal(record.form,'short fiction');
  assert.ok(record.publication.sources.some(source=>source.url.includes('/works/short/')));
  assert.ok(record.publication.sources.some(source=>source.url.endsWith('/collection/full-dark-no-stars.html')));
  assert.match(record.publication.note,/2011 paperback/);
  assert.ok(membership[collection.id].items.some(item=>item.workId===work.id));
 }
 assert.equal(byTitle('Big Driver').publication.legacyYear,2014);
 assert.equal(byTitle('Fair Extension').publication.legacyYear,1989);
});

test('Hearts in Atlantis stories preserve the original Blind Willie journal appearance separately from its revision',async()=>{
 const collection=rawWorks.find(work=>work.title==='Hearts in Atlantis (Collection)');
 const membership=await readJson('data/collection-membership.json');
 const titles=['Hearts in Atlantis','Low Men in Yellow Coats',"Why We're in Vietnam",'Heavenly Shades of Night Are Falling','Blind Willie'];
 for(const title of titles){
  const work=rawWorks.find(work=>work.title===title);const record=records[work.id];
  assert.equal(record.publication.status,'source-checked');assert.equal(record.publication.legacyYear,work.legacyYear??work.year);
  assert.ok(membership[collection.id].items.some(item=>item.workId===work.id));
  if(title!=='Blind Willie'){
   assert.equal(record.publication.year,1999);assert.equal(record.publication.medium,'in-collection');
   assert.equal(record.publication.containerWorkId,collection.id);
  }
 }
 const original=byTitle('Blind Willie').publication;
 assert.equal(original.year,1994);assert.equal(original.medium,'periodical');
 assert.equal(original.containerWorkId,undefined);
 assert.equal(original.collectionVersion.year,1999);assert.equal(original.collectionVersion.containerWorkId,collection.id);
 assert.ok(original.sources.some(source=>source.url.includes('antaeus-no-75-76')));
 assert.match(original.note,/Six Stories/);
 const titleStory=rawWorks.find(work=>work.title==='Hearts in Atlantis');
 assert.notEqual(titleStory.id,collection.id);
 assert.equal(byTitle('Low Men in Yellow Coats').publication.legacyYear,2018);
});

test('remaining index stories keep original publication media and later versions distinct',async()=>{
 const expected=[['A Very Tight Place',2008,'periodical'],['Blockade Billy',2010,'book'],['N.',2008,'in-collection'],['The Mist',1980,'anthology'],['Ur',2009,'ebook']];
 for(const [title,year,medium] of expected){
  const work=rawWorks.find(work=>work.title===title);const record=records[work.id];
  assert.equal(record.publication.year,year);assert.equal(record.publication.medium,medium);
  assert.equal(record.publication.legacyYear,work.legacyYear??work.year);assert.equal(record.publication.status,'source-checked');
 }
 assert.equal(byTitle('Ur').publication.collectionVersion.year,2015);
 assert.match(byTitle('Ur').publication.collectionVersion.note,/revised/i);
 assert.equal(byTitle('The Mist').publication.collectionVersion.year,1985);
 assert.ok(byTitle('The Mist').publication.sources.some(source=>source.url.includes('/anthology/dark-forces')));
 assert.equal(byTitle('A Very Tight Place').publication.collectionVersion.year,2008);
 assert.match(byTitle('A Very Tight Place').publication.scope,/McSweeney/);
 assert.match(byTitle('N.').publication.scope,/prose/);
 const coverage=await readJson('data/catalogue-coverage.json');
 for(const entry of coverage.entries.filter(entry=>entry.status==='represented'))assert.ok(records[entry.workId],entry.title);
 for(const record of Object.values(records).filter(record=>record.publication.collectionVersion)){
  const version=record.publication.collectionVersion;
  assert.equal(records[version.containerWorkId].publication.year,version.year);
  assert.ok(version.year>=record.publication.year);
 }
});
