"""Frozen partial literary cast review, 2026-11-14; no adaptation appearances."""
import json
from pathlib import Path
r = Path(__file__).resolve().parents[1]
filename = 'supplement-salems-lot-cast-12.json'
docs = [json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name != filename]
sources = {x['url']: x['id'] for d in docs for x in d['tables'].get('source_document', [])}
w = 'work:novel:salems-lot'
s = sources['https://stephenking.com/works/novel/salems-lot.html']
ps = sources['https://penguinrandomhouselibrary.com/book/?isbn=9780385528221']
t = {k: [] for k in ['entity', 'character', 'place', 'assertion', 'evidence', 'physical_feature', 'character_role']}
entries = [
 ('ben-mears', 'Ben Mears', 'Mears, Benjaman', 'primary'),
 ('mark-petrie', 'Mark Petrie', 'Petrie, Mark', 'primary'),
 ('donald-callahan', 'Father Donald Callahan', 'Callahan, Donald', 'supporting'),
 ('matt-burke', 'Matt Burke', 'Burke, Matthew (Matt)', 'supporting'),
 ('jimmy-cody', 'Jimmy Cody', 'Cody, Jimmy', 'supporting'),
 ('kurt-barlow', 'Kurt Barlow', 'Barlow, Kurt', 'supporting'),
 ('richard-straker', 'Richard Straker', 'Straker, Richard Throckett', 'supporting'),
 ('eva-miller', 'Eva Miller', 'Miller, Eva', 'supporting'),
 ('danny-glick', 'Danny Glick', 'Glick, Daniel Francis', 'supporting'),
 ('ralphie-glick', 'Ralphie Glick', 'Glick, Ralphie', 'supporting'),
 ('mike-ryerson', 'Mike Ryerson', 'Ryerson, Michael Corey', 'supporting'),
 ('mabel-werts', 'Mabel Werts', 'Werts, Mabel', 'supporting'),
 ('frank-buzzey', 'Frank Buzzey', 'Buzzey, Frank', 'unclassified'),
]
for slug, label, locator, role in entries:
 c = 'character:' + slug
 a = 'assertion:cast12:' + slug
 embedded = slug == 'frank-buzzey'
 t['entity'].append(dict(id=c, kind='character', label=label, slug=slug))
 t['character'].append(dict(id=c, character_kind='supernatural' if slug == 'kurt-barlow' else 'human'))
 t['assertion'].append(dict(id=a, subject_id=c, predicate='appearance', object_id=w, context_work_id=w, story_stage='Character in Ben’s novel Air Dance.' if embedded else 'Novel participation; later transformations and outcomes not described.', verification='reference-reviewed', spoiler=False))
 t['evidence'].append(dict(assertion_id=a, source_id=s, locator='Characters → ' + locator, stance='supports', checked_on='2026-11-14', scope_note='Literary identity only; no actor likeness, later bodily transformation or outcome imported. Historical and other-author name mentions excluded.'))
 t['character_role'].append(dict(appearance_assertion_id=a, character_id=c, work_id=w, role=role, narrative_layer='embedded-story' if embedded else 'outer-story', editorial_note='Editorial prominence in this partial literary selection, not a source ranking. Embedded Air Dance is not a separate real-world King work.', reviewed_on='2026-11-14'))
for d in docs:
 for a in d['tables'].get('assertion', []):
  if a['predicate'] == 'appearance' and a.get('context_work_id') == w:
   t['character_role'].append(dict(appearance_assertion_id=a['id'], character_id=a['subject_id'], work_id=w, role='supporting', narrative_layer='outer-story', editorial_note='Partial editorial cast selection; pending physical evidence stays pending.', reviewed_on='2026-11-14'))
for slug, category, text, stage, source, locator, note in [
 ('ben-mears', 'clothing', 'Wears a sweater.', 'First park meeting with Susan.', ps, 'Excerpt, chapter 2: Ben takes a pencil from his sweater pocket.', 'One limited clothing fact, not a complete portrait. Jacket-photo eyes are metaphorical and do not establish iris colour.'),
 ('mabel-werts', 'build', 'A heavy build.', 'Novel-index description; individual scene not identified.', s, 'Characters → Werts, Mabel', 'Neutral factual paraphrase of explicit body-build description. Age and church activity are not physical features.'),
]:
 a = 'assertion:cast12:physical:' + slug
 t['assertion'].append(dict(id=a, subject_id='character:' + slug, predicate='physical-feature', value_text=text, context_work_id=w, story_stage=stage, verification='reference-reviewed', spoiler=False))
 t['physical_feature'].append(dict(assertion_id=a, category=category))
 t['evidence'].append(dict(assertion_id=a, source_id=source, locator=locator, stance='supports', checked_on='2026-11-14', scope_note=note))
for slug, label, description, source, locator, stage in [
 ('salems-lot-town-park', 'Town park (Salem’s Lot)', 'A public park with shaded seating, an old elm, a war memorial, swings and a shallow children’s pool.', ps, 'Excerpt, chapter 2: Ben and Susan meet in the park.', 'First park meeting with Susan.'),
 ('eva-millers-boarding-house', 'Eva Miller’s boarding house', 'A boarding house in Salem’s Lot where Ben Mears lodges.', s, 'Characters → Miller, Eva', 'Novel-level lodging described in the official index.'),
]:
 c = 'place:' + slug
 t['entity'].append(dict(id=c, kind='place', label=label, slug=slug))
 t['place'].append(dict(id=c, place_kind='fictional'))
 for predicate, text in [('place-appearance', None), ('environment-description', description)]:
  a = 'assertion:cast12:' + slug + ':' + predicate
  row = dict(id=a, subject_id=c, predicate=predicate, context_work_id=w, story_stage=stage, verification='reference-reviewed', spoiler=False)
  if text:
   row['value_text'] = text
  else:
   row['object_id'] = w
  t['assertion'].append(row)
  t['evidence'].append(dict(assertion_id=a, source_id=source, locator=locator, stance='supports', checked_on='2026-11-14', scope_note='Limited literary setting orientation. Descriptive label is not claimed to be an official proper name. No street address, architecture or filming location inferred.'))
r.joinpath('reviewed', filename).write_text(json.dumps(dict(schemaVersion=1, reviewedOn='2026-11-14', scope='Partial cast: fourteen outer-story characters and one embedded character. Thirteen new identities, two single-category physical descriptions and two places. Existing community-only Dud Rogers feature stays pending.', tables=t), ensure_ascii=False, indent=2) + '\n')
