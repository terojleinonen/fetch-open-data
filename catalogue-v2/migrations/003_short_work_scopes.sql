SET search_path TO catalogue_v2, public;

ALTER TABLE work DROP CONSTRAINT work_form_check;
ALTER TABLE work ADD CONSTRAINT work_form_check CHECK (form IN ('novel','novella','short-story','collection','anthology','essay','poem','screenplay','teleplay','play','nonfiction','comic','speech','interview','other','unclassified'));

-- A work-level membership is existential, not a promise about every edition.
ALTER TABLE collection_member ADD COLUMN container_version_id text;
ALTER TABLE collection_member ADD COLUMN member_version_id text;
ALTER TABLE collection_member ADD COLUMN scope_note text NOT NULL DEFAULT 'Membership named by the source; edition, text version and printed reading order remain unverified.' CHECK (btrim(scope_note) <> '');
ALTER TABLE collection_member ADD CONSTRAINT collection_container_version FOREIGN KEY(container_version_id,collection_id) REFERENCES work_version(id,work_id);
ALTER TABLE collection_member ADD CONSTRAINT collection_member_version FOREIGN KEY(member_version_id,member_id) REFERENCES work_version(id,work_id);

CREATE TABLE research_task (
  id text PRIMARY KEY,
  entity_id text REFERENCES entity(id),
  observation_id text REFERENCES intake_observation(id),
  reason text NOT NULL,
  detail text NOT NULL CHECK (btrim(detail) <> ''),
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','resolved')),
  source_id text REFERENCES source_document(id),
  resolution_assertion_id text REFERENCES assertion(id),
  CHECK (status <> 'resolved' OR resolution_assertion_id IS NOT NULL)
);
