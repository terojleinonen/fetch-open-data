SET search_path TO catalogue_v2, public;
ALTER TABLE assertion ADD CONSTRAINT assertion_subject_context UNIQUE(id,subject_id,context_work_id,predicate);
CREATE TABLE character_role (
 appearance_assertion_id text PRIMARY KEY,
 character_id text NOT NULL REFERENCES character(id),
 work_id text NOT NULL REFERENCES work(id),
 predicate text NOT NULL DEFAULT 'appearance' CHECK(predicate='appearance'),
 role text NOT NULL CHECK(role IN ('primary','supporting','unclassified')),
 editorial_note text NOT NULL CHECK(btrim(editorial_note)<>''),
 reviewed_on date NOT NULL,
 FOREIGN KEY(appearance_assertion_id,character_id,work_id,predicate) REFERENCES assertion(id,subject_id,context_work_id,predicate)
);
