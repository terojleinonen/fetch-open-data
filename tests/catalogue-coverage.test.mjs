import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
const json=async path=>JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'));
const works=await json('data/works.json');
const coverage=await json('data/catalogue-coverage.json');
const membership=await json('data/collection-membership.json');
const {records:editorial}=await json('data/book-editorial.json');
const slug=value=>value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

test('official index snapshot is accounted for without counting editions as new works',()=>{
 assert.equal(coverage.entries.length,113);
 assert.equal(coverage.entries.filter(entry=>entry.status==='edition-excluded').length,3);
 for(const entry of coverage.entries){
  assert.ok(entry.sourceUrl.startsWith('https://stephenking.com/works/'));
  if(entry.status==='represented')assert.ok(works.some(work=>work.id===entry.workId),entry.title);
  else assert.equal(entry.status,'edition-excluded');
 }
 assert.equal(new Set(coverage.entries.map(entry=>entry.sourceUrl)).size,coverage.entries.length);
});

test('all additions have usable distinct routes and reviewed editorial data',()=>{
 assert.equal(coverage.additions.filter(entry=>entry.type==='book').length,5);
 assert.equal(coverage.additions.filter(entry=>entry.type==='collection').length,14);
 const slugs=works.map(work=>slug(work.title));
 for(const added of coverage.additions){
  const work=works.find(work=>work.id===added.id);assert.ok(work);
  assert.equal(slugs.filter(value=>value===slug(work.title)).length,1,work.title);
  assert.equal(editorial[work.id].publication.year,work.year);
  assert.ok(editorial[work.id].synopsis.text);
 }
});

test('same-named collections preserve separate individual stories',()=>{
 for(const title of ['Hearts in Atlantis','If It Bleeds',"Everything's Eventual"]){
  const story=works.find(work=>work.title===title);
  const collection=works.find(work=>work.title===title+' (Collection)');
  assert.ok(story);assert.equal(collection.type,'collection');assert.notEqual(story.id,collection.id);
  assert.ok(membership[collection.id].items.some(item=>item.workId===story.id));
 }
});

test('collection membership has no phantom links, self-membership or duplicate stories',()=>{
 assert.equal(Object.keys(membership).length,14);
 for(const [id,record] of Object.entries(membership)){
  assert.equal(works.find(work=>work.id===id)?.type,'collection');
  assert.ok(record.items.length>0);
  assert.equal(new Set(record.items.map(item=>item.workId||item.title)).size,record.items.length);
  for(const item of record.items.filter(item=>item.workId)){
   const work=works.find(work=>work.id===item.workId);assert.ok(work,item.title);
   assert.notEqual(work.type,'collection');assert.notEqual(work.id,id);
  }
 }
 const fullDark=works.find(work=>work.title==='Full Dark, No Stars');
 assert.ok(!membership[fullDark.id].items.some(item=>item.title==='Under the Weather'));
 const darker=works.find(work=>work.title==='You Like It Darker');
 assert.equal(membership[darker.id].items.length,12);
 assert.ok(membership[darker.id].items.some(item=>item.title==='Rattlesnakes'&&!item.workId));
});
