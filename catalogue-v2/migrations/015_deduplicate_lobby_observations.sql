SET search_path TO catalogue_v2, public;

DO $$
DECLARE duplicate_ids text[] := ARRAY[
  'assertion:character-evidence:frank-macintosh:height',
  'assertion:character-evidence:frank-macintosh:hair',
  'assertion:character-evidence:frank-macintosh:clothing',
  'assertion:character-evidence:paulie-logan:height',
  'assertion:character-evidence:paulie-logan:glasses',
  'assertion:character-evidence:paulie-logan:clothing'
];
BEGIN
  DELETE FROM physical_feature WHERE assertion_id = ANY(duplicate_ids);
  DELETE FROM evidence WHERE assertion_id = ANY(duplicate_ids);
  DELETE FROM assertion WHERE id = ANY(duplicate_ids) AND predicate = 'physical-feature';
END $$;
