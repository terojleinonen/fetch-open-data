SET search_path TO catalogue_v2, public;

-- Narrow the claim to what the public source actually names. Do not infer
-- which precise printing replaces or co-publishes the two introductions.
UPDATE collection_member
SET scope_note='Present in at least one source-described printing. The source lists an essay in the synopsis and names a new introduction in a printing caption. Co-occurrence, replacement and exact editions remain unverified.'
WHERE collection_id='work:collection:bachman-books'
AND member_id IN ('work:essay:why-i-was-bachman','work:essay:the-importance-of-being-bachman')
AND scope_note='Present in at least one described printing of The Bachman Books. The two introductions belong to different printings; this does not assert that both occur in one edition. Exact edition verification remains open.';

UPDATE evidence e
SET scope_note='Present in at least one source-described printing. The source lists an essay in the synopsis and names a new introduction in a printing caption. Co-occurrence, replacement and exact editions remain unverified.'
FROM assertion a
WHERE e.assertion_id=a.id AND a.subject_id='work:collection:bachman-books'
AND a.predicate='collection-member'
AND a.object_id IN ('work:essay:why-i-was-bachman','work:essay:the-importance-of-being-bachman')
AND e.scope_note='Present in at least one described printing of The Bachman Books. The two introductions belong to different printings; this does not assert that both occur in one edition. Exact edition verification remains open.';
