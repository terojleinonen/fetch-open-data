import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {PGlite} from '@electric-sql/pglite';
import {bootstrap,report,loadIntake,loadReviewedPilot,migrate} from '../catalogue-v2/lib/database.mjs';
import {publicDescriptionGroups} from '../catalogue-v2/lib/descriptions.mjs';

const root=new URL('../',import.meta.url);
const activeFiles=(await readdir(new URL('data/',root))).filter(name=>name.endsWith('.json'));
const hashes=async()=>Promise.all(activeFiles.map(async name=>[name,createHash('sha256').update(await readFile(new URL('data/'+name,root))).digest('hex')]));
const activeBefore=await hashes();
const db=new PGlite();
await bootstrap(db);
test.after(async()=>{await db.close();assert.deepEqual(await hashes(),activeBefore);});
const ready=async id=>(await db.query('SELECT ready_for_physical_catalogue AS ready FROM catalogue_v2.character_readiness WHERE id=$1',[id])).rows[0].ready;
const isolate=async fn=>{await db.exec('BEGIN');try{await fn();}finally{await db.exec('ROLLBACK');}};

test('the new catalogue only maps intake observations through explicit reviewed decisions',async()=>{
 const result=await report(db);
 assert.equal(result.legacyMappings,0);
 const counts=Object.fromEntries(result.coverage.map(row=>[row.metric,row.count]));
 assert.equal(counts['character-with-physical-evidence'],88);
 assert.equal(counts['place-with-environment-and-work'],46);
 assert.equal(counts['literary-work-identity'],292);
 assert.equal(counts['pending-intake-observation'],394);
 assert.deepEqual(result.characterKinds,[{character_kind:'animal',count:6},{character_kind:'collective',count:1},{character_kind:'human',count:74},{character_kind:'object',count:1},{character_kind:'supernatural',count:5},{character_kind:'unknown',count:1}]);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.intake_observation WHERE observed_type='Unpublished' AND decision='needs-research'")).rows[0].count,2);
 const before=await report(db);await bootstrap(db);assert.deepEqual(await report(db),before);
});

test('age, occupation, unreviewed traits and community imports do not satisfy the physical-description target',()=>isolate(async()=>{
 await db.exec(`
 INSERT INTO catalogue_v2.entity VALUES ('character:example','character','Example','example');
 INSERT INTO catalogue_v2.character(id,character_kind) VALUES ('character:example','human');
 INSERT INTO catalogue_v2.assertion(id,subject_id,predicate,object_id,context_work_id,verification) VALUES ('example:appearance','character:example','appearance','work:misery','work:misery','reference-reviewed');
 INSERT INTO catalogue_v2.evidence VALUES ('example:appearance','source:misery','Test fixture','supports','2026-11-14','Test fixture only',NULL);
 INSERT INTO catalogue_v2.assertion(id,subject_id,predicate,value_text,context_work_id,verification) VALUES ('example:age','character:example','age','40','work:misery','reference-reviewed');
 INSERT INTO catalogue_v2.evidence VALUES ('example:age','source:misery','Test fixture','supports','2026-11-14','Test fixture only',NULL);
 `);
 assert.equal(await ready('character:example'),false);
 await assert.rejects(()=>db.query("INSERT INTO catalogue_v2.physical_feature(assertion_id,category) VALUES ('example:age','age')"));
 // PostgreSQL errors abort a transaction: use savepoints for expected failures below.
}));

test('a reviewed physical claim needs its own supporting source and the matching literary appearance',()=>isolate(async()=>{
 await db.exec(`
 INSERT INTO catalogue_v2.entity VALUES ('character:example','character','Example','example');
 INSERT INTO catalogue_v2.character(id,character_kind) VALUES ('character:example','human');
 INSERT INTO catalogue_v2.assertion(id,subject_id,predicate,object_id,context_work_id,verification) VALUES ('example:appearance','character:example','appearance','work:misery','work:misery','reference-reviewed');
 INSERT INTO catalogue_v2.evidence VALUES ('example:appearance','source:misery','Fixture appearance','supports','2026-11-14','Test only',NULL);
 INSERT INTO catalogue_v2.assertion(id,subject_id,predicate,value_text,context_work_id,story_stage,verification) VALUES ('example:feature','character:example','physical-feature','Fixture hair colour','work:cujo','Childhood','reference-reviewed');
 INSERT INTO catalogue_v2.physical_feature VALUES ('example:feature','physical-feature','hair');
 `);
 assert.equal(await ready('character:example'),false);
 await db.exec("INSERT INTO catalogue_v2.evidence VALUES ('example:feature','source:cujo','Fixture detail','supports','2026-11-14','Test only',NULL)");
 assert.equal(await ready('character:example'),false); // Different work.
 await db.exec("UPDATE catalogue_v2.assertion SET context_work_id='work:misery', verification='pending' WHERE id='example:feature'");
 assert.equal(await ready('character:example'),false);
 await db.exec("UPDATE catalogue_v2.assertion SET verification='reference-reviewed' WHERE id='example:feature'");
 assert.equal(await ready('character:example'),true);
 await db.exec("UPDATE catalogue_v2.evidence SET stance='lead' WHERE assertion_id='example:feature'");
 assert.equal(await ready('character:example'),false);
 await db.exec("INSERT INTO catalogue_v2.source_document(id,url,title,source_kind,retrieved_on) VALUES ('community','https://example.test/community','Test only','community','2026-11-14'); INSERT INTO catalogue_v2.evidence VALUES ('example:feature','community','Fixture','supports','2026-11-14','Test only',NULL)");
 assert.equal(await ready('character:example'),false);
}));

test('new editions never add literary works, source identifiers cannot identify two works, and episodes require a series',()=>isolate(async()=>{
 await db.exec(`
 INSERT INTO catalogue_v2.work_version VALUES ('version:misery','work:misery','Original','original');
 INSERT INTO catalogue_v2.edition(id,version_id,publisher,binding) VALUES ('edition:one','version:misery','Fixture publisher','hardcover'),('edition:two','version:misery','Fixture publisher','paperback');
 `);
 assert.equal((await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.work')).rows[0].count,292);
 const reject=async sql=>{await db.exec('SAVEPOINT expected_failure');try{await assert.rejects(()=>db.exec(sql));}finally{await db.exec('ROLLBACK TO SAVEPOINT expected_failure');}};
 await reject("INSERT INTO catalogue_v2.work_identifier VALUES ('stephenking-work-url','https://stephenking.com/works/novel/misery.html','work:cujo')");
 await reject("INSERT INTO catalogue_v2.assertion(id,subject_id,predicate,value_text,context_work_id,story_stage) VALUES ('bad:work','character:cujo','physical-feature','Fixture','work:missing','Opening')");
 await db.exec("INSERT INTO catalogue_v2.entity VALUES ('production:film','production','Fixture film','fixture-film'),('production:series','production','Fixture series','fixture-series'),('episode:one','episode','Fixture episode','fixture-episode'); INSERT INTO catalogue_v2.production(id,format) VALUES ('production:film','film'),('production:series','series')");
 await reject("INSERT INTO catalogue_v2.episode(id,production_id,production_format) VALUES ('episode:one','production:film','series')");
 await db.exec("INSERT INTO catalogue_v2.season(id,production_id,production_format,season_number) VALUES ('season:one','production:series','series',1); INSERT INTO catalogue_v2.episode(id,production_id,production_format,season_id,episode_number) VALUES ('episode:one','production:series','series','season:one',1)");
 assert.equal((await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.episode')).rows[0].count,1);
}));

test('primary verification cannot borrow a different work’s edition or skip edition verification',()=>isolate(async()=>{
 await db.exec("UPDATE catalogue_v2.assertion SET verification='primary-verified' WHERE id='assertion:physical:annie-wilkes'");
 assert.equal(await ready('character:annie-wilkes'),false);
 await db.exec(`
 INSERT INTO catalogue_v2.work_version VALUES ('version:cujo','work:cujo','Original','original'),('version:misery','work:misery','Original','original');
 INSERT INTO catalogue_v2.edition(id,version_id) VALUES ('edition:wrong','version:cujo'),('edition:right','version:misery');
 INSERT INTO catalogue_v2.source_document(id,url,title,source_kind,retrieved_on) VALUES ('source:primary','https://example.test/edition','Test only','primary-text','2026-11-14');
 INSERT INTO catalogue_v2.evidence VALUES ('assertion:physical:annie-wilkes','source:primary','Chapter 1, fixture locator','supports','2026-11-14','Test only','edition:wrong');
 `);
 assert.equal(await ready('character:annie-wilkes'),false);
 await db.exec("UPDATE catalogue_v2.evidence SET edition_id='edition:right' WHERE source_id='source:primary'");
 assert.equal(await ready('character:annie-wilkes'),true);
}));

test('repeated imports preserve editorial intake decisions and reject silent fact overwrites',()=>isolate(async()=>{
 const id=(await db.query("SELECT id FROM catalogue_v2.intake_observation WHERE decision='pending' LIMIT 1")).rows[0].id;
 await db.query("UPDATE catalogue_v2.intake_observation SET decision='needs-research',decision_note='Fixture editorial decision' WHERE id=$1",[id]);
 await loadIntake(db);
 assert.equal((await db.query('SELECT decision FROM catalogue_v2.intake_observation WHERE id=$1',[id])).rows[0].decision,'needs-research');
 await db.exec("UPDATE catalogue_v2.entity SET label='A conflicting reviewed name' WHERE id='character:annie-wilkes'");
 await assert.rejects(()=>loadReviewedPilot(db),/differs/);
}));

test('bibliographic variants preserve two revisions, two illustrated editions and six Green Mile parts without duplicate novels',async()=>{
 assert.deepEqual((await db.query('SELECT relation,count(*)::integer AS count FROM catalogue_v2.intake_resolution GROUP BY relation ORDER BY relation')).rows,[{relation:'edition',count:2},{relation:'serial-part',count:6},{relation:'text-version',count:2},{relation:'work-identity',count:293}]);
 const parts=(await db.query('SELECT e.label,p.ordinal FROM catalogue_v2.publication_part p JOIN catalogue_v2.work_version v ON v.id=p.version_id JOIN catalogue_v2.entity e ON e.id=v.work_id ORDER BY p.ordinal')).rows;
 assert.equal(parts.length,6);assert.ok(parts.every(row=>row.label==='The Green Mile'));assert.deepEqual(parts.map(row=>row.ordinal),[1,2,3,4,5,6]);
 for(const name of ['The Stand','The Dark Tower: The Gunslinger']){
  assert.equal((await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.entity WHERE kind=$1 AND label=$2',['work',name])).rows[0].count,1);
  assert.equal((await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.work_version v JOIN catalogue_v2.entity e ON e.id=v.work_id WHERE e.label=$1',[name])).rows[0].count,2);
 }
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.intake_resolution r LEFT JOIN catalogue_v2.accepted_assertion a ON a.id=r.assertion_id WHERE a.id IS NULL")).rows[0].count,0);
 const sameNamed=(await db.query("SELECT e.label,w.form FROM catalogue_v2.entity e JOIN catalogue_v2.work w ON w.id=e.id WHERE e.label IN ('Hearts in Atlantis','If It Bleeds') ORDER BY e.label,w.form")).rows;
 assert.deepEqual(sameNamed.map(row=>row.form),['collection','novella','collection','novella']);
});

test('source-specific author roles and unpublished manuscripts are preserved without adopting index years',async()=>{
 const roles=(await db.query("SELECT p.name,wc.role,wc.credit_name,e.label FROM catalogue_v2.work_contributor wc JOIN catalogue_v2.contributor p ON p.id=wc.contributor_id JOIN catalogue_v2.entity e ON e.id=wc.work_id")).rows;
 assert.ok(roles.some(row=>row.name==='f-stop Fitzgerald'&&row.role==='photographer'&&row.label==='Nightmares in the Sky'));
 assert.ok(roles.some(row=>row.name==='Richard Chizmar'&&row.role==='coauthor'&&row.label==="Gwendy's Button Box"));
 assert.ok(roles.some(row=>row.name==='Stephen King'&&row.credit_name==='Richard Bachman'&&row.label==='Rage'));
 assert.ok(roles.some(row=>row.name==='Stephen King'&&row.role==='contributor'&&row.label.startsWith('Mid-Life Confidential')));
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.work WHERE publication_state='unpublished'")).rows[0].count,2);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.assertion WHERE predicate='publication' AND value_text ~ '^[0-9]{4}$'")).rows[0].count,4); // Only the original pilot date reviews.
 assert.equal((await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.collection_member')).rows[0].count,164);
 assert.equal((await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.collection_member WHERE ordinal IS NOT NULL')).rows[0].count,0); // Alphabetical web tables are not reading order.
});

test('an applied migration cannot silently change its checksum',()=>isolate(async()=>{
 await db.exec("UPDATE catalogue_v2.schema_migration SET sha256='wrong' WHERE id='001_catalogue'");
 await assert.rejects(()=>migrate(db),/Applied migration .* changed/);
}));

test('N punctuation and the three Glass Floor observations never create duplicate written works',async()=>{
 const ids=async urls=>(await db.query('SELECT DISTINCT work_id FROM catalogue_v2.work_identifier WHERE value = ANY($1::text[])',[urls])).rows.map(row=>row.work_id);
 assert.equal((await ids(['https://stephenking.com/works/novella/n.html','https://stephenking.com/works/short/n.html'])).length,1);
 assert.equal((await ids(['https://stephenking.com/works/short/glass-floor.html','https://stephenking.com/works/uncollected/glass-floor.html'])).length,1);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.intake_resolution r JOIN catalogue_v2.intake_observation i ON i.id=r.observation_id WHERE i.observed_title='The Glass Floor'")).rows[0].count,3);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.entity WHERE kind='work' AND label='The Glass Floor'")).rows[0].count,1);
 assert.deepEqual((await db.query("SELECT w.form FROM catalogue_v2.work w JOIN catalogue_v2.entity e ON e.id=w.id WHERE e.label= $1 ORDER BY w.form",["Everything's Eventual"])).rows.map(row=>row.form),['collection','short-story']);
});

test('every previously unresolved collection content link now resolves to a sourced, scoped written text',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/bibliography-01.json',root),'utf8'));
 const links=batch.openQuestions.find(question=>question.reason==='Remaining collection content identities').records;
 assert.equal(links.length,124);
 for(const link of links){
  const rows=(await db.query('SELECT m.scope_note,a.id FROM catalogue_v2.work_identifier w JOIN catalogue_v2.collection_member m ON m.member_id=w.work_id JOIN catalogue_v2.accepted_assertion a ON a.id=m.assertion_id WHERE w.value=$1 AND m.collection_id=$2',[link.url,link.collectionId])).rows;
  assert.equal(rows.length,1,link.title);
  assert.ok(rows[0].scope_note.length>30);
 }
 assert.equal((await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.collection_member m LEFT JOIN catalogue_v2.accepted_assertion a ON a.id=m.assertion_id WHERE a.id IS NULL')).rows[0].count,0);
 const introductions=(await db.query("SELECT m.scope_note,m.container_version_id FROM catalogue_v2.collection_member m JOIN catalogue_v2.entity e ON e.id=m.member_id WHERE e.label IN ('Why I Was Bachman','The Importance of Being Bachman')")).rows;
 assert.equal(introductions.length,2);
 assert.ok(introductions.every(row=>row.container_version_id===null));
});

test('Creepshow ambiguities stay unresolved and unknown publication states never become unpublished by default',async()=>{
 const held=['Father\'s Day','The Lonesome Death of Jordy Verrill','Something to Tide You Over',"They're Creeping Up on You"];
 const rows=(await db.query('SELECT decision,mapped_entity_id FROM catalogue_v2.intake_observation WHERE observed_title=ANY($1::text[])',[held])).rows;
 assert.equal(rows.length,4);assert.ok(rows.every(row=>row.decision==='needs-research'&&row.mapped_entity_id===null));
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.research_task WHERE reason='publication-state' AND status='pending'")).rows[0].count,18);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.research_task WHERE reason='publication-context' AND status='pending'")).rows[0].count,15);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.work WHERE publication_state='unverified'")).rows[0].count,18);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.work WHERE publication_state='unpublished'")).rows[0].count,2);
 assert.equal((await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.production')).rows[0].count,84);
});

test('short-work collaborator credits, dramatic forms and publication evidence retain their own scope',async()=>{
 const joe=(await db.query("SELECT e.label FROM catalogue_v2.work_contributor wc JOIN catalogue_v2.contributor c ON c.id=wc.contributor_id JOIN catalogue_v2.entity e ON e.id=wc.work_id WHERE c.name='Joe Hill' AND wc.role='coauthor' ORDER BY e.label")).rows.map(row=>row.label);
 assert.deepEqual(joe,['In the Tall Grass','Throttle']);
 assert.equal((await db.query("SELECT form FROM catalogue_v2.work w JOIN catalogue_v2.entity e ON e.id=w.id WHERE e.label='Thin Scenery'")).rows[0].form,'play');
 assert.equal((await db.query("SELECT form FROM catalogue_v2.work w JOIN catalogue_v2.entity e ON e.id=w.id WHERE e.label='Sorry, Right Number'")).rows[0].form,'teleplay');
 assert.equal((await db.query("SELECT publication_state FROM catalogue_v2.work w JOIN catalogue_v2.entity e ON e.id=w.id WHERE e.label='The Glass Floor'")).rows[0].publication_state,'published');
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.assertion WHERE predicate='publication' AND value_text ~ '^[0-9]{4}$'")).rows[0].count,4);
});

test('community-only character and environment leads cannot become ready through a verification label alone',()=>isolate(async()=>{
 for(const id of ['character:nick-andros','character:dud-rogers'])assert.equal(await ready(id),false);
 const placeReady=async()=>(await db.query("SELECT ready_for_place_catalogue AS ready FROM catalogue_v2.place_readiness WHERE id='place:the-barrens'")).rows[0].ready;
 assert.equal(await placeReady(),false);
 await db.exec("UPDATE catalogue_v2.assertion SET verification='reference-reviewed' WHERE id IN ('assertion:pp:physical:nick-andros:1','assertion:pp:physical:dud-rogers:1','assertion:pp:environment:the-barrens'); UPDATE catalogue_v2.evidence SET stance='supports' WHERE assertion_id IN ('assertion:pp:physical:nick-andros:1','assertion:pp:physical:dud-rogers:1','assertion:pp:environment:the-barrens')");
 assert.equal(await ready('character:nick-andros'),false);
 assert.equal(await ready('character:dud-rogers'),false);
 assert.equal(await placeReady(),false);
 const nick=(await db.query("SELECT context_version_id,spoiler FROM catalogue_v2.assertion WHERE id='assertion:pp:physical:nick-andros:1'")).rows[0];
 assert.equal(nick.context_version_id,'version:novel:stand:revised');assert.equal(nick.spoiler,true);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.accepted_assertion WHERE subject_id='character:nick-andros' AND predicate='physical-feature'")).rows[0].count,0);
}));

test('the two Ben Hanscom body descriptions remain separate stages and the public selection excludes the later change',async()=>{
 const all=(await db.query("SELECT story_stage,value_text,spoiler FROM catalogue_v2.accepted_assertion WHERE subject_id='character:ben-hanscom' AND predicate='physical-feature' ORDER BY spoiler")).rows;
 assert.equal(all.length,2);assert.notEqual(all[0].story_stage,all[1].story_stage);
 assert.equal(all[0].value_text,'Heavy-set as a child.');assert.equal(all[0].spoiler,false);
 assert.equal(all[1].value_text,'Lean in adulthood.');assert.equal(all[1].spoiler,true);
 const publicTraits=(await db.query("SELECT value_text FROM catalogue_v2.accepted_assertion WHERE subject_id='character:ben-hanscom' AND predicate='physical-feature' AND NOT spoiler")).rows;
 assert.deepEqual(publicTraits,[{value_text:'Heavy-set as a child.'}]);
});

test('description depth never combines distinct stages into an apparently fuller portrait',()=>isolate(async()=>{
 const before=(await report(db)).descriptionDepth;
 await db.exec(`
 INSERT INTO catalogue_v2.assertion(id,subject_id,predicate,value_text,context_work_id,story_stage,verification)
 VALUES ('fixture:ben-hair','character:ben-hanscom','physical-feature','Fixture only','work:novel:it','A distinct fixture stage','reference-reviewed');
 INSERT INTO catalogue_v2.physical_feature(assertion_id,category) VALUES ('fixture:ben-hair','hair');
 INSERT INTO catalogue_v2.evidence(assertion_id,source_id,locator,stance,checked_on,scope_note)
 SELECT 'fixture:ben-hair',source_id,'Test fixture, not a real claim','supports','2026-11-14','Test only'
 FROM catalogue_v2.evidence WHERE assertion_id='assertion:pp:physical:ben-hanscom:1' LIMIT 1;
 `);
 assert.deepEqual((await report(db)).descriptionDepth,before);
 await db.exec("UPDATE catalogue_v2.assertion SET story_stage=(SELECT story_stage FROM catalogue_v2.assertion WHERE id='assertion:pp:physical:ben-hanscom:1') WHERE id='fixture:ben-hair'");
 const after=(await report(db)).descriptionDepth;
 assert.equal(after.multiple_categories_in_one_stage,before.multiple_categories_in_one_stage+1);
 assert.equal(after.single_category,before.single_category-1);
}));

test('the Marsten description stays attached to its translated publisher excerpt and never creates a duplicate novel',async()=>{
 const rows=(await db.query(`SELECT a.context_work_id,a.context_version_id,a.verification,e.edition_id,v.version_kind,ed.isbn,s.source_kind
 FROM catalogue_v2.accepted_assertion a JOIN catalogue_v2.evidence e ON e.assertion_id=a.id
 JOIN catalogue_v2.source_document s ON s.id=e.source_id
 JOIN catalogue_v2.edition ed ON ed.id=e.edition_id
 JOIN catalogue_v2.work_version v ON v.id=ed.version_id
 WHERE a.subject_id='place:marsten-house' AND a.predicate='environment-description'`)).rows;
 assert.equal(rows.length,1);
 assert.deepEqual(rows[0],{context_work_id:'work:novel:salems-lot',context_version_id:'version:novel:salems-lot:de-heyne-2020',verification:'reference-reviewed',edition_id:'edition:salems-lot:heyne-9783453441088',version_kind:'translation',isbn:'9783453441088',source_kind:'publisher'});
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.entity WHERE kind='work' AND label=$1",["'Salem's Lot"])).rows[0].count,1);
 const result=await report(db);
 assert.deepEqual(result.placeKinds,[{place_kind:'fictional',count:45},{place_kind:'real',count:1}]);
 assert.equal(result.placesAwaitingEnvironmentEvidence,1);
 assert.equal(result.descriptionDepth.awaiting_physical_evidence,1063);
});

test('the second description batch supports literary appearances and retains the novella as the character context',async()=>{
 const rows=(await db.query(`SELECT f.subject_id,f.context_work_id,f.story_stage,a.id AS appearance_id
 FROM catalogue_v2.accepted_assertion f
 LEFT JOIN catalogue_v2.accepted_assertion a ON a.subject_id=f.subject_id
   AND a.predicate='appearance' AND a.context_work_id=f.context_work_id
   AND a.context_version_id IS NOT DISTINCT FROM f.context_version_id
 WHERE f.id LIKE 'assertion:pp02:physical:%'`)).rows;
 assert.equal(rows.length,61);
 assert.ok(rows.every(row=>row.appearance_id&&row.story_stage));
 for(const id of ['character:todd-bowden','character:kurt-dussander']){
  assert.ok(rows.filter(row=>row.subject_id===id).every(row=>row.context_work_id==='work:novella:apt-pupil'));
 }
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.accepted_assertion WHERE predicate='physical-feature' AND id LIKE 'assertion:pp02:%' AND verification='primary-verified'")).rows[0].count,0);
});

test('new place evidence enriches existing identities while keeping the translated Marsten claim intact',async()=>{
 const claims=(await db.query("SELECT context_version_id,value_text FROM catalogue_v2.accepted_assertion WHERE subject_id='place:marsten-house' AND predicate='environment-description' ORDER BY context_version_id NULLS FIRST")).rows;
 assert.equal(claims.length,2);
 assert.equal(claims[0].context_version_id,null);
 assert.equal(claims[1].context_version_id,'version:novel:salems-lot:de-heyne-2020');
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.place WHERE id='place:marsten-house'")).rows[0].count,1);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.entity WHERE kind='place' AND label='Peaceable Lake'")).rows[0].count,0);
 const aliases=(await db.query("SELECT name,entity_id,context_work_id FROM catalogue_v2.name_variant WHERE name IN ('Orphan Annie','Arthur Denker') ORDER BY name")).rows;
 assert.deepEqual(aliases,[{name:'Arthur Denker',entity_id:'character:kurt-dussander',context_work_id:'work:novella:apt-pupil'},{name:'Orphan Annie',entity_id:'character:annie-ledoux',context_work_id:'work:novel:institute'}]);
 assert.equal(await ready('character:annie-wilkes'),true);
});

test('public descriptions never combine stages, works or revisions, and fail closed on hidden or unsupported context',()=>{
 const base={subject_id:'fixture:person',predicate:'physical-feature',accepted:true,context_supported:true,context_public:true,spoiler:false,context_work_id:'work:one',context_version_id:null,story_stage:'Childhood',work_label:'One',value_text:'Childhood feature'};
 const groups=publicDescriptionGroups([
  base,{...base,value_text:'Another childhood feature'},
  {...base,story_stage:'Adulthood',value_text:'Adult feature'},
  {...base,context_version_id:'version:revision',value_text:'Revised feature'},
  {...base,context_work_id:'work:two',work_label:'Two',value_text:'Other book feature'},
  {...base,spoiler:true,value_text:'SECRET PHYSICAL DETAIL'},
  {...base,context_public:false,story_stage:'SECRET APPEARANCE',value_text:'Should not reveal the protected appearance'},
  {...base,context_supported:false,value_text:'Wrong appearance context'},
  {...base,accepted:false,value_text:'Unaccepted lead'},
 ],'physical-feature');
 assert.equal(groups.length,4);
 assert.deepEqual(groups[0].descriptions,['Childhood feature','Another childhood feature']);
 assert.ok(!JSON.stringify(groups).includes('SECRET'));
 assert.ok(!JSON.stringify(groups).includes('Wrong appearance context'));
 assert.ok(!JSON.stringify(groups).includes('Unaccepted lead'));
 assert.equal(publicDescriptionGroups([{...base,predicate:'environment-description'}],'physical-feature').length,0);
});

test('a recurring character’s additional novel appearances do not borrow the first novel’s physique',async()=>{
 const appearances=(await db.query("SELECT DISTINCT context_work_id FROM catalogue_v2.accepted_assertion WHERE subject_id='character:bill-hodges' AND predicate='appearance' ORDER BY context_work_id")).rows;
 assert.deepEqual(appearances.map(a=>a.context_work_id),['work:novel:end-of-watch','work:novel:finders-keepers','work:novel:mr-mercedes']);
 const features=(await db.query("SELECT DISTINCT context_work_id FROM catalogue_v2.accepted_assertion WHERE subject_id='character:bill-hodges' AND predicate='physical-feature'")).rows;
 assert.deepEqual(features,[{context_work_id:'work:novel:mr-mercedes'}]);
 assert.equal((await db.query("SELECT count(*)::integer AS count FROM catalogue_v2.character WHERE id='character:bill-hodges'")).rows[0].count,1);
 assert.equal((await report(db)).literaryAppearances,1233);
});


test('the Institute cast includes its leads without inventing physical descriptions',async()=>{
 const roles=(await db.query("SELECT role,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:institute' GROUP BY role ORDER BY role")).rows;
 assert.deepEqual(roles,[{role:'primary',count:2},{role:'supporting',count:12}]);
 assert.equal(await ready('character:luke-ellis'),false);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.accepted_assertion WHERE subject_id='character:luke-ellis' AND predicate='appearance'")).rows[0].count,1);
});


test('Carrie cast completeness is independent of physical evidence and role ownership is enforced',()=>isolate(async()=>{
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:carrie'")).rows[0].count,8);
 assert.equal(await ready('character:sue-snell'),false);
 assert.equal(await ready('character:freddy-holt'),true);
 await assert.rejects(()=>db.exec("INSERT INTO catalogue_v2.character_role(appearance_assertion_id,character_id,work_id,role,editorial_note,reviewed_on) VALUES ('assertion:pp02:appearance:bill-hodges:finders-keepers','character:sue-snell','work:novel:finders-keepers','primary','Fixture invalid character ownership','2026-11-14')"));
}));


test('embedded Misery fiction is distinguished from the outer cast and does not invent physical evidence',async()=>{
 const rows=(await db.query("SELECT narrative_layer,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:misery' GROUP BY narrative_layer ORDER BY narrative_layer")).rows;
 assert.deepEqual(rows,[{narrative_layer:'embedded-story',count:1},{narrative_layer:'outer-story',count:8}]);
 assert.equal(await ready('character:misery-chastain'),false);
 assert.equal((await db.query("SELECT spoiler FROM catalogue_v2.assertion WHERE id='assertion:cast08:duane-kushner'")).rows[0].spoiler,true);
});


test('Christine keeps the car as an object character while its human cast remains independent of physical evidence',async()=>{
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:christine'")).rows[0].count,9);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:christine'")).rows[0].character_kind,'object');
 assert.equal(await ready('character:dennis-guilder'),false);
 assert.equal(await ready('character:christine'),true);
});


test('Pet Sematary separates the cat from its human cast and holds the contradictory Dandridge names',async()=>{
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:pet-sematary'")).rows[0].count,9);
 assert.equal(await ready('character:louis-creed'),false);
 assert.equal(await ready('character:church'),true);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:church'")).rows[0].character_kind,'animal');
 assert.equal((await db.query("SELECT status FROM catalogue_v2.research_task WHERE id='research:pet-sematary:dandridge-name'")).rows[0].status,'pending');
});


test('The Shining keeps embedded play characters and unresolved name identity out of the outer cast',async()=>{
 const rows=(await db.query("SELECT narrative_layer,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:the-shining' GROUP BY narrative_layer ORDER BY narrative_layer")).rows;
 assert.deepEqual(rows,[{narrative_layer:'embedded-story',count:1},{narrative_layer:'outer-story',count:10}]);
 assert.equal(await ready('character:jack-torrance'),false);
 assert.equal(await ready('character:gary-benson'),false);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.entity WHERE id='character:tony'")).rows[0].count,0);
 assert.equal((await db.query("SELECT status FROM catalogue_v2.research_task WHERE id='research:shining:tony-identity'")).rows[0].status,'pending');
});


test('Salems Lot preserves limited clothing evidence, pending community traits and embedded fiction',async()=>{
 const rows=(await db.query("SELECT narrative_layer,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:salems-lot' GROUP BY narrative_layer ORDER BY narrative_layer")).rows;
 assert.deepEqual(rows,[{narrative_layer:'embedded-story',count:1},{narrative_layer:'outer-story',count:14}]);
 assert.equal(await ready('character:ben-mears'),true);
 assert.equal(await ready('character:mabel-werts'),true);
 assert.equal(await ready('character:dud-rogers'),false);
 assert.equal(await ready('character:kurt-barlow'),false);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.accepted_assertion WHERE subject_id='character:ben-mears' AND predicate='physical-feature'")).rows[0].count,1);
 assert.equal((await db.query("SELECT category FROM catalogue_v2.physical_feature WHERE assertion_id='assertion:cast12:physical:ben-mears'")).rows[0].category,'clothing');
});


test('Cujo separates its in-story performer from the advertising persona without transferring physical traits',async()=>{
 const rows=(await db.query("SELECT narrative_layer,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:cujo' GROUP BY narrative_layer ORDER BY narrative_layer")).rows;
 assert.deepEqual(rows,[{narrative_layer:'embedded-story',count:1},{narrative_layer:'outer-story',count:13}]);
 assert.equal(await ready('character:roger-breakstone'),true);
 assert.equal(await ready('character:ray-crowell'),true);
 assert.equal(await ready('character:yancey-harrington'),false);
 assert.equal(await ready('character:sharp-cereal-professor'),false);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:cujo'")).rows[0].character_kind,'animal');
 assert.equal((await db.query("SELECT value_text FROM catalogue_v2.accepted_assertion WHERE id='assertion:cast13:physical:ray-crowell'")).rows[0].value_text,'Has one eye.');
});


test('Green Mile cast keeps the mouse alias, framing narrative and serial parts distinct',async()=>{
 const roles=(await db.query("SELECT role,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:green-mile-the-complete-serial-novel' GROUP BY role ORDER BY role")).rows;
 assert.deepEqual(roles,[{role:'primary',count:2},{role:'supporting',count:13}]);
 assert.equal(await ready('character:sam-hollis'),true);
 assert.equal(await ready('character:mr-jingles'),true);
 assert.equal(await ready('character:paul-edgecombe'),false);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.entity WHERE id='character:steamboat-willie'")).rows[0].count,0);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.publication_part WHERE version_id IN (SELECT id FROM catalogue_v2.work_version WHERE work_id='work:novel:green-mile-the-complete-serial-novel')")).rows[0].count,6);
});


test('Firestarter keeps same-name characters separate and uses the signed literary review for Rainbird',async()=>{
 const roles=(await db.query("SELECT role,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:firestarter' GROUP BY role ORDER BY role")).rows;
 assert.deepEqual(roles,[{role:'primary',count:2},{role:'supporting',count:12}]);
 assert.equal(await ready('character:john-rainbird'),true);
 assert.equal(await ready('character:patrick-hockstetter-firestarter'),false);
 assert.equal((await db.query("SELECT status FROM catalogue_v2.research_task WHERE id='research:firestarter:charlie-age'")).rows[0].status,'pending');
 const traits=(await db.query("SELECT pf.category,s.source_kind FROM catalogue_v2.accepted_assertion a JOIN catalogue_v2.physical_feature pf ON pf.assertion_id=a.id JOIN catalogue_v2.evidence ev ON ev.assertion_id=a.id JOIN catalogue_v2.source_document s ON s.id=ev.source_id WHERE a.subject_id='character:john-rainbird' ORDER BY pf.category")).rows;
 assert.deepEqual(traits.map(t=>t.category),['eyes','face','hair','height']);
 assert.ok(traits.every(t=>t.source_kind==='secondary-reference'));
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.assertion WHERE subject_id='character:patrick-hockstetter-firestarter' AND predicate='appearance' AND context_work_id<>'work:novel:firestarter'")).rows[0].count,0);
});


test('Dead Zone adds a shared sheriff without borrowing adaptation appearances',async()=>{
 const roles=(await db.query("SELECT role,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:dead-zone' GROUP BY role ORDER BY role")).rows;
 assert.deepEqual(roles,[{role:'primary',count:1},{role:'supporting',count:12}]);
 assert.equal(await ready('character:johnny-smith'),false);
 assert.equal(await ready('character:mrs-sylvester-dead-zone'),true);
 const rows=(await db.query("SELECT context_work_id FROM catalogue_v2.accepted_assertion WHERE subject_id='character:george-bannerman' AND predicate='appearance' ORDER BY context_work_id")).rows;
 assert.deepEqual(rows.map(r=>r.context_work_id),['work:cujo','work:novel:dead-zone']);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.entity WHERE kind='character' AND slug='frankenstein'")).rows[0].count,0);
});


test('Dark Half preview keeps translated traits, embedded fiction and posed clothing scoped',async()=>{
 const rows=(await db.query("SELECT a.subject_id,a.context_version_id,e.edition_id,pf.category FROM catalogue_v2.accepted_assertion a JOIN catalogue_v2.physical_feature pf ON pf.assertion_id=a.id JOIN catalogue_v2.evidence e ON e.assertion_id=a.id WHERE a.id LIKE 'assertion:cast20:physical:%' ORDER BY a.subject_id")).rows;
 assert.equal(rows.length,5);
 assert.equal(rows.filter(r=>r.context_version_id==='version:novel:dark-half:pt-suma-2019' && r.edition_id==='edition:dark-half:suma-9788556510778').length,4);
 const roles=(await db.query("SELECT narrative_layer,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:dark-half' GROUP BY narrative_layer ORDER BY narrative_layer")).rows;
 assert.deepEqual(roles,[{narrative_layer:'embedded-story',count:2},{narrative_layer:'outer-story',count:12}]);
 assert.equal(await ready('character:thad-beaumont'),true);
 assert.equal(await ready('character:george-stark'),false);
 const clothing=(await db.query("SELECT value_text,story_stage FROM catalogue_v2.accepted_assertion WHERE id='assertion:cast20:physical:liz-beaumont'")).rows[0];
 assert.match(clothing.story_stage,/Posed cemetery photograph/);
 assert.match(clothing.value_text,/photograph/);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.name_variant WHERE entity_id='character:thad-beaumont' AND name='George Stark'")).rows[0].count,0);
});


test('Needful Things keeps temporary features, earlier clothing and shop stages scoped',async()=>{
 const rows=(await db.query("SELECT a.subject_id,a.context_version_id,a.story_stage,e.edition_id FROM catalogue_v2.accepted_assertion a JOIN catalogue_v2.evidence e ON e.assertion_id=a.id WHERE a.id LIKE 'assertion:cast21:physical:%'")).rows;
 assert.equal(rows.length,6);
 assert.ok(rows.every(r=>r.context_version_id==='version:novel:needful-things:pt-suma-2020' && r.edition_id==='edition:needful-things:suma-9788556511003'));
 assert.match(rows.find(r=>r.subject_id==='character:ace-merrill').story_stage,/school years; not his current adult outfit/);
 assert.match(rows.find(r=>r.subject_id==='character:myrtle-keeton').story_stage,/temporary visible condition/);
 assert.equal(await ready('character:brian-rusk'),false);
 const roles=(await db.query("SELECT role,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:needful-things' GROUP BY role ORDER BY role")).rows;
 assert.deepEqual(roles,[{role:'primary',count:4},{role:'supporting',count:14}]);
 const appearance=(await db.query("SELECT context_work_id FROM catalogue_v2.accepted_assertion WHERE subject_id='character:alan-pangborn' AND predicate='appearance' ORDER BY context_work_id")).rows;
 assert.deepEqual(appearance.map(r=>r.context_work_id),['work:novel:dark-half','work:novel:needful-things']);
 const shop=(await db.query("SELECT value_text,story_stage FROM catalogue_v2.accepted_assertion WHERE id='assertion:cast21:needful-things-shop:environment'")).rows[0];
 assert.match(shop.value_text,/dark-green fabric awning/);assert.match(shop.story_stage,/before opening/);
});


test('Geralds Game adds a multi-category literary portrait without importing inner voices or film traits',async()=>{
 const traits=(await db.query("SELECT pf.category,s.source_kind,a.story_stage FROM catalogue_v2.accepted_assertion a JOIN catalogue_v2.physical_feature pf ON pf.assertion_id=a.id JOIN catalogue_v2.evidence e ON e.assertion_id=a.id JOIN catalogue_v2.source_document s ON s.id=e.source_id WHERE a.id LIKE 'assertion:cast22:physical:gerald:%' ORDER BY pf.category")).rows;
 assert.deepEqual(traits.map(t=>t.category),['build','clothing','eyes','face','hair','skin']);
 assert.ok(traits.every(t=>t.source_kind==='publisher' && /Adult Gerald/.test(t.story_stage)));
 assert.equal(await ready('character:jessie-burlingame'),false);
 assert.equal(await ready('character:gerald-burlingame'),true);
 const child=(await db.query("SELECT story_stage,value_text FROM catalogue_v2.accepted_assertion WHERE id='assertion:cast22:physical:william:hair'")).rows[0];
 assert.match(child.story_stage,/ninth-birthday/);assert.match(child.story_stage,/not adult appearance/);
 const roles=(await db.query("SELECT role,count(*)::int AS count FROM catalogue_v2.character_role WHERE work_id='work:novel:geralds-game' GROUP BY role ORDER BY role")).rows;
 assert.deepEqual(roles,[{role:'primary',count:1},{role:'supporting',count:9},{role:'unclassified',count:1}]);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.entity WHERE id='character:goodwife-burlingame'")).rows[0].count,0);
 const house=(await db.query("SELECT value_text FROM catalogue_v2.accepted_assertion WHERE id='assertion:cast22:summer-house:environment'")).rows[0];
 assert.match(house.value_text,/high white ceiling/);
});


test('Paul Bunyan is cultural context, not a historical human or borrowed physical portrait',async()=>{
 assert.equal(await ready('character:paul-bunyan'),false);
 const roles=(await db.query("SELECT work_id,role,narrative_layer FROM catalogue_v2.character_role WHERE character_id='character:paul-bunyan' ORDER BY work_id")).rows;
 assert.deepEqual(roles,[{work_id:'work:novel:geralds-game',role:'unclassified',narrative_layer:'mention-only'},{work_id:'work:novel:it',role:'unclassified',narrative_layer:'unclassified'}]);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.accepted_assertion WHERE subject_id='character:paul-bunyan' AND predicate='cultural-context'")).rows[0].count,3);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.physical_feature pf JOIN catalogue_v2.assertion a ON a.id=pf.assertion_id WHERE a.subject_id='character:paul-bunyan'")).rows[0].count,0);
});


test('names-only expansion classifies eight literary casts without importing physical or screen facts',async()=>{
 const roles=(await db.query("SELECT work_id,count(*)::int AS count,count(*) FILTER(WHERE role='primary')::int AS main FROM catalogue_v2.character_role WHERE appearance_assertion_id LIKE 'assertion:cast24:%' OR character_id IN ('character:todd-bowden','character:kurt-dussander') GROUP BY work_id ORDER BY work_id")).rows;
 assert.equal(roles.length,8);assert.equal(roles.reduce((n,r)=>n+r.count,0),90);
 assert.equal(roles.find(r=>r.work_id==='work:novella:body').main,4);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.assertion WHERE id LIKE 'assertion:cast24:%' AND predicate<>'appearance'")).rows[0].count,0);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.character_role WHERE character_id='character:ace-merrill' AND work_id='work:novella:body'")).rows[0].count,1);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.entity WHERE id IN ('character:roland-delain','character:flagg-delain')")).rows[0].count,1);
 assert.equal((await db.query("SELECT count(*)::int AS count FROM catalogue_v2.research_task WHERE id LIKE 'research:cast24:%' AND status='pending'")).rows[0].count,2);
});


test('second names batch gives IT seven leads and scopes Stand names to the revision',async()=>{
 const it=(await db.query("SELECT role,count(*)::int AS n FROM catalogue_v2.character_role WHERE work_id='work:novel:it' GROUP BY role ORDER BY role")).rows;
 assert.deepEqual(it,[{role:'primary',n:7},{role:'supporting',n:12},{role:'unclassified',n:1}]);
 const stand=(await db.query("SELECT a.context_version_id FROM catalogue_v2.character_role r JOIN catalogue_v2.accepted_assertion a ON a.id=r.appearance_assertion_id WHERE r.work_id='work:novel:stand'")).rows;
 assert.equal(stand.length,19);assert.ok(stand.every(a=>a.context_version_id==='version:novel:stand:revised'));
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.assertion WHERE id LIKE 'assertion:cast25:%' AND predicate='physical-feature'")).rows[0].n,0);
 const gordon=(await db.query("SELECT role,narrative_layer FROM catalogue_v2.character_role WHERE character_id='character:tom-gordon'")).rows[0];
 assert.deepEqual(gordon,{role:'unclassified',narrative_layer:'unclassified'});
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.assertion WHERE subject_id='character:patrick-hockstetter-it' AND context_work_id='work:novel:firestarter'")).rows[0].n,0);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.assertion WHERE subject_id='character:johnny-marinville-regulators' AND context_work_id='work:novel:desperation'")).rows[0].n,0);
});


test('shorter-work names preserve story frames, aliases and same-name distinctions',async()=>{
 const rows=(await db.query("SELECT r.narrative_layer,count(*)::int AS n FROM catalogue_v2.character_role r WHERE r.work_id='work:novella:breathing-method' GROUP BY r.narrative_layer ORDER BY r.narrative_layer")).rows;
 assert.deepEqual(rows,[{narrative_layer:'embedded-story',n:4},{narrative_layer:'outer-story',n:4}]);
 const sandra=(await db.query("SELECT character_id,role,narrative_layer FROM catalogue_v2.character_role WHERE character_id='character:sandra-stansfield'")).rows[0];
 assert.deepEqual(sandra,{character_id:'character:sandra-stansfield',role:'primary',narrative_layer:'embedded-story'});
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.entity WHERE id IN ('character:rudy-warwick','character:warwick-graveyard-shift')")).rows[0].n,2);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.name_variant WHERE entity_id='character:malachi-boardman' AND name='Craig Boardman'")).rows[0].n,1);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.entity WHERE id='character:craig-boardman'")).rows[0].n,0);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.assertion WHERE id LIKE 'assertion:cast26:%' AND predicate<>'appearance'")).rows[0].n,0);
 assert.equal(await ready('character:brian-engle'),false);
});


test('fourth names batch keeps Talisman twinners and mystery-frame identities distinct',async()=>{
 const roles=(await db.query("SELECT work_id,count(*)::int AS n FROM catalogue_v2.character_role WHERE appearance_assertion_id LIKE 'assertion:cast27:%' GROUP BY work_id")).rows;
 assert.equal(roles.length,8);assert.equal(roles.reduce((n,r)=>n+r.n,0),70);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.entity WHERE id IN ('character:lily-sawyer','character:queen-laura-deloessian','character:morgan-sloat','character:morgan-of-orris')")).rows[0].n,4);
 const frame=(await db.query("SELECT role,narrative_layer FROM catalogue_v2.character_role WHERE character_id='character:colorado-kid'")).rows[0];
 assert.deepEqual(frame,{role:'unclassified',narrative_layer:'embedded-story'});
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.assertion WHERE id LIKE 'assertion:cast27:%' AND predicate<>'appearance'")).rows[0].n,0);
 assert.equal((await db.query("SELECT status FROM catalogue_v2.research_task WHERE id='research:cast27:jo-noonan-given-name'")).rows[0].status,'pending');
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.accepted_assertion WHERE subject_id='character:jack-sawyer' AND predicate='physical-feature' AND context_work_id='work:novel:talisman'")).rows[0].n,0);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:buick-roadmaster'")).rows[0].character_kind,'object');
});


test('fifth names batch reuses sequel and investigation identities without inferring aliases or traits',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-28.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,51);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,8);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.accepted_assertion WHERE subject_id='character:jack-sawyer' AND predicate='appearance' AND context_work_id IN ('work:novel:talisman','work:novel:black-house')")).rows[0].n,2);
 const hodges=(await db.query("SELECT appearance_assertion_id,role FROM catalogue_v2.character_role WHERE character_id='character:bill-hodges' AND work_id='work:novel:finders-keepers'")).rows;
 assert.deepEqual(hodges,[{appearance_assertion_id:'assertion:pp02:appearance:bill-hodges:finders-keepers',role:'primary'}]);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'),true);
 assert.equal(batch.tables.evidence.every(e=>e.checked_on==='2026-11-16'),true);
 assert.equal(batch.tables.evidence.filter(e=>e.locator.startsWith('Characters →')).length,23);
 assert.equal(batch.tables.entity.some(e=>['character:george-amberson','character:jimmy-gold'].includes(e.id)),false);
 assert.equal((await db.query("SELECT label FROM catalogue_v2.entity WHERE id='character:alice-cell'")).rows[0].label,'Alice (Cell)');
 assert.equal(await ready('character:jake-epping'),false);
});


test('sixth names batch preserves literary continuities and excludes quote-only cast links',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-29.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,45);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,8);
 const danny=(await db.query("SELECT count(*)::int AS n FROM catalogue_v2.accepted_assertion WHERE subject_id='character:danny-torrance' AND predicate='appearance'")).rows[0].n;
 assert.equal(danny,2);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.entity WHERE id IN ('character:david-carver-desperation','character:david-carver-regulators','character:collie-entragian-desperation','character:collie-entragian-regulators')")).rows[0].n,4);
 assert.equal(batch.tables.character_role.some(r=>r.character_id==='character:bill-hodges'&&r.work_id==='work:novel:holly'),false);
 assert.equal(batch.tables.character_role.some(r=>r.character_id==='character:pete-saubers'&&r.work_id==='work:novel:holly'),false);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:horace-greeley-dog'")).rows[0].character_kind,'animal');
 const evidence=batch.tables.evidence.find(e=>e.assertion_id==='assertion:cast29:outsider:holly-gibney');
 const source=(await db.query('SELECT url FROM catalogue_v2.source_document WHERE id=$1',[evidence.source_id])).rows[0];
 assert.equal(source.url,'https://stephenking.com/works/novel/holly.html');
 assert.equal(batch.tables.evidence.filter(e=>e.source_id==='source:cast29:utd-characters').length,14);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'),true);
 assert.equal(batch.tables.assertion.some(a=>a.subject_id==='character:radar-fairy-tale'&&a.predicate==='physical-feature'),false);
});


test('seventh names batch keeps literary aliases and remembered participants in single identities',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-30.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,49);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,8);
 assert.equal(batch.tables.evidence.every(e=>e.locator.startsWith('Characters → ')),true);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'&&!a.spoiler),true);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:monkey-skeleton-crew'")).rows[0].character_kind,'object');
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:nona-skeleton-crew'")).rows[0].character_kind,'unknown');
 assert.equal(batch.tables.entity.some(e=>['character:richard-pinzetti','character:cheryl-craig','character:stella-godlin','character:lois-wakefield','character:adelina-warren'].includes(e.id)),false);
 assert.equal(batch.tables.character_role.some(r=>r.character_id==='character:joe-camber'),false);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.character_role WHERE work_id='work:short-story:beachworld' AND role='primary'")).rows[0].n,2);
 assert.equal(await ready('character:hal-shelburn'),false);
});


test('eighth names batch shares Milkman identities and separates Club frame from the recounted card game',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-31.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,44);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,7);
 for(const id of ['character:spike-milligan-milkman','character:rocky-blier-milkman']){
  assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.accepted_assertion WHERE subject_id=$1 AND predicate='appearance'",[id])).rows[0].n,2);
  assert.equal(batch.tables.entity.filter(e=>e.id===id).length,1);
 }
 const layers=(await db.query("SELECT narrative_layer,count(*)::int AS n FROM catalogue_v2.character_role WHERE work_id='work:short-story:man-who-would-not-shake-hands' GROUP BY narrative_layer ORDER BY narrative_layer")).rows;
 assert.deepEqual(layers,[{narrative_layer:'embedded-story',n:4},{narrative_layer:'outer-story',n:4}]);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.accepted_assertion WHERE subject_id='character:stevens-club' AND predicate='appearance'")).rows[0].n,2);
 assert.equal(batch.tables.entity.some(e=>['character:maureen-scollay','character:cain','character:abel','character:bill-roads-to-everywhere'].includes(e.id)),false);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:tiger-tygers'")).rows[0].character_kind,'animal');
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'),true);
 assert.equal(await ready('character:curt-garrish'),false);
});


test('ninth names batch scopes novella casts and reuses existing literary identities',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-32.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,27);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,8);
 assert.equal(batch.tables.character_role.every(r=>r.work_id.startsWith('work:novella:')),true);
 assert.equal(batch.tables.character_role.filter(r=>r.role==='primary').length,8);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.accepted_assertion WHERE subject_id='character:carol-gerber' AND predicate='appearance'")).rows[0].n,2);
 assert.equal(batch.tables.entity.filter(e=>e.id==='character:carol-gerber').length,1);
 assert.equal((await db.query("SELECT appearance_assertion_id FROM catalogue_v2.character_role WHERE character_id='character:richard-farris' AND work_id='work:novella:gwendys-button-box'")).rows[0].appearance_assertion_id,'assertion:content04:richard-farris:appearance');
 assert.equal((await db.query("SELECT appearance_assertion_id FROM catalogue_v2.character_role WHERE character_id='character:scott-carey' AND work_id='work:novella:elevation'")).rows[0].appearance_assertion_id,'assertion:elevation05:scott-carey:appearance');
 assert.equal(batch.tables.entity.some(e=>e.id==='character:randall-flagg'),false);
 assert.equal(batch.tables.evidence.some(e=>e.locator.startsWith('Characters →')),false);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'),true);
 assert.equal(await ready('character:bobby-garfield'),false);
});


test('tenth names batch starts role galleries for all Hodges novels without duplicating existing appearances',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-33.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,31);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,6);
 assert.equal(batch.tables.character_role.every(r=>r.work_id.startsWith('work:novel:')),true);
 const hodges=(await db.query("SELECT work_id FROM catalogue_v2.character_role WHERE character_id='character:bill-hodges' ORDER BY work_id")).rows;
 assert.deepEqual(hodges.map(r=>r.work_id),['work:novel:end-of-watch','work:novel:finders-keepers','work:novel:mr-mercedes']);
 assert.equal((await db.query("SELECT appearance_assertion_id FROM catalogue_v2.character_role WHERE character_id='character:bill-hodges' AND work_id='work:novel:mr-mercedes'")).rows[0].appearance_assertion_id,'assertion:pp02:appearance:bill-hodges');
 assert.equal(batch.tables.entity.filter(e=>e.id==='character:holly-gibney').length,1);
 assert.equal(batch.tables.entity.some(e=>['character:thomas-hardy','character:janelle-patterson','character:dead-light'].includes(e.id)),false);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:evie-sleeping-beauties'")).rows[0].character_kind,'unknown');
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'),true);
 assert.equal(await ready('character:jamie-conklin'),false);
});


test('eleventh names batch scopes Gunslinger to its revision and separates the Hambry story',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-34.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,28);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,4);
 const guns=batch.tables.assertion.filter(a=>a.context_work_id==='work:novel:dark-tower-the-gunslinger');
 assert.equal(guns.length,4);assert.equal(guns.every(a=>a.context_version_id==='version:novel:dark-tower-the-gunslinger:revised'),true);
 assert.equal(batch.tables.assertion.some(a=>a.context_version_id==='version:novel:dark-tower-the-gunslinger:original'),false);
 const layers=(await db.query("SELECT narrative_layer,count(*)::int AS n FROM catalogue_v2.character_role WHERE work_id='work:novel:dark-tower-wizard-and-glass' GROUP BY narrative_layer ORDER BY narrative_layer")).rows;
 assert.deepEqual(layers,[{narrative_layer:'embedded-story',n:4},{narrative_layer:'outer-story',n:6}]);
 assert.equal(batch.tables.entity.filter(e=>e.id==='character:roland-deschain').length,1);
 assert.equal(batch.tables.entity.some(e=>['character:roland-delain','character:odetta-holmes','character:detta-walker','character:man-in-black'].includes(e.id)),false);
 assert.equal((await db.query("SELECT spoiler FROM catalogue_v2.assertion WHERE id='assertion:pp:physical:susannah-dean:1'")).rows[0].spoiler,true);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'),true);
 assert.equal(await ready('character:roland-deschain'),false);
});


test('twelfth names batch starts all eight Tower galleries and preserves nested tales and author portrayal boundaries',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-35.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,46);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,4);
 assert.equal((await db.query("SELECT count(DISTINCT work_id)::int AS n FROM catalogue_v2.character_role WHERE work_id LIKE 'work:novel:dark-tower%'")).rows[0].n,8);
 const inner=batch.tables.character_role.filter(r=>r.work_id==='work:novel:dark-tower-the-wind-through-the-keyhole'&&r.narrative_layer==='embedded-story');
 assert.equal(inner.length,8);
 assert.equal(batch.tables.assertion.filter(a=>a.story_stage?.includes('second embedded narrative level')).length,5);
 assert.equal(batch.tables.assertion.filter(a=>a.story_stage==='The Skin-Man, Roland’s recounted youth.').length,3);
 const portrayal='character:stephen-king-dark-tower-portrayal';
 assert.equal((await db.query('SELECT kind FROM catalogue_v2.entity WHERE id=$1',[portrayal])).rows[0].kind,'character');
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.accepted_assertion WHERE subject_id=$1 AND predicate='appearance'",[portrayal])).rows[0].n,2);
 assert.equal(batch.tables.entity.filter(e=>['character:mia-dark-tower','character:susannah-dean'].includes(e.id)).length,2);
 assert.equal(batch.tables.entity.some(e=>['character:joe-collins','character:tyger-keyhole'].includes(e.id)),false);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'),true);
 assert.equal(await ready('character:tim-ross'),false);
});


test('thirteenth names batch scopes short-story namesakes and keeps the pets story frame distinct',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-36.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,22);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,8);
 assert.equal(batch.tables.character_role.every(r=>r.work_id.startsWith('work:short-story:')),true);
 assert.equal(batch.tables.entity.every(e=>e.kind==='character'),true);
 assert.equal(batch.tables.character_role.some(r=>r.character_id==='character:randall-flagg'),false);
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.accepted_assertion WHERE subject_id='character:howard-cottrell-autopsy' AND predicate='appearance' AND context_work_id<>'work:short-story:autopsy-room-four'")).rows[0].n,0);
 const wife=(await db.query("SELECT role,narrative_layer FROM catalogue_v2.character_role WHERE character_id='character:cynthia-lt-theory-pets'")).rows[0];
 assert.deepEqual(wife,{role:'supporting',narrative_layer:'embedded-story'});
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:little-sisters-eluria'")).rows[0].character_kind,'collective');
 assert.equal((await db.query("SELECT count(*)::int AS n FROM catalogue_v2.accepted_assertion WHERE subject_id='character:dinky-earnshaw' AND predicate='appearance'")).rows[0].n,2);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'),true);
 assert.equal(await ready('character:mike-enslin'),false);
});


test('fourteenth names batch separates literary casts and withholds conflicting Streeter given names',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-37.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,16);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,4);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'&&!a.spoiler),true);
 assert.equal(batch.tables.entity.find(e=>e.id==='character:streeter-fair-extension').label,'Streeter (Fair Extension)');
 assert.equal((await db.query("SELECT status FROM catalogue_v2.research_task WHERE id='research:cast37:streeter-given-name'")).rows[0].status,'pending');
 assert.equal(batch.tables.entity.some(e=>/pennywise|rader|beadie/i.test(e.id)),false);
 assert.equal(await ready('character:henry-james-1922'),false);
});


test('fifteenth names batch separates N’s notes from its frame and scopes the dog Betsy',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-38.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,14);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,5);
 const inner=batch.tables.character_role.filter(r=>r.narrative_layer==='embedded-story');
 assert.deepEqual(inner.map(r=>r.character_id),['character:patient-n']);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:betsy-tight-place'")).rows[0].character_kind,'animal');
 assert.notEqual(batch.tables.entity.find(e=>e.id==='character:betsy-tight-place').id,'character:betsy-big-driver');
 assert.equal(batch.tables.entity.some(e=>['character:stan-norris','character:cressner-ledge'].includes(e.id)),true);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'&&!a.spoiler),true);
 assert.equal(await ready('character:patient-n'),false);
});


test('sixteenth names batch reuses Vic across Cujo and Rattlesnakes while separating the two Jacobs',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-39.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,20);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,4);
 const vic=(await db.query("SELECT context_work_id FROM catalogue_v2.accepted_assertion WHERE subject_id='character:vic-trenton' AND predicate='appearance' ORDER BY context_work_id")).rows;
 assert.deepEqual(vic.map(r=>r.context_work_id),['work:cujo','work:short-story:rattlesnakes']);
 const jacobs=(await db.query("SELECT character_id,work_id FROM catalogue_v2.character_role WHERE character_id IN ('character:jacob-rattlesnakes','character:jacob-answer-man') ORDER BY character_id")).rows;
 assert.deepEqual(jacobs,[{character_id:'character:jacob-answer-man',work_id:'work:short-story:answer-man'},{character_id:'character:jacob-rattlesnakes',work_id:'work:short-story:rattlesnakes'}]);
 assert.deepEqual(batch.tables.character_role.filter(r=>r.narrative_layer==='embedded-story').map(r=>r.character_id),['character:david-butch-laverdiere']);
 assert.equal(batch.tables.entity.filter(e=>e.id==='character:laird-carmody').length,1);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'&&!a.spoiler),true);
 assert.equal(await ready('character:jacob-rattlesnakes'),false);
});


test('seventeenth names batch preserves Laurie’s returning identities and avoids Finn’s mistaken-identity merge',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-40.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,21);
 assert.equal(batch.tables.entity.length,19);
 for(const id of ['character:lloyd-sunderland','character:laurie-dog']){
  const roles=(await db.query('SELECT work_id FROM catalogue_v2.character_role WHERE character_id=$1 ORDER BY work_id',[id])).rows;
  assert.deepEqual(roles.map(r=>r.work_id),['work:short-story:laurie','work:short-story:rattlesnakes']);
 }
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:laurie-dog'")).rows[0].character_kind,'animal');
 assert.equal(batch.tables.entity.some(e=>/bobby-feeney|elvis|dimaggio|ted-williams/.test(e.id)),false);
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'&&!a.spoiler),true);
 assert.equal(await ready('character:lloyd-sunderland'),false);
});


test('eighteenth names batch starts all twelve Darker stories without merging introduced names',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-41.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,11);
 const titles=['two-talented-bastids','fifth-step','willie-the-weirdo','danny-coughlins-bad-dream','finn','on-slide-inn-road','red-screen','turbulence-expert','laurie','rattlesnakes','dreamers','answer-man'];
 for(const title of titles){
  const roles=(await db.query('SELECT role FROM catalogue_v2.character_role WHERE work_id=$1',['work:short-story:'+title])).rows;
  assert.equal(roles.some(r=>r.role==='primary'),true,title);
  assert.equal(roles.some(r=>r.role==='supporting'),true,title);
 }
 assert.equal(batch.tables.entity.find(e=>e.id==='character:jack-fifth-step').label,'Jack (The Fifth Step)');
 assert.equal(batch.tables.entity.find(e=>e.id==='character:james-willie-weirdo').label,'James (Willie the Weirdo)');
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'&&!a.spoiler),true);
 assert.equal(await ready('character:craig-dixon'),false);
});


test('nineteenth names batch keeps conditional Popsy identity and metafiction characters separate',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-42.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,11);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,4);
 const identities=(await db.query("SELECT id FROM catalogue_v2.character WHERE id IN ('character:popsy','character:night-flier','character:clyde-umney','character:landry-umney') ORDER BY id")).rows;
 assert.equal(identities.length,4);
 assert.equal((await db.query("SELECT status FROM catalogue_v2.research_task WHERE id='research:cast42:popsy-night-flier'")).rows[0].status,'pending');
 assert.equal(batch.tables.entity.some(e=>/andrews|katherine-blair|william-h-macy/.test(e.id)),false);
 assert.equal(batch.tables.entity.find(e=>e.id==='character:boy-popsy').label,'The Boy (Popsy)');
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'&&!a.spoiler),true);
 assert.equal(await ready('character:richard-dees'),false);
});


test('twentieth names batch withholds conflicting Forney spelling and avoids speculative replacement identities',async()=>{
 const batch=JSON.parse(await readFile(new URL('catalogue-v2/reviewed/supplement-cast-names-43.json',root),'utf8'));
 assert.equal(batch.tables.character_role.length,8);
 assert.equal(new Set(batch.tables.character_role.map(r=>r.work_id)).size,4);
 assert.equal((await db.query("SELECT status FROM catalogue_v2.research_task WHERE id='research:cast43:whole-mess-surname'")).rows[0].status,'pending');
 const brothers=batch.tables.entity.filter(e=>['character:howard-whole-mess','character:bobby-whole-mess'].includes(e.id));
 assert.equal(brothers.length,2);
 assert.equal(brothers.every(e=>!(/Forney|Fornoy/.test(e.label))),true);
 assert.equal((await db.query("SELECT character_kind FROM catalogue_v2.character WHERE id='character:robert-suffer-children'")).rows[0].character_kind,'unknown');
 assert.equal(batch.tables.entity.find(e=>e.id==='character:robinson-dolan').label,'Robinson (Dolan’s Cadillac)');
 assert.equal(batch.tables.assertion.every(a=>a.predicate==='appearance'&&!a.spoiler),true);
 assert.equal(await ready('character:trent-bradbury'),false);
});
