import {createHash} from 'node:crypto';
const digest=value=>createHash('sha256').update(value).digest('hex').slice(0,24);
const unique=values=>[...new Set(values)];
const projectYears={Beachworld:1985,General:1997,'The Eyes of the Dragon':1987,'The Mist':1980,'The Reach':1985,'The Talisman':1984,'The Pit and the Pendulum':1961,'The Undead':1963};

/** Structural changes only. Existing review decisions are retained, never inferred from a score. */
export function cleanCatalogue(input){
 const data=structuredClone(input),changes=[];
 const aliases=data['work-id-aliases.json'];
 const canonical=id=>{const seen=new Set();while(aliases[id]){if(seen.has(id))throw Error('Cyclic work alias');seen.add(id);id=aliases[id];}return id;};
 const log=(kind,id,before,after)=>{if(JSON.stringify(before)!==JSON.stringify(after))changes.push({kind,id,before,after});};
 const originalWorks=data['works.json'];
 const byId=new Map(originalWorks.map(w=>[w.id,w]));
 for(const [old,target] of Object.entries(aliases)){
  if(!byId.has(canonical(target)))throw Error(`Missing canonical work ${target}`);
  if(byId.has(old)&&byId.get(old).title.toLowerCase()!==byId.get(canonical(target)).title.toLowerCase())throw Error(`Unsafe alias with different titles: ${old}`);
 }
 data['works.json']=originalWorks.filter(w=>{if(aliases[w.id]){log('retire-duplicate',w.id,w.id,canonical(w.id));return false;}return true;});
 const reviews=data['book-editorial.json'].records;
 for(const w of data['works.json']){
  const review=reviews[w.id]?.publication;
  const migratedCorrection=!w.publicationReview&&projectYears[w.title]!==undefined;
  const year=review?.year??(migratedCorrection?projectYears[w.title]:w.year);
  if(w.year!==year){w.legacyYear??=w.year;log('publication-year',w.id,w.year,year);w.year=year;}
  w.publicationReview=review?{status:review.status,recordId:w.id,sourceFile:'book-editorial.json'}:w.publicationReview||{status:migratedCorrection?'migrated-correction':'unreviewed',...(migratedCorrection?{note:'Existing project date correction moved from code; not reverified during cleanup.'}:{})};
 }
 // Preserve legacyWorkIds and the alias ledger as historical mappings; canonicalize active FKs.
 const visitRefs=(x,path)=>{
  if(Array.isArray(x))return x.forEach((v,i)=>visitRefs(v,`${path}[${i}]`));
  if(!x||typeof x!=='object')return;
  for(const [key,value] of Object.entries(x)){
   if(['workId','containerWorkId','originalWorkId'].includes(key)&&typeof value==='string'&&aliases[value]){log('work-reference',`${path}.${key}`,value,canonical(value));x[key]=canonical(value);}
   else visitRefs(value,`${path}.${key}`);
  }
 };
 for(const [file,value] of Object.entries(data))if(file!=='work-id-aliases.json')visitRefs(value,file);
 const cleanSources=x=>{
  if(Array.isArray(x))return x.forEach(cleanSources);
  if(!x||typeof x!=='object')return;
  if(Array.isArray(x.sources)){const seen=new Set();x.sources=x.sources.filter(s=>{const key=JSON.stringify({...s,sourceRef:undefined});if(seen.has(key))return false;seen.add(key);return true;});}
  Object.values(x).forEach(cleanSources);
 };
 Object.values(data).forEach(cleanSources);
 for(const [file,records] of [['works.json',data['works.json']],['characters.json',data['characters.json']],['adaptations.json',data['adaptations.json']],['places.json',data['places.json']]]){
  for(const record of records){
   const partial=file==='works.json'?!!reviews[record.id]:file==='characters.json'?data['character-claims.json'].characters[record.id]?.editorialStatus==='secondary-verified':file==='adaptations.json'?!!data['screen-details.json'].records[record.id]:false;
   if(record.status!==undefined){log('record-workflow',`${file}:${record.id}`,record.status,'published');delete record.status;}
   record.recordStatus??='published';record.reviewStatus??=partial?'partial':'pending';
  }
 }
 for(const record of Object.values(data['antagonist-status.json'].characters)){
  if(record.status==='candidate'&&record.isAntagonist===false){log('unresolved-role',record.characterId,false,null);record.isAntagonist=null;}
  record.classification=record.isAntagonist===null?'unresolved':record.isAntagonist?'antagonist':'not-assigned';
 }
 for(const a of data['adaptations.json']){
  const episode=a.title.match(/\((.+) episode\)/i);
  a.format??=episode?'episode':a.type==='movie'?'film':'television';
  if(episode){a.parentSeriesTitle??=episode[1];a.parentRelationshipStatus??='needs-review';}
 }
 for(const place of data['places.json'])place.coordinateSystem=place.x!==undefined?'schematic':'unmapped';
 // Source identity is URL + source revision. Confidence and verification stay on claims.
 const registry={schemaVersion:1,policy:'Sources identify documents. Registration does not verify any claim. Inline license, attribution, notes and verification scope are retained.',records:{}};
 const register=x=>{
  if(Array.isArray(x))return x.forEach(register);
  if(!x||typeof x!=='object')return;
  const raw=x.url||x.sourceUrl;
  if(typeof raw==='string'&&/^https?:\/\//.test(raw)){
   const url=new URL(raw).href,id=`source:${digest(url+'|'+(x.revisionId??''))}`;
   x.sourceRef=id;
   const record=registry.records[id]??={id,url,...(x.revisionId?{revisionId:x.revisionId}:{}),providers:[],titles:[],retrievedAt:[],licenseNotices:[]};
   const provider=x.provider||x.name||(typeof x.source==='string'?x.source:undefined);
   if(provider)record.providers=unique([...record.providers,provider]);
   if(x.sourceTitle)record.titles=unique([...record.titles,x.sourceTitle]);
   if(x.retrievedAt)record.retrievedAt=unique([...record.retrievedAt,x.retrievedAt]);
   if(x.license||x.licenseUrl||x.attribution){const notice=Object.fromEntries(['license','licenseUrl','attribution','changes'].filter(k=>x[k]).map(k=>[k,x[k]]));if(!record.licenseNotices.some(n=>JSON.stringify(n)===JSON.stringify(notice)))record.licenseNotices.push(notice);}
  }
  for(const [key,value] of Object.entries(x))if(key!=='sourceRef')register(value);
 };
 delete data['sources.json'];delete data['review-queue.json'];
 Object.values(data).forEach(register);
 for(const record of Object.values(registry.records)){
  record.providers.sort();record.titles.sort();record.retrievedAt.sort();
  record.licenseNotices.sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
 }
 registry.records=Object.fromEntries(Object.entries(registry.records).sort(([a],[b])=>a.localeCompare(b)));
 data['sources.json']=registry;
 for(const file of ['institute-cast.json','it-cast.json','stand-cast.json']){
  const document=data[file],local=new Map((document?.sources||[]).map(s=>[s.id,s.sourceRef]));
  const attach=x=>{if(Array.isArray(x))return x.forEach(attach);if(!x||typeof x!=='object')return;if(x.sourceId&&local.get(x.sourceId))x.sourceRef=local.get(x.sourceId);Object.values(x).forEach(attach);};
  attach(document);
 }
 for(const profile of Object.values(data['character-claims.json'].characters)){
  for(const claim of profile.claims)claim.id??=`claim:${digest(JSON.stringify([profile.characterId,claim.predicate,claim.workId,claim.value,claim.url,claim.revisionId]))}`;
 }
 for(const edge of data['character-appearances.json']){
  const claims=(data['character-claims.json'].characters[edge.characterId]?.claims||[]).filter(c=>c.predicate==='appearsIn'&&canonical(c.workId)===edge.workId);
  edge.claimIds=unique(claims.map(c=>c.id));
  edge.sourceRefs=unique([...(edge.sources||[]).map(s=>s.sourceRef),...claims.map(c=>c.sourceRef)].filter(Boolean));
  edge.reviewStatus??=edge.status==='proposed'?'pending':'reference-reviewed';
  edge.evidenceCoverage=edge.sources?.length?'relationship-reference':claims.length?'imported-claim':'missing';
  if(edge.confidence!==undefined)edge.confidenceMeaning='Legacy import/reference score; not a calibrated probability.';
 }
 const pending=[];
 const queue=(type,id,reason,extra={})=>pending.push({id:`review:${digest(type+'|'+id+'|'+reason)}`,entityType:type,entityId:id,reason,status:'pending',...extra});
 for(const w of data['works.json'])if(w.publicationReview.status!=='source-checked')queue('work',w.id,'publication-date-needs-review');
 for(const c of data['characters.json'])if(c.characterType==='unknown')queue('character',c.id,'entity-type-not-established');
 for(const role of Object.values(data['antagonist-status.json'].characters))if(role.isAntagonist===null)queue('character',role.characterId,'antagonist-role-unresolved');
 for(const a of data['character-appearances.json'])if(a.reviewStatus==='pending'||!a.sourceRefs.length)queue('appearance',a.id,a.reviewStatus==='pending'?'appearance-unverified':'relationship-source-missing',{characterId:a.characterId,workId:a.workId});
 for(const role of data['character-roles.json']){role.reviewStatus??='pending';if(role.reviewStatus==='pending')queue('role',role.id,'work-specific-role-unverified',{characterId:role.characterId,workId:role.workId});}
 for(const a of data['adaptations.json'])if(a.format==='episode'&&a.parentRelationshipStatus==='needs-review')queue('adaptation',a.id,'episode-parent-needs-review');
 data['review-queue.json']={schemaVersion:1,policy:'Pending work is preserved; no new factual verification is implied by structural cleanup.',records:pending};
 validateCatalogue(data);
 return {data,changes};
}

export function validateCatalogue(data){
 const works=data['works.json'],chars=data['characters.json'],screen=data['adaptations.json'];
 const ids=rows=>{const values=rows.map(r=>r.id);if(new Set(values).size!==values.length)throw Error('Duplicate IDs');return new Set(values);};
 const wi=ids(works),ci=ids(chars);ids(screen);ids(data['editions.json']);
 const slug=value=>value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 for(const [label,rows,field] of [['work',works,'title'],['character',chars,'name'],['adaptation',screen,'title']]){
  const routes=rows.map(r=>slug(r[field]));if(new Set(routes).size!==routes.length)throw Error(`Conflicting ${label} routes require explicit identity review`);
 }
 const aliases=data['work-id-aliases.json'];
 for(const [old,target] of Object.entries(aliases)){if(wi.has(old)||!wi.has(target))throw Error('Alias must resolve directly to one canonical work');}
 for(const file of ['character-appearances.json','character-roles.json'])for(const r of data[file])if(!wi.has(r.workId)||!ci.has(r.characterId))throw Error(`Orphan in ${file}`);
 for(const r of data['editions.json'])if(!wi.has(r.workId))throw Error('Orphan edition');
 for(const r of data['character-names.json'])if(!ci.has(r.characterId))throw Error('Orphan name');
 const claimIndex=new Map();
 for(const [id,profile] of Object.entries(data['character-claims.json'].characters)){
  if(!ci.has(id)||profile.characterId!==id)throw Error('Orphan character profile');
  for(const claim of profile.claims){
   if(!claim.id||claimIndex.has(claim.id))throw Error('Duplicate/missing claim ID');
   if(claim.workId&&!wi.has(claim.workId))throw Error('Orphan claim work');
   claimIndex.set(claim.id,{characterId:id,claim});
  }
 }
 for(const edge of data['character-appearances.json'])for(const id of edge.claimIds){const match=claimIndex.get(id);if(!match||match.characterId!==edge.characterId||match.claim.workId!==edge.workId||match.claim.predicate!=='appearsIn')throw Error('Appearance claim belongs to a different relationship');}
 for(const [id,r] of Object.entries(data['book-editorial.json'].records))if(!wi.has(id)||works.find(w=>w.id===id).year!==r.publication.year)throw Error('Publication ledger differs from published year');
 for(const [id,r] of Object.entries(data['collection-membership.json'])){
  if(!wi.has(id))throw Error('Orphan collection');for(const item of r.items)if(item.workId&&!wi.has(item.workId))throw Error('Orphan collection member');
 }
 const pairs=data['character-appearances.json'].map(a=>a.characterId+'|'+a.workId);if(new Set(pairs).size!==pairs.length)throw Error('Duplicate appearance');
 const sources=data['sources.json'].records;
 const refs=x=>{
  if(Array.isArray(x))return x.forEach(refs);
  if(!x||typeof x!=='object')return;
  for(const [key,value] of Object.entries(x)){
   if(key==='sourceRef'&&value&&!sources[value])throw Error(`Orphan source ${value}`);
   if(key==='sourceRefs'){for(const id of value)if(!sources[id])throw Error(`Orphan source ${id}`);}
   else refs(value);
  }
 };
 for(const [file,value] of Object.entries(data))if(file!=='sources.json')refs(value);
 for(const file of ['works.json','characters.json','adaptations.json','places.json'])for(const record of data[file])if(record.recordStatus!=='published'||!['partial','pending','reviewed'].includes(record.reviewStatus))throw Error('Ambiguous publication/review status');
 for(const r of Object.values(data['antagonist-status.json'].characters))if(r.status==='candidate'&&r.isAntagonist!==null)throw Error('Unreviewed role must not be false');
 return {works:works.length,characters:chars.length,places:data['places.json'].length,adaptations:screen.length,appearances:data['character-appearances.json'].length,sources:Object.keys(sources).length,pendingReviews:data['review-queue.json'].records.length};
}
