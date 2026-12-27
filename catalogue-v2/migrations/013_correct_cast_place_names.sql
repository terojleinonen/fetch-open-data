SET search_path TO catalogue_v2, public;

-- Replace two provisional identities whose labels treated towns as surnames.
DELETE FROM character_role WHERE appearance_assertion_id IN (
  'assertion:cast70:herman-wouk-is-still-alive:brenda-sanford',
  'assertion:cast70:herman-wouk-is-still-alive:jasmine-berwick'
);
DELETE FROM evidence WHERE assertion_id IN (
  'assertion:cast70:herman-wouk-is-still-alive:brenda-sanford',
  'assertion:cast70:herman-wouk-is-still-alive:jasmine-berwick'
);
DELETE FROM assertion WHERE id IN (
  'assertion:cast70:herman-wouk-is-still-alive:brenda-sanford',
  'assertion:cast70:herman-wouk-is-still-alive:jasmine-berwick'
);
DELETE FROM character WHERE id IN ('character:brenda-sanford', 'character:jasmine-berwick');
DELETE FROM entity WHERE id IN ('character:brenda-sanford', 'character:jasmine-berwick');
