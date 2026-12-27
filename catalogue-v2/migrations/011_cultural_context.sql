SET search_path TO catalogue_v2, public;

-- Cultural origin is sourced context, never physical evidence or a claim that
-- a borrowed figure is a historical person or a separately embodied actor.
ALTER TABLE assertion DROP CONSTRAINT assertion_predicate_check;
ALTER TABLE assertion ADD CONSTRAINT assertion_predicate_check CHECK (predicate IN ('work-identity','publication','authorship','collection-member','appearance','physical-feature','age','occupation','place-appearance','environment-description','place-inspiration','screen-source','production-identity','cultural-context'));
ALTER TABLE assertion ADD CONSTRAINT cultural_context_scope CHECK (predicate <> 'cultural-context' OR (context_work_id IS NOT NULL AND nullif(btrim(value_text),'') IS NOT NULL));
