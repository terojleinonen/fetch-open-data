// One-way, explicit migration. Runtime website code never reads legacy data.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {bootstrap,root} from '../lib/database.mjs';
const read=async name=>JSON.parse(await readFile(new URL('../data/'+name+'.json',root),'utf8'));
const db=new PGlite();
const norm=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
const clean=s=>s.replace(/\s*\([^)]*\)\s*/g,' ').trim();
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,20);
const day='2026-11-14';
try{
 await bootstrap(db);
 const tables=Object.fromEntries(['entity','production','source_document','assertion','evidence','media_asset','screen_metadata','media_entity_mapping','site_redirect'].map(k=>[k,[]]));
 const audit={importedOn:day,covers:[],screens:[],unmatchedCovers:[],excludedScreens:[],notes:['Only imagery and cached TMDB screen records are migrated. Literary identities and descriptions remain v2.','Cached screen metadata is not a fresh remote verification. Original-work links remain pending.']};
 const urls=new Map();
 for(const row of (await db.query(`SELECT DISTINCT a.subject_id,s.url FROM catalogue_v2.accepted_assertion a JOIN catalogue_v2.evidence ev ON ev.assertion_id=a.id JOIN catalogue_v2.source_document s ON s.id=ev.source_id JOIN catalogue_v2.work w ON w.id=a.subject_id WHERE a.predicate='work-identity' AND s.source_kind='official-reference'`)).rows){const set=urls.get(row.url)||new Set();set.add(row.subject_id);urls.set(row.url,set);}
 const workIds=new Map();
 for(const work of await read('works')){
  const candidates=new Set((work.sources||[]).flatMap(s=>[...(urls.get(s.url)||[])]));
  if(candidates.size===1){const id=[...candidates][0];workIds.set(work.id,id);tables.media_entity_mapping.push({legacy_kind:'work',legacy_id:work.id,entity_id:id,match_basis:'Unique exact official work URL; no title-only matching.',source_url:work.sources.find(s=>urls.get(s.url)?.has(id)).url});}
 }
 // Explicitly reviewed series-number / edition-title aliases. Short stories with
 // the same title as a novel are deliberately NOT matched by this map.
 const explicit = {
  'entity:bc5d8aba9880322715c840c8':'work:novel:dark-tower-the-drawing-of-the-three',
  'entity:e7f36b93215b6bb5b32b0bbb':'work:novel:dark-tower-the-waste-lands',
  'entity:2b153b7e6e224a9c36299ad5':'work:novel:dark-tower-wizard-and-glass',
  'entity:40f7e88663c2f960e7e00cbd':'work:novel:dark-tower-wolves-of-the-calla',
  'entity:6f99b507ca7ef0f6e1b5b2d8':'work:novel:dark-tower-song-of-susannah',
  'entity:63332c185d1d6d31a15e26a8':'work:novel:stand',
  'entity:f102c68c58c16ff01197f8bd':'work:novel:green-mile-the-complete-serial-novel',
 };
 for(const [legacy,id] of Object.entries(explicit)){
  if(workIds.has(legacy))continue;
  const source=(await db.query("SELECT s.url FROM catalogue_v2.evidence e JOIN catalogue_v2.accepted_assertion a ON a.id=e.assertion_id JOIN catalogue_v2.source_document s ON s.id=e.source_id WHERE a.subject_id=$1 AND a.predicate='work-identity' AND s.source_kind='official-reference' LIMIT 1",[id])).rows[0];
  if(!source)throw Error('Missing reviewed target '+id);
  workIds.set(legacy,id);tables.media_entity_mapping.push({legacy_kind:'work',legacy_id:legacy,entity_id:id,match_basis:'Explicitly reviewed numbered-series title or published-version alias. No old literary metadata imported.',source_url:source.url});
 }
 for(const e of await read('editions')){
  if(!e.cover?.imageUrl)continue;
  const target=workIds.get(e.workId);
  if(!target){audit.unmatchedCovers.push({legacyId:e.id,title:e.title,reason:'No unique official-URL work match.'});continue;}
  if(!e.cover.imageUrl.startsWith('https://covers.openlibrary.org/')){audit.unmatchedCovers.push({legacyId:e.id,reason:'Unexpected image provider.'});continue;}
  const row={id:'media:cover:'+hash(e.id),entity_id:target,asset_kind:'cover',provider:'Open Library',image_url:e.cover.imageUrl,record_url:e.cover.recordUrl,attribution:e.cover.attribution,isbn:e.cover.isbn13||e.isbn13||null,legacy_record_id:e.id,match_basis:explicit[e.workId]?'Explicit reviewed work/version alias. Inherited artwork; edition/ISBN association not newly verified.':'Exact official work URL mapping. Inherited edition artwork; edition/ISBN association has not been newly verified.',imported_on:day};
  if(tables.media_asset.some(a=>a.entity_id===target&&a.image_url===row.image_url))continue;
  tables.media_asset.push(row);audit.covers.push({legacyId:e.id,workId:target,imageUrl:row.image_url});
 }
 const oldScreens=await read('adaptations'), details=(await read('screen-details')).records;
 const seen=new Set();
 for(const old of oldScreens){
  const d=details[old.id];
  const titleYear=old.title.match(/\((\d{4})\b/);
  const expectedYear=titleYear?Number(titleYear[1]):old.year;
  const releaseException=old.id==='entity:fb2219c1033aec3029953224'&&d?.tmdbId===842924&&expectedYear===2024&&d.year===2025;
  const excluded= !d?'No cached TMDB match.':/fairy tale/i.test(old.title)?'Unverified same-title TV match; not established as King adaptation.':old.format==='episode'?'Episode has no verified parent production identity.':expectedYear&&expectedYear!==d.year&&!releaseException?'Release-year mismatch between catalogue identity and TMDB match.':norm(clean(old.title))!==norm(d.matchedTitle)?'Title mismatch.':((old.type==='movie'||/TV film/i.test(old.title))!==(d.mediaType==='movie'))?'Film/television mismatch.':seen.has(d.mediaType+':'+d.tmdbId)?'Duplicate TMDB identity.':null;
  if(excluded){audit.excludedScreens.push({legacyId:old.id,title:old.title,reason:excluded});continue;}
  seen.add(d.mediaType+':'+d.tmdbId);
  const id=`production:tmdb:${d.mediaType}:${d.tmdbId}`;
  const format=d.mediaType==='movie'?(/TV film/i.test(old.title)?'tv-film':'film'):(/miniseries/i.test(old.title)?'miniseries':'series');
  tables.entity.push({id,kind:'production',label:old.title,slug:old.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')});
  tables.production.push({id,format,release_state:'released'});
  const sid='source:tmdb:'+d.mediaType+':'+d.tmdbId,aid='assertion:screen-import:'+hash(id);
  tables.source_document.push({id:sid,url:d.recordUrl,title:'TMDB — '+d.matchedTitle,source_kind:'production-reference',retrieved_on:d.source.retrievedAt.slice(0,10)});
  tables.assertion.push({id:aid,subject_id:id,predicate:'production-identity',value_text:d.matchedTitle,verification:'reference-reviewed',story_stage:'Cached TMDB identity migration; no new network verification.',spoiler:false});
  tables.evidence.push({assertion_id:aid,source_id:sid,locator:'Cached title, release year and media type',stance:'supports',checked_on:day,scope_note:'Matches legacy identity by title, year when available, and media type. Metadata fetched '+d.source.retrievedAt.slice(0,10)+'. This does not verify literary adaptation or episode coverage.'});
  if(releaseException){const official='source:media-review:life-of-chuck';tables.source_document.push({id:official,url:'https://stephenking.com/works/movie/life-of-chuck.html',title:'Stephen King — The Life of Chuck, premiere and theatrical dates',source_kind:'production-reference',retrieved_on:day});tables.evidence.push({assertion_id:aid,source_id:official,locator:'Released; From the Box: premiere and US release dates',stance:'supports',checked_on:day,scope_note:'Official page identifies Mike Flanagan’s film: September 2024 festival premiere and June 2025 theatrical release. The two catalogue years refer to different releases of the same production.'});}
  tables.screen_metadata.push({production_id:id,tmdb_id:d.tmdbId,media_type:d.mediaType,release_date:d.releaseDate||null,payload:{...d,adaptationId:id,...(releaseException?{releaseNote:'World premiere: 6 September 2024; US theatrical release: June 2025. The cached TMDB release date is a separate release observation.',releaseSource:'https://stephenking.com/works/movie/life-of-chuck.html'}:{})},source_url:d.recordUrl,source_retrieved_on:d.source.retrievedAt.slice(0,10)});
  tables.media_entity_mapping.push({legacy_kind:'production',legacy_id:old.id,entity_id:id,match_basis:'Cached TMDB title / year / media type identity match.',source_url:d.recordUrl});
  for(const [kind,url] of [['poster',d.posterUrl],['backdrop',d.backdropUrl]])if(url?.startsWith('https://image.tmdb.org/'))tables.media_asset.push({id:'media:'+kind+':'+hash(id),entity_id:id,asset_kind:kind,provider:'TMDB',image_url:url,record_url:d.recordUrl,attribution:d.source.attribution,legacy_record_id:old.id,match_basis:'TMDB production identity; remakes separated by TMDB ID and year.',imported_on:day,source_retrieved_on:d.source.retrievedAt.slice(0,10)});
  // Imported attribution is a research lead, never an accepted book relationship.
  const title=old.facts?.originalWorkTitle;
  if(title){const matches=(await db.query('SELECT id FROM catalogue_v2.entity WHERE kind=\'work\'')).rows;const sourceWork=(await read('works')).filter(w=>norm(w.title)===norm(title)&&workIds.has(w.id));const ids=[...new Set(sourceWork.map(w=>workIds.get(w.id)))].filter(id=>matches.some(m=>m.id===id));if(ids.length===1){const a='assertion:screen-source-import:'+hash(id);tables.assertion.push({id:a,subject_id:id,predicate:'screen-source',object_id:ids[0],context_work_id:ids[0],verification:'pending',spoiler:false});tables.evidence.push({assertion_id:a,source_id:sid,locator:'Inherited original-work attribution; awaiting adaptation-source review',stance:'lead',checked_on:day,scope_note:'Title alignment is a research lead, not evidence that this screen production adapts the written work.'});}}
  audit.screens.push({legacyId:old.id,productionId:id,title:old.title,poster:Boolean(d.posterUrl)});
 }
 const routeSlug=x=>x.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const entityRows=(await db.query('SELECT * FROM catalogue_v2.entity')).rows;
 const forms=new Map((await db.query('SELECT id,form FROM catalogue_v2.work')).rows.map(w=>[w.id,w.form]));
 const displayTitle=e=>e.label+(entityRows.filter(x=>x.kind==='work'&&routeSlug(x.label)===routeSlug(e.label)).length>1?' ('+forms.get(e.id)+')':'');
 const redirects=new Map();
 const addRoute=(source,destination,basis)=>{if(source!==destination&&!redirects.has(source))redirects.set(source,{source_path:source,destination,match_basis:basis});};
 for(const old of await read('works')){
  const id=workIds.get(old.id), entity=entityRows.find(e=>e.id===id);
  if(entity)addRoute('/works/'+routeSlug(old.title),'/works/'+routeSlug(displayTitle(entity)),'Reviewed work identity alias; target is v2 only.');
 }
 for(const [section,file,field,kind] of [['characters','characters','name','character'],['places','places','name','place']])for(const old of await read(file)){
  const source='/'+section+'/'+(section==='places'?old.id:routeSlug(old[field]));
  if(['/characters/it','/characters/the-stand','/characters/the-institute'].includes(source))continue;
  const matches=entityRows.filter(e=>e.kind===kind&&norm(e.label)===norm(old[field]));
  const target=matches.length===1?'/'+section+'/'+(section==='places'?matches[0].slug:routeSlug(matches[0].label)):'/'+section+'?q='+encodeURIComponent(old[field])+'#collection';
  addRoute(source,target,matches.length===1?'Exact display-name navigation alias; no profile imported.':'Legacy identity is not in v2; search the current catalogue, do not resurrect a profile.');
 }
 for(const [source,target] of Object.entries({'the-dark-tower-vii-the-dark-tower':'the-dark-tower','the-stand-uncut':'the-stand'}))addRoute('/works/'+source,'/works/'+target,'Explicit edition/series navigation alias.');
 tables.site_redirect.push(...redirects.values());
 await writeFile(new URL('reviewed/supplement-media-import-14.json',root),JSON.stringify({schemaVersion:1,reviewedOn:day,scope:'Explicit imagery and cached screen-identity migration. No legacy literary facts, character profiles or appearances are imported.',tables},null,2)+'\n');
 await writeFile(new URL('reports/media-import-14.json',root),JSON.stringify(audit,null,2)+'\n');
 console.log(JSON.stringify({covers:audit.covers.length,screens:audit.screens.length,excludedScreens:audit.excludedScreens.length,unmatchedCovers:audit.unmatchedCovers.length}));
}finally{await db.close();}
