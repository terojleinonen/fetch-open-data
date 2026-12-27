SET search_path TO catalogue_v2, public;

ALTER TABLE assertion DROP CONSTRAINT assertion_predicate_check;
ALTER TABLE assertion ADD CONSTRAINT assertion_predicate_check CHECK (
  predicate IN ('work-identity','publication','authorship','collection-member','appearance','physical-feature','age','occupation','place-appearance','environment-description','place-inspiration','screen-source','production-identity','cultural-context','character-alias')
);
ALTER TABLE assertion ADD CONSTRAINT character_alias_scope CHECK (
  predicate <> 'character-alias' OR
  (context_work_id IS NOT NULL AND object_id IS NULL AND nullif(btrim(value_text),'') IS NOT NULL)
);
