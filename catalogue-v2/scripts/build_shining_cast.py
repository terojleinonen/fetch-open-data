"""Frozen partial literary cast review, 2026-11-14; no film-derived traits."""
import json
from pathlib import Path
r = Path(__file__).resolve().parents[1]
filename = 'supplement-shining-cast-11.json'
docs = [json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name != filename]
w = 'work:the-shining'
s = 'source:the-shining'
t = {k: [] for k in ['entity', 'character', 'place', 'assertion', 'evidence', 'character_role', 'research_task']}
entries = [
 ('jack-torrance', 'Jack Torrance', 'Torrance, John Daniel (Jack)', 'primary'),
 ('wendy-torrance', 'Wendy Torrance', 'Torrance, Winnifred (Wendy)', 'primary'),
 ('danny-torrance', 'Danny Torrance', 'Torrance, Daniel Anthony (Danny or Doc)', 'primary'),
 ('dick-hallorann', 'Dick Hallorann', 'Hallorann, Dick', 'supporting'),
 ('overlook-maintenance-watson', 'Watson (Overlook maintenance)', 'Watson, ?', 'supporting'),
 ('larry-durkin', 'Larry Durkin', 'Durkin, Larry', 'supporting'),
 ('bill-edmonds', 'Dr. Bill Edmonds', 'Edmonds, Dr. Bill', 'supporting'),
 ('albert-shockley', 'Albert Shockley', 'Shockley, Albert', 'supporting'),
 ('george-hatfield', 'George Hatfield', 'Hatfield, George', 'supporting'),
 ('gary-benson', 'Gary Benson', 'Benson, Gary', 'unclassified'),
]
for slug, label, locator, role in entries:
 c = 'character:' + slug
 a = 'assertion:cast11:' + slug
 embedded = slug == 'gary-benson'
 t['entity'].append(dict(id=c, kind='character', label=label, slug=slug))
 t['character'].append(dict(id=c, character_kind='human'))
 t['assertion'].append(dict(id=a, subject_id=c, predicate='appearance', object_id=w, context_work_id=w, story_stage='Character in Jack’s play within the novel.' if embedded else 'Novel-level participation; individual scenes and later forms not asserted.', verification='reference-reviewed', spoiler=False))
 t['evidence'].append(dict(assertion_id=a, source_id=s, locator='Characters → ' + locator, stance='supports', checked_on='2026-11-14', scope_note='Literary participation only. No actor likeness, historical-name mention, occupation-based physical inference or plot outcome imported. Watson’s first name is not supplied; he is not merged with his father or grandfather.'))
 t['character_role'].append(dict(appearance_assertion_id=a, character_id=c, work_id=w, role=role, narrative_layer='embedded-story' if embedded else 'outer-story', editorial_note='Editorial prominence in a partial literary selection, not a publisher ranking. An embedded play character is not an Overlook participant.', reviewed_on='2026-11-14'))
for d in docs:
 for a in d['tables'].get('assertion', []):
  if a['predicate'] == 'appearance' and a.get('context_work_id') == w:
   t['character_role'].append(dict(appearance_assertion_id=a['id'], character_id=a['subject_id'], work_id=w, role='supporting', narrative_layer='outer-story', editorial_note='Editorial classification in a partial literary cast, independent of physical evidence.', reviewed_on='2026-11-14'))
# A short geographic orientation, not a description inferred from a filming location.
c = 'place:sidewinder'
t['entity'].append(dict(id=c, kind='place', label='Sidewinder', slug='sidewinder'))
t['place'].append(dict(id=c, place_kind='fictional'))
ps = next(x['id'] for d in docs for x in d['tables'].get('source_document', []) if x['url'] == 'https://www.penguinrandomhouseretail.com/book/?isbn=9780345806789')
for predicate, text in [('place-appearance', None), ('environment-description', 'A town east of the Overlook, linked to the hotel by mountain roads that close through the winter.')]:
 a = 'assertion:cast11:sidewinder:' + predicate
 row = dict(id=a, subject_id=c, predicate=predicate, context_work_id=w, story_stage='Jack’s job interview.', verification='reference-reviewed', spoiler=False)
 if text:
  row['value_text'] = text
 else:
  row['object_id'] = w
 t['assertion'].append(row)
 t['evidence'].append(dict(assertion_id=a, source_id=ps, locator='Excerpt, chapter 1: Ullman describes the nearest town and seasonal road closures.', stance='supports', checked_on='2026-11-14', scope_note='Limited geographic and seasonal orientation only. No street layout, buildings or film-set features inferred. Public publisher excerpt, not verification of an entire edition.'))
t['research_task'].append(dict(id='research:shining:tony-identity', entity_id='character:danny-torrance', source_id=s, reason='character-identity', detail='The official Tony entry connects the identity to Danny. Do not create an independent character from the separate index row. Review edition-specific narrative context and spoiler-safe presentation before adding a name variant or future-stage identity claim.'))
r.joinpath('reviewed', filename).write_text(json.dumps(dict(schemaVersion=1, reviewedOn='2026-11-14', scope='Partial cast: ten outer-story humans and one embedded play character. Ten new identities without physical traits; one geographically oriented place. Tony identity held for spoiler-aware review.', tables=t), ensure_ascii=False, indent=2) + '\n')
