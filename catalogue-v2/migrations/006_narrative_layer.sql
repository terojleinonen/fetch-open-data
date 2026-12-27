SET search_path TO catalogue_v2, public;
ALTER TABLE character_role ADD COLUMN narrative_layer text NOT NULL DEFAULT 'unclassified' CHECK(narrative_layer IN ('outer-story','embedded-story','mention-only','unclassified'));
