import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';

export const root=new URL('../',import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,root),'utf8'));
export async function migrate(db){
  const files=(await readdir(new URL('migrations/',root))).filter(file=>/^\d{3}_[a-z_]+\.sql$/.test(file)).sort();
  for(const file of files){
    const sql=await readFile(new URL('migrations/'+file,root),'utf8');
    const id=file.slice(0,-4),sha256=createHash('sha256').update(sql).digest('hex');
    const exists=(await db.query("SELECT to_regclass('catalogue_v2.schema_migration') AS existing")).rows[0].existing;
    const stored=exists?(await db.query('SELECT sha256 FROM catalogue_v2.schema_migration WHERE id=$1',[id])).rows[0]:null;
    if(stored){if(stored.sha256!==sha256)throw Error(`Applied migration ${id} changed; a new migration is required.`);continue;}
    await db.exec(sql);
    await db.query('INSERT INTO catalogue_v2.schema_migration VALUES ($1,$2)',[id,sha256]);
  }
}

const orderedTables=['entity','work','work_identifier','work_version','edition','character','place','production','season','episode','source_document','assertion','evidence','physical_feature','contributor','work_contributor','collection_member','publication_part','name_variant','legacy_mapping','research_task','character_role','media_asset','screen_metadata','media_entity_mapping','site_redirect','media_file'];
async function insert(db,table,row,{preserveDecision=false}={}){
  const columns=Object.keys(row);
  if(!columns.length||columns.some(column=>!/^[a-z_][a-z0-9_]*$/.test(column)))throw Error('Invalid column');
  const result=await db.query(`INSERT INTO catalogue_v2.${table} (${columns.join(',')}) VALUES (${columns.map((_,i)=>'$'+(i+1)).join(',')}) ON CONFLICT DO NOTHING RETURNING 1 AS inserted`,columns.map(column=>row[column]));
  if(!result.rows.length){
    const compared=columns.filter(column=>!preserveDecision||column!=='decision');
    const same=await db.query(`SELECT 1 FROM catalogue_v2.${table} WHERE ${compared.map((column,i)=>`${column} IS NOT DISTINCT FROM $${i+1}`).join(' AND ')}`,compared.map(column=>row[column]));
    if(!same.rows.length)throw Error(`Existing ${table} record differs; create a reviewed migration instead of silently overwriting it.`);
  }
}

export async function loadReviewedPilot(db){
  await loadReviewedBatch(db,'reviewed/pilot.json');
}

export async function loadReviewedBatch(db,path){
  const batch=await read(path),{tables}=batch;
  if(Object.keys(tables).some(table=>!orderedTables.includes(table)))throw Error('Unexpected pilot table');
  // Routing is a materialized navigation view; removed aliases must disappear.
  // Literary assertions and media provenance retain their immutable load rules.
  if(tables.site_redirect)await db.exec('DELETE FROM catalogue_v2.site_redirect');
  for(const table of orderedTables)for(const row of tables[table]||[]){
    const initial={...row};
    if(['work_version','edition'].includes(table))delete initial.assertion_id;
    await insert(db,table,initial);
  }
  for(const table of ['work_version','edition'])for(const row of tables[table]||[])if(row.assertion_id){
    const changed=await db.query(`UPDATE catalogue_v2.${table} SET assertion_id=$2 WHERE id=$1 AND (assertion_id IS NULL OR assertion_id=$2) RETURNING id`,[row.id,row.assertion_id]);
    if(!changed.rows.length)throw Error('Conflicting version/edition source assertion');
  }
  for(const resolution of batch.resolutions||[]){
    await insert(db,'intake_resolution',resolution);
    const decision=await db.query("UPDATE catalogue_v2.intake_observation SET decision='mapped',mapped_entity_id=$2,decision_note=$3 WHERE id=$1 AND (decision='pending' OR (decision='mapped' AND mapped_entity_id=$2 AND decision_note=$3)) RETURNING id",[resolution.observation_id,resolution.work_id,resolution.note]);
    if(!decision.rows.length)throw Error('An existing intake decision requires explicit review before replacement');
  }
  for(const question of batch.openQuestions||[])if(question.intakeId&&question.decision==='needs-research'){
    const decision=await db.query("UPDATE catalogue_v2.intake_observation SET decision='needs-research',decision_note=$2 WHERE id=$1 AND (decision='pending' OR (decision='needs-research' AND decision_note=$2)) RETURNING id",[question.intakeId,question.reason]);
    if(!decision.rows.length)throw Error('An existing research decision requires explicit review before replacement');
  }
}

export async function loadIntake(db){
  const intake=await read('intake/official-index.json');
  await insert(db,'source_document',{id:intake.source.id,url:intake.source.url,title:intake.source.title,source_kind:intake.source.sourceKind,retrieved_on:intake.source.retrievedOn});
  for(const row of intake.records){
    await insert(db,'intake_observation',{id:row.id,source_id:intake.source.id,source_record_url:row.url,observed_title:row.title,observed_type:row.type,observed_date:row.date,observed_date_text:row.dateText,triage:row.triage,decision:'pending'},{preserveDecision:true});
  }
}

export async function bootstrap(db){
  await db.exec('BEGIN');
  try{
    await migrate(db);
    await loadReviewedPilot(db);
    await loadIntake(db);
    for(const file of (await readdir(new URL('reviewed/',root))).filter(file=>file.endsWith('.json')&&file!=='pilot.json').sort())await loadReviewedBatch(db,'reviewed/'+file);
    await db.exec('COMMIT');
  }catch(error){await db.exec('ROLLBACK');throw error;}
}

export async function report(db){
  return {
    scope:'Active website catalogue. Intake observations are not published works; imported media retains separate provenance.',
    coverage:(await db.query('SELECT * FROM catalogue_v2.coverage ORDER BY metric')).rows,
    characterKinds:(await db.query('SELECT character_kind,count(*)::integer AS count FROM catalogue_v2.character_readiness WHERE ready_for_physical_catalogue GROUP BY character_kind ORDER BY character_kind')).rows,
    descriptionDepth:(await db.query(`
      WITH supported_features AS (
        SELECT f.*,pf.category FROM catalogue_v2.accepted_assertion f
        JOIN catalogue_v2.physical_feature pf ON pf.assertion_id=f.id
        WHERE EXISTS (
          SELECT 1 FROM catalogue_v2.accepted_assertion a
          WHERE a.predicate='appearance' AND a.subject_id=f.subject_id
          AND a.context_work_id=f.context_work_id
          AND a.context_version_id IS NOT DISTINCT FROM f.context_version_id
        )
      ), stages AS (
        SELECT subject_id,context_work_id,context_version_id,story_stage,
          count(DISTINCT category)::integer AS categories,
          bool_or(NOT spoiler) AS has_public_feature
        FROM supported_features
        GROUP BY subject_id,context_work_id,context_version_id,story_stage
      ), people AS (
        SELECT subject_id,max(categories) AS categories,bool_or(has_public_feature) AS has_public_feature
        FROM stages GROUP BY subject_id
      )
      SELECT
        count(*) FILTER (WHERE categories=1)::integer AS single_category,
        count(*) FILTER (WHERE categories>1)::integer AS multiple_categories_in_one_stage,
        count(*) FILTER (WHERE NOT has_public_feature)::integer AS protected_traits_only,
        (SELECT count(*)::integer FROM catalogue_v2.character_readiness WHERE NOT ready_for_physical_catalogue) AS awaiting_physical_evidence
      FROM people
    `)).rows[0],
    placeKinds:(await db.query('SELECT place_kind,count(*)::integer AS count FROM catalogue_v2.place_readiness WHERE ready_for_place_catalogue GROUP BY place_kind ORDER BY place_kind')).rows,
    placesAwaitingEnvironmentEvidence:(await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.place_readiness WHERE NOT ready_for_place_catalogue')).rows[0].count,
    castCoverage:(await db.query(`SELECT e.label,count(DISTINCT r.character_id)::int AS characters,count(DISTINCT r.character_id) FILTER(WHERE r.role='primary')::int AS primary_characters,count(DISTINCT r.character_id) FILTER(WHERE r.role='supporting')::int AS supporting_characters,count(DISTINCT r.character_id) FILTER(WHERE r.narrative_layer='embedded-story')::int AS embedded_characters FROM catalogue_v2.character_role r JOIN catalogue_v2.accepted_assertion a ON a.id=r.appearance_assertion_id JOIN catalogue_v2.entity e ON e.id=r.work_id GROUP BY e.label ORDER BY e.label`)).rows,
    literaryAppearances:(await db.query(`SELECT count(*)::integer AS count FROM (
      SELECT DISTINCT subject_id,context_work_id,context_version_id
      FROM catalogue_v2.accepted_assertion WHERE predicate='appearance'
    ) appearances`)).rows[0].count,
    intake:(await db.query('SELECT triage,count(*)::integer AS count FROM catalogue_v2.intake_observation GROUP BY triage ORDER BY triage')).rows,
    legacyMappings:(await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.legacy_mapping')).rows[0].count,
    bibliographyDecisions:(await db.query('SELECT relation,count(*)::integer AS count FROM catalogue_v2.intake_resolution GROUP BY relation ORDER BY relation')).rows,
    workForms:(await db.query('SELECT form,count(*)::integer AS count FROM catalogue_v2.work GROUP BY form ORDER BY form')).rows,
    intakeDecisions:(await db.query('SELECT decision,count(*)::integer AS count FROM catalogue_v2.intake_observation GROUP BY decision ORDER BY decision')).rows,
    collectionLinks:(await db.query('SELECT count(*)::integer AS count FROM catalogue_v2.collection_member')).rows[0].count,
    researchTasks:(await db.query('SELECT reason,count(*)::integer AS count FROM catalogue_v2.research_task WHERE status=\'pending\' GROUP BY reason ORDER BY reason')).rows,
  };
}
