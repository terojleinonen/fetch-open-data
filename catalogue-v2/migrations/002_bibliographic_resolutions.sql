SET search_path TO catalogue_v2, public;

ALTER TABLE work_version ADD COLUMN assertion_id text REFERENCES assertion(id);
ALTER TABLE edition ADD COLUMN assertion_id text REFERENCES assertion(id);
ALTER TABLE edition ADD CONSTRAINT edition_version_identity UNIQUE(id, version_id);
CREATE UNIQUE INDEX name_variant_identity ON name_variant(entity_id,name,coalesce(context_work_id,''));
ALTER TABLE work_contributor DROP CONSTRAINT work_contributor_role_check;
ALTER TABLE work_contributor ADD CONSTRAINT work_contributor_role_check CHECK (role IN ('author','coauthor','editor','translator','illustrator','contributor','photographer'));

-- Serial instalments are publication parts, not six extra novel identities.
CREATE TABLE publication_part (
  id text PRIMARY KEY,
  version_id text NOT NULL REFERENCES work_version(id),
  ordinal integer NOT NULL CHECK (ordinal > 0),
  title text NOT NULL CHECK (btrim(title) <> ''),
  assertion_id text NOT NULL REFERENCES assertion(id),
  UNIQUE (version_id, ordinal),
  UNIQUE (id, version_id)
);

-- One auditable resolution for each imported bibliography observation.
CREATE TABLE intake_resolution (
  observation_id text PRIMARY KEY REFERENCES intake_observation(id),
  relation text NOT NULL CHECK (relation IN ('work-identity','text-version','edition','serial-part')),
  work_id text NOT NULL REFERENCES work(id),
  version_id text,
  edition_id text,
  part_id text,
  assertion_id text NOT NULL REFERENCES assertion(id),
  reviewed_on date NOT NULL,
  note text NOT NULL CHECK (btrim(note) <> ''),
  FOREIGN KEY (version_id, work_id) REFERENCES work_version(id, work_id),
  FOREIGN KEY (edition_id, version_id) REFERENCES edition(id, version_id),
  FOREIGN KEY (part_id, version_id) REFERENCES publication_part(id, version_id),
  CHECK (relation <> 'text-version' OR version_id IS NOT NULL),
  CHECK (relation <> 'edition' OR (edition_id IS NOT NULL AND version_id IS NOT NULL)),
  CHECK (relation <> 'serial-part' OR (part_id IS NOT NULL AND version_id IS NOT NULL)),
  CHECK (relation = 'edition' OR edition_id IS NULL),
  CHECK (relation = 'serial-part' OR part_id IS NULL)
);
