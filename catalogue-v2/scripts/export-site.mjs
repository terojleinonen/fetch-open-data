// Materialized public view of the real PostgreSQL database for synchronous React
// readers. Regenerated before dev/build; there is deliberately no legacy fallback.
import {mkdir,writeFile,readFile,readdir,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {withLocalDatabase} from '../lib/local-database.mjs';
import {bootstrap,root,report} from '../lib/database.mjs';
import {exportCharacterSearch} from './export-character-search.mjs';
import {publicDescriptionGroups} from '../lib/descriptions.mjs';
const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export async function siteSnapshot(db){
 const q=async sql=>(await db.query(sql)).rows;
 const entities=await q('SELECT * FROM catalogue_v2.entity ORDER BY id');
 const byId=new Map(entities.map(e=>[e.id,e]));
 const assertions=await q('SELECT * FROM catalogue_v2.accepted_assertion ORDER BY id');
 const evidence=await q(`SELECT ev.*,s.url,s.title,s.source_kind,s.retrieved_on FROM catalogue_v2.evidence ev JOIN catalogue_v2.source_document s ON s.id=ev.source_id WHERE ev.stance='supports' ORDER BY assertion_id,source_id,locator`);
 const evFor=id=>evidence.filter(e=>e.assertion_id===id);
 const sourcesFor=id=>[...new Map(assertions.filter(a=>a.subject_id===id).flatMap(a=>evFor(a.id)).map(e=>[e.url,{name:e.source_kind==='official-reference'?'StephenKing.com':e.title,url:e.url,status:'reference-reviewed'}])).values()];
 const dateRows=await q(`SELECT r.work_id,min(i.observed_date) AS date FROM catalogue_v2.intake_resolution r JOIN catalogue_v2.intake_observation i ON i.id=r.observation_id WHERE r.relation='work-identity' AND i.observed_date ~ '^[0-9]{4}' GROUP BY r.work_id`);
 const dates=new Map(dateRows.map(r=>[r.work_id,Number(r.date.slice(0,4))]));
 const rows=await q('SELECT * FROM catalogue_v2.work ORDER BY id');
 const labelCounts=new Map();for(const w of rows){const k=slug(byId.get(w.id).label);labelCounts.set(k,(labelCounts.get(k)||0)+1);}
 const works=rows.map(w=>{const e=byId.get(w.id);const yearClaim=assertions.find(a=>a.subject_id===w.id&&a.predicate==='publication'&&/^\d{4}$/.test(a.value_text||''));return {id:w.id,type:w.form==='novel'?'book':w.form,title:e.label+(labelCounts.get(slug(e.label))>1?` (${w.form})`:''),year:yearClaim?Number(yearClaim.value_text):dates.get(w.id),recordStatus:w.publication_state,reviewStatus:'reference-reviewed',sources:sourcesFor(w.id),dataNote:'New PostgreSQL catalogue. Dates are official-index observations unless separately stated; cover editions do not verify publication metadata.'};});
 const workById=new Map(works.map(w=>[w.id,w]));
 const characters=(await q('SELECT * FROM catalogue_v2.character ORDER BY id')).map(c=>({id:c.id,name:byId.get(c.id).label,characterType:c.character_kind,recordStatus:'published',reviewStatus:'reference-reviewed',sources:sourcesFor(c.id)}));
 const appearances=[...new Map(assertions.filter(a=>a.predicate==='appearance'&&!a.spoiler).map(a=>[a.subject_id+'|'+a.context_work_id,{characterId:a.subject_id,workId:a.context_work_id,confidence:1,spoiler:a.spoiler}])).values()];
 const roles=await q('SELECT * FROM catalogue_v2.character_role ORDER BY character_id,work_id');
 const featureClaims=await q(`SELECT a.*,w.label AS work_label,v.label AS version_label, aa.id IS NOT NULL AS accepted,
 EXISTS(SELECT 1 FROM catalogue_v2.accepted_assertion x WHERE x.subject_id=a.subject_id AND x.predicate=CASE WHEN a.predicate='physical-feature' THEN 'appearance' ELSE 'place-appearance' END AND x.context_work_id=a.context_work_id AND x.context_version_id IS NOT DISTINCT FROM a.context_version_id) AS context_supported,
 EXISTS(SELECT 1 FROM catalogue_v2.accepted_assertion x WHERE x.subject_id=a.subject_id AND NOT x.spoiler AND x.predicate=CASE WHEN a.predicate='physical-feature' THEN 'appearance' ELSE 'place-appearance' END AND x.context_work_id=a.context_work_id AND x.context_version_id IS NOT DISTINCT FROM a.context_version_id) AS context_public
 FROM catalogue_v2.assertion a LEFT JOIN catalogue_v2.accepted_assertion aa ON aa.id=a.id LEFT JOIN catalogue_v2.entity w ON w.id=a.context_work_id LEFT JOIN catalogue_v2.work_version v ON v.id=a.context_version_id WHERE a.predicate IN ('physical-feature','environment-description') ORDER BY a.id`);
 const characterFacts={},placeOrientations={};
 for(const group of publicDescriptionGroups(featureClaims,'physical-feature')){
  const key=slug(byId.get(group.subjectId).label);characterFacts[key]||=[];
  for(const text of group.descriptions){const claim=featureClaims.find(a=>a.subject_id===group.subjectId&&a.value_text===text&&a.context_work_id===group.workId&&a.story_stage===group.stage);const e=evFor(claim.id)[0];characterFacts[key].push({text,url:e.url,source:e.title,scope:`${group.workLabel}${group.versionLabel?' / '+group.versionLabel:''} · ${group.stage||'Story stage unspecified'} · reference reviewed`,spoiler:false});}
 }
 const placeGroups=publicDescriptionGroups(featureClaims,'environment-description');
 const places=(await q('SELECT * FROM catalogue_v2.place ORDER BY id')).map(p=>{
  const entity=byId.get(p.id), groups=placeGroups.filter(g=>g.subjectId===p.id), group=groups[0];
  const linked=assertions.filter(a=>a.subject_id===p.id&&a.predicate==='place-appearance'&&!a.spoiler);
  const e=group?evFor(featureClaims.find(a=>a.subject_id===p.id&&a.context_work_id===group.workId&&a.value_text===group.descriptions[0]).id)[0]:null;
  const source=e?{name:e.title,url:e.url,note:`${group.workLabel} · ${group.stage||'Reference description'}; other work/version descriptions are separate.`}:{name:'Research pending',url:sourcesFor(p.id)[0]?.url||'https://stephenking.com/works/',note:'No accepted public environment description yet.'};
  const summary=group?group.descriptions.join(' '):'Environment description awaiting source review.';
  placeOrientations[entity.slug]={text:summary,url:source.url};
  return {id:entity.slug,catalogueId:p.id,name:entity.label,kind:p.place_kind==='real'?'real':'fictional',region:'Location not geocoded',mapStatus:'unmapped',coordinateSystem:'unmapped',summary,workTitles:[...new Set(linked.map(a=>workById.get(a.context_work_id)?.title).filter(Boolean))],source};
 });
 const characterClaims={characters:{}};
 for(const c of characters){const claims=[];for(const a of assertions.filter(a=>a.subject_id===c.id&&['appearance','physical-feature','cultural-context','character-alias'].includes(a.predicate))){
  // Protected appearances/traits stay out of the public view entirely.
  if(a.spoiler)continue;
  if(a.predicate==='physical-feature'&&!featureClaims.find(f=>f.id===a.id&&f.context_public&&f.context_supported))continue;
  if(['cultural-context','character-alias'].includes(a.predicate)&&!assertions.some(x=>x.subject_id===a.subject_id&&x.predicate==='appearance'&&x.context_work_id===a.context_work_id&&x.context_version_id===a.context_version_id&&!x.spoiler))continue;
  const e=evFor(a.id)[0];if(!e)continue;
  claims.push({id:a.id,predicate:a.predicate==='appearance'?'appearsIn':a.predicate==='cultural-context'?'culturalContext':a.predicate==='character-alias'?'characterAlias':'physicalFeature',value:a.value_text||workById.get(a.context_work_id)?.title||'',provider:e.title,url:e.url,sourceClass:e.source_kind,verification:'secondary-verified',retrievedAt:(e.retrieved_on instanceof Date?e.retrieved_on.toISOString():String(e.retrieved_on)).slice(0,10),sourceTitle:e.title,sourceLocator:e.locator,sourceNote:`${workById.get(a.context_work_id)?.title||''} · ${a.story_stage||'Novel participation'} · reference-reviewed; not full-book primary verification.`,workId:a.context_work_id,spoiler:false});
 }characterClaims.characters[c.id]={characterId:c.id,displayName:c.name,editorialStatus:'secondary-verified',claims,primaryVerificationNeeded:true};}
 const assets=await q('SELECT * FROM catalogue_v2.media_asset ORDER BY id');
 const mediaFiles=await q('SELECT * FROM catalogue_v2.media_file ORDER BY asset_id');
 const localImage=a=>mediaFiles.find(f=>f.asset_id===a.id)?.public_path||a.image_url;
 const editions=assets.filter(a=>a.asset_kind==='cover').map(a=>({id:a.id,workId:a.entity_id,title:'Inherited cover edition · not edition verification',isbn13:a.isbn||undefined,cover:{provider:'Open Library',imageUrl:localImage(a),recordUrl:a.record_url,isbn13:a.isbn||'',attribution:a.attribution+' · '+a.match_basis}}));
 const screenDetails={records:{}};
 const adaptations=(await q('SELECT p.*,m.payload FROM catalogue_v2.production p JOIN catalogue_v2.screen_metadata m ON m.production_id=p.id ORDER BY p.id')).map(p=>{const d=p.payload;const poster=assets.find(a=>a.entity_id===p.id&&a.asset_kind==='poster');const backdrop=assets.find(a=>a.entity_id===p.id&&a.asset_kind==='backdrop');screenDetails.records[p.id]={...d,posterUrl:poster?localImage(poster):null,backdropUrl:backdrop?.image_url||null};return {id:p.id,title:byId.get(p.id).label,type:d.mediaType==='movie'?'movie':'television',format:d.mediaType==='movie'?'film':'television',year:d.year,facts:{}};});
 const collectionMembership={};
 for(const row of await q('SELECT * FROM catalogue_v2.collection_member ORDER BY collection_id,ordinal NULLS LAST,member_id')){if(!assertions.some(a=>a.id===row.assertion_id))continue;const e=evFor(row.assertion_id)[0];collectionMembership[row.collection_id]||={sourceUrl:e.url,note:'New catalogue: sourced content links. Inclusion may depend on printing; this is not a completeness claim.',items:[]};collectionMembership[row.collection_id].items.push({title:workById.get(row.member_id).title,workId:row.member_id});}
 const mappings=await q("SELECT * FROM catalogue_v2.media_entity_mapping WHERE legacy_kind='work'");
 const workAliases=Object.fromEntries(mappings.map(m=>[m.legacy_id,m.entity_id]));
 const state=await report(db);
 const routeRedirects=await q('SELECT * FROM catalogue_v2.site_redirect ORDER BY source_path');
 return {routeRedirects,metadata:{source:'catalogue-v2 PostgreSQL',schemaVersion:1,counts:{works:works.length,characters:characters.length,places:places.length,adaptations:adaptations.length,covers:editions.length,posters:assets.filter(a=>a.asset_kind==='poster').length},scope:'Only accepted v2 literary claims. Screen metadata and images retain cached-source provenance; unreviewed book adaptation links are withheld.',state},works,characters,appearances,adaptations,editions,workAliases,descriptions:{works:{},characters:{},adaptations:{}},characterClaims,awards:[],screenDetails,researchIndex:{characters:{},places:{}},antagonistStatus:{characters:{}},places,collectionMembership,bookEditorial:{scope:'New PostgreSQL catalogue; legacy introductions are not imported.',records:{}},dossiers:{characterFacts,characterLeads:{},placeOrientations},roles};
}
// Atomic file replacement avoids partially written snapshots during rebuilds.
if(process.argv[1]===fileURLToPath(import.meta.url)){
 await mkdir(new URL('.local/',root),{recursive:true});
 await withLocalDatabase(async db=>{await bootstrap(db);const snapshot=await siteSnapshot(db);await exportCharacterSearch(snapshot);const files=(await readdir(new URL('reviewed/',root))).filter(f=>f.endsWith('.json')).sort();const inputHash=createHash('sha256');for(const f of files)inputHash.update(await readFile(new URL('reviewed/'+f,root)));snapshot.metadata.inputHash=inputHash.digest('hex');await mkdir(new URL('public/',root),{recursive:true});const out=new URL('public/site.json',root);await writeFile(new URL('public/site.tmp',root),JSON.stringify(snapshot,null,2)+'\n');await rename(new URL('public/site.tmp',root),out);console.log(JSON.stringify(snapshot.metadata.counts));});
}
