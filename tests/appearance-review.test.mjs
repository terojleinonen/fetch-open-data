import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import test from 'node:test';

const root=new URL('../',import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,root),'utf8'));
const snapshot='archives/appearance-review-2026-11-14/';
const ledger=await read('docs/appearance-review-2026-11-14.json');
const edges=await read('data/character-appearances.json');
const previous=await read(snapshot+'data/character-appearances.json');
const profiles=await read('data/character-claims.json');
const oldProfiles=await read(snapshot+'data/character-claims.json');
const reviews=new Map(ledger.records.map(record=>[record.appearanceId,record]));

test('the seven missing source links are supported by scoped official evidence, not promoted to primary-text verification',async()=>{
 assert.equal(reviews.size,7);
 assert.deepEqual(new Set(previous.filter(edge=>edge.evidenceCoverage==='missing').map(edge=>edge.id)),new Set(reviews.keys()));
 const sources=(await read('data/sources.json')).records;
 for(const [id,review] of reviews){
  const edge=edges.find(edge=>edge.id===id);
  const claim=profiles.characters[edge.characterId].claims.find(claim=>edge.claimIds.includes(claim.id)&&claim.predicate==='appearsIn');
  assert.ok(claim,review.name);
  assert.equal(claim.workId,edge.workId);
  assert.equal(claim.verification,'secondary-verified');
  assert.equal(claim.reviewScope,'literary-appearance-only');
  assert.equal(claim.url,'https://stephenking.com/works/novel/it.html');
  assert.equal(claim.sourceLocator,review.source.locator);
  assert.equal(claim.retrievedAt,ledger.reviewedAt);
  assert.equal(edge.verification,'secondary-verified');
  assert.equal(edge.primaryVerificationNeeded,true);
  assert.equal(sources[claim.sourceRef].url,claim.url);
  assert.ok(edge.sourceRefs.includes(claim.sourceRef));
  assert.equal(edge.sources[0].sourceLocator,claim.sourceLocator);
  assert.match(claim.sourceNote,/no edition\/page verification/);
 }
});

test('reviewing sources neither changes unrelated links nor overwrites old claims or legacy confidence',()=>{
 assert.deepEqual(edges.map(edge=>edge.id),previous.map(edge=>edge.id));
 for(const old of previous){
  const edge=edges.find(edge=>edge.id===old.id);
  if(!reviews.has(edge.id))assert.deepEqual(edge,old);
  for(const field of ['characterId','workId','appearanceKind','significance','status','confidence','continuity','spoilerLevel'])assert.deepEqual(edge[field],old[field]);
 }
 for(const [id,old] of Object.entries(oldProfiles.characters)){
  const current=profiles.characters[id];
  assert.deepEqual(current.claims.slice(0,old.claims.length),old.claims,id);
  assert.equal(current.primaryVerificationNeeded,old.primaryVerificationNeeded);
 }
});

test('only the seven resolved tasks leave the queue and the pre-review snapshot remains intact',async()=>{
 const before=(await read(snapshot+'data/review-queue.json')).records;
 const after=(await read('data/review-queue.json')).records;
 const removed=before.filter(task=>!after.some(current=>current.id===task.id));
 assert.equal(removed.length,7);
 assert.ok(removed.every(task=>task.reason==='relationship-source-missing'&&reviews.has(task.entityId)));
 assert.deepEqual(after,before.filter(task=>!reviews.has(task.entityId)||task.reason!=='relationship-source-missing'));
 const manifest=await read(snapshot+'manifest.json');
 for(const row of manifest.files)assert.equal(createHash('sha256').update(await readFile(new URL(snapshot+row.path,root))).digest('hex'),row.sha256,row.path);
});
