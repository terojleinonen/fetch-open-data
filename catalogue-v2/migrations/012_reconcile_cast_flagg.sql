SET search_path TO catalogue_v2, public;
-- The current names-only draft briefly introduced a Delain-scoped Flagg.
-- The official Connections guide explicitly identifies him as Randall Flagg.
-- Remove only that draft identity and its draft claim; the reviewed batch now
-- uses the existing identity with separately sourced work-level evidence.
DELETE FROM character_role WHERE appearance_assertion_id LIKE 'assertion:cast24:%'
 OR appearance_assertion_id IN ('assertion:pp02:appearance:todd-bowden','assertion:pp02:appearance:kurt-dussander');
DELETE FROM evidence WHERE assertion_id='assertion:cast24:eyes-of-the-dragon:flagg-delain';
DELETE FROM assertion WHERE id='assertion:cast24:eyes-of-the-dragon:flagg-delain';
DELETE FROM character WHERE id='character:flagg-delain';
DELETE FROM entity WHERE id='character:flagg-delain';
