-- A separate namespace: this migration never touches the existing website data.
CREATE SCHEMA catalogue_v2;
SET search_path TO catalogue_v2, public;
CREATE TABLE schema_migration (id text PRIMARY KEY, sha256 text NOT NULL);

CREATE TABLE entity (
  id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('work','character','place','production','episode')),
  label text NOT NULL CHECK (btrim(label) <> ''),
  slug text NOT NULL CHECK (btrim(slug) <> ''),
  UNIQUE (kind, slug),
  UNIQUE (id, kind)
);

CREATE TABLE work (
  id text PRIMARY KEY,
  entity_kind text NOT NULL DEFAULT 'work' CHECK (entity_kind = 'work'),
  form text NOT NULL CHECK (form IN ('novel','novella','short-story','collection','anthology','essay','poem','screenplay','teleplay','nonfiction','comic','speech','interview','other','unclassified')),
  publication_state text NOT NULL DEFAULT 'unverified' CHECK (publication_state IN ('published','forthcoming','unpublished','unverified')),
  FOREIGN KEY (id, entity_kind) REFERENCES entity(id, kind)
);
-- A revision is a version of a work, not an edition or a second work by default.
CREATE TABLE work_version (
  id text PRIMARY KEY,
  work_id text NOT NULL REFERENCES work(id),
  label text NOT NULL,
  version_kind text NOT NULL CHECK (version_kind IN ('original','revision','translation','unverified')),
  UNIQUE (id, work_id)
);
CREATE TABLE work_identifier (
  namespace text NOT NULL,
  value text NOT NULL,
  work_id text NOT NULL REFERENCES work(id),
  PRIMARY KEY (namespace, value)
);
CREATE TABLE name_variant (
  entity_id text NOT NULL REFERENCES entity(id),
  name text NOT NULL,
  context_work_id text REFERENCES work(id),
  note text NOT NULL
);
CREATE TABLE edition (
  id text PRIMARY KEY,
  version_id text NOT NULL REFERENCES work_version(id),
  isbn text,
  publisher text,
  publication_year integer CHECK (publication_year BETWEEN 1800 AND 2200),
  binding text
);

CREATE TABLE character (
  id text PRIMARY KEY,
  entity_kind text NOT NULL DEFAULT 'character' CHECK (entity_kind = 'character'),
  character_kind text NOT NULL CHECK (character_kind IN ('human','animal','object','supernatural','collective','unknown')),
  FOREIGN KEY (id, entity_kind) REFERENCES entity(id, kind)
);
CREATE TABLE place (
  id text PRIMARY KEY,
  entity_kind text NOT NULL DEFAULT 'place' CHECK (entity_kind = 'place'),
  place_kind text NOT NULL CHECK (place_kind IN ('fictional','real','unresolved')),
  FOREIGN KEY (id, entity_kind) REFERENCES entity(id, kind)
);
-- Screen productions and episodes have their own identities; they are never works.
CREATE TABLE production (
  id text PRIMARY KEY,
  entity_kind text NOT NULL DEFAULT 'production' CHECK (entity_kind = 'production'),
  format text NOT NULL CHECK (format IN ('film','tv-film','series','miniseries','short-film','other')),
  release_state text NOT NULL DEFAULT 'unverified' CHECK (release_state IN ('released','announced','in-development','cancelled','unverified')),
  FOREIGN KEY (id, entity_kind) REFERENCES entity(id, kind),
  UNIQUE (id, format)
);
CREATE TABLE season (
  id text PRIMARY KEY,
  production_id text NOT NULL REFERENCES production(id),
  production_format text NOT NULL CHECK (production_format IN ('series','miniseries')),
  season_number integer NOT NULL CHECK (season_number >= 0),
  UNIQUE (production_id, season_number),
  UNIQUE (id, production_id),
  FOREIGN KEY (production_id, production_format) REFERENCES production(id, format)
);
CREATE TABLE episode (
  id text PRIMARY KEY,
  entity_kind text NOT NULL DEFAULT 'episode' CHECK (entity_kind = 'episode'),
  production_id text NOT NULL REFERENCES production(id),
  production_format text NOT NULL CHECK (production_format IN ('series','miniseries')),
  season_id text,
  episode_number integer CHECK (episode_number > 0),
  FOREIGN KEY (id, entity_kind) REFERENCES entity(id, kind),
  FOREIGN KEY (production_id, production_format) REFERENCES production(id, format),
  FOREIGN KEY (season_id, production_id) REFERENCES season(id, production_id),
  UNIQUE (season_id, episode_number)
);

CREATE TABLE source_document (
  id text PRIMARY KEY,
  url text NOT NULL CHECK (url ~ '^https?://'),
  revision_key text NOT NULL DEFAULT '',
  title text NOT NULL,
  source_kind text NOT NULL CHECK (source_kind IN ('primary-text','official-reference','publisher','secondary-reference','community','production-reference')),
  retrieved_on date NOT NULL,
  license_notice text,
  attribution text,
  UNIQUE (url, revision_key)
);

-- Every fact/relation is a scoped assertion. Sources do not have a truth score.
CREATE TABLE assertion (
  id text PRIMARY KEY,
  subject_id text NOT NULL REFERENCES entity(id),
  predicate text NOT NULL CHECK (predicate IN ('work-identity','publication','authorship','collection-member','appearance','physical-feature','age','occupation','place-appearance','environment-description','place-inspiration','screen-source','production-identity')),
  object_id text REFERENCES entity(id),
  value_text text,
  context_work_id text REFERENCES work(id),
  context_version_id text,
  story_stage text,
  verification text NOT NULL DEFAULT 'pending' CHECK (verification IN ('pending','reference-reviewed','primary-verified','disputed','rejected')),
  spoiler boolean NOT NULL DEFAULT false,
  FOREIGN KEY (context_version_id, context_work_id) REFERENCES work_version(id, work_id),
  CHECK (context_version_id IS NULL OR context_work_id IS NOT NULL),
  CHECK (object_id IS NOT NULL OR nullif(btrim(value_text),'') IS NOT NULL),
  CHECK (predicate NOT IN ('appearance','place-appearance') OR (object_id IS NOT NULL AND context_work_id IS NOT NULL AND object_id = context_work_id)),
  CHECK (predicate <> 'physical-feature' OR (context_work_id IS NOT NULL AND nullif(btrim(story_stage),'') IS NOT NULL AND nullif(btrim(value_text),'') IS NOT NULL)),
  CHECK (predicate <> 'environment-description' OR (context_work_id IS NOT NULL AND nullif(btrim(value_text),'') IS NOT NULL)),
  UNIQUE (id, predicate)
);
CREATE TABLE evidence (
  assertion_id text NOT NULL REFERENCES assertion(id),
  source_id text NOT NULL REFERENCES source_document(id),
  locator text NOT NULL CHECK (btrim(locator) <> ''),
  stance text NOT NULL CHECK (stance IN ('supports','contradicts','lead')),
  checked_on date NOT NULL,
  scope_note text NOT NULL CHECK (btrim(scope_note) <> ''),
  edition_id text REFERENCES edition(id),
  PRIMARY KEY (assertion_id, source_id, locator)
);
CREATE TABLE physical_feature (
  assertion_id text PRIMARY KEY,
  predicate text NOT NULL DEFAULT 'physical-feature' CHECK (predicate = 'physical-feature'),
  category text NOT NULL CHECK (category IN ('build','height','hair','eyes','skin','face','markings','clothing','species','object-form','other-visible')),
  FOREIGN KEY (assertion_id, predicate) REFERENCES assertion(id, predicate)
);

CREATE TABLE contributor (
  id text PRIMARY KEY,
  name text NOT NULL CHECK (btrim(name) <> '')
);
CREATE TABLE work_contributor (
  work_id text NOT NULL REFERENCES work(id),
  contributor_id text NOT NULL REFERENCES contributor(id),
  role text NOT NULL CHECK (role IN ('author','coauthor','editor','translator','illustrator')),
  credit_name text NOT NULL,
  assertion_id text NOT NULL REFERENCES assertion(id),
  PRIMARY KEY (work_id, contributor_id, role)
);
CREATE TABLE collection_member (
  collection_id text NOT NULL REFERENCES work(id),
  member_id text NOT NULL REFERENCES work(id),
  ordinal integer CHECK (ordinal > 0),
  assertion_id text NOT NULL REFERENCES assertion(id),
  PRIMARY KEY (collection_id, member_id),
  CHECK (collection_id <> member_id)
);

-- Import observations never become publishable facts just by being imported.
CREATE TABLE intake_observation (
  id text PRIMARY KEY,
  source_id text NOT NULL REFERENCES source_document(id),
  source_record_url text NOT NULL,
  observed_title text NOT NULL,
  observed_type text NOT NULL,
  observed_date text,
  observed_date_text text,
  triage text NOT NULL CHECK (triage IN ('literary-candidate','screen-candidate','edition-or-audio-review','container-or-other-review')),
  decision text NOT NULL DEFAULT 'pending' CHECK (decision IN ('pending','mapped','excluded','needs-research')),
  mapped_entity_id text REFERENCES entity(id),
  decision_note text,
  CHECK (decision <> 'mapped' OR mapped_entity_id IS NOT NULL),
  CHECK (decision = 'pending' OR nullif(btrim(decision_note),'') IS NOT NULL)
);
CREATE TABLE legacy_mapping (
  legacy_kind text NOT NULL,
  legacy_id text NOT NULL,
  entity_id text NOT NULL REFERENCES entity(id),
  decision_note text NOT NULL,
  PRIMARY KEY (legacy_kind, legacy_id)
);

-- A checked label alone is insufficient: accepted claims need supporting evidence.
-- Community imports remain research leads until a stronger source is attached.
CREATE VIEW accepted_assertion AS
SELECT a.* FROM assertion a
WHERE a.verification IN ('reference-reviewed','primary-verified')
AND NOT EXISTS (SELECT 1 FROM evidence conflict WHERE conflict.assertion_id=a.id AND conflict.stance='contradicts')
AND EXISTS (
  SELECT 1 FROM evidence e JOIN source_document s ON s.id = e.source_id
  WHERE e.assertion_id = a.id AND e.stance = 'supports'
  AND s.source_kind <> 'community'
  AND (a.verification <> 'primary-verified' OR (s.source_kind = 'primary-text' AND EXISTS (
    SELECT 1 FROM edition ed JOIN work_version v ON v.id=ed.version_id
    WHERE ed.id=e.edition_id AND v.work_id=coalesce(a.context_work_id,a.subject_id)
      AND (a.context_version_id IS NULL OR a.context_version_id=v.id)
  )))
);

CREATE VIEW character_readiness AS
SELECT e.id, e.label, c.character_kind,
  EXISTS (
    SELECT 1 FROM accepted_assertion a
    JOIN accepted_assertion f ON f.subject_id = a.subject_id AND f.context_work_id = a.context_work_id
    JOIN physical_feature pf ON pf.assertion_id = f.id
    WHERE a.subject_id = c.id AND a.predicate = 'appearance'
      AND f.predicate = 'physical-feature'
      AND f.context_version_id IS NOT DISTINCT FROM a.context_version_id
  ) AS ready_for_physical_catalogue
FROM character c JOIN entity e ON e.id = c.id;

CREATE VIEW place_readiness AS
SELECT e.id, e.label, p.place_kind,
  EXISTS (
    SELECT 1 FROM accepted_assertion a JOIN accepted_assertion d
      ON d.subject_id = a.subject_id AND d.context_work_id = a.context_work_id
    WHERE a.subject_id = p.id AND a.predicate = 'place-appearance'
      AND d.predicate = 'environment-description'
      AND d.context_version_id IS NOT DISTINCT FROM a.context_version_id
  ) AS ready_for_place_catalogue
FROM place p JOIN entity e ON e.id = p.id;

CREATE VIEW coverage AS
SELECT 'character-with-physical-evidence' AS metric, count(*)::integer AS count FROM character_readiness WHERE ready_for_physical_catalogue
UNION ALL SELECT 'place-with-environment-and-work', count(*)::integer FROM place_readiness WHERE ready_for_place_catalogue
UNION ALL SELECT 'literary-work-identity', count(DISTINCT w.id)::integer FROM work w JOIN accepted_assertion a ON a.subject_id=w.id AND a.predicate='work-identity'
UNION ALL SELECT 'pending-intake-observation', count(*)::integer FROM intake_observation WHERE decision='pending';
