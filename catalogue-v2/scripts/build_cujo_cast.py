"""Frozen partial literary cast review, 2026-11-14."""
import json
from pathlib import Path
r = Path(__file__).resolve().parents[1]
filename = 'supplement-cujo-cast-13.json'
docs = [json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name != filename]
w = 'work:cujo'
s = 'source:cujo'
ps = 'source:cast13:cujo-publisher'
t = {k: [] for k in ['entity', 'character', 'place', 'source_document', 'assertion', 'evidence', 'physical_feature', 'character_role']}
t['source_document'].append(dict(id=ps, url='https://www.simonandschuster.com/books/Cujo/Stephen-King/9781668075777', title='Cujo — Simon & Schuster, book description', source_kind='publisher', retrieved_on='2026-11-14', license_notice='All rights reserved. Short original factual paraphrases only; no source prose or images redistributed.'))
entries = [
 ('donna-trenton', 'Donna Trenton', 'Trenton, Donna', 'primary'),
 ('vic-trenton', 'Vic Trenton', 'Trenton, Vic', 'primary'),
 ('tad-trenton', 'Tad Trenton', 'Trenton, Theodore (Tad)', 'primary'),
 ('joe-camber', 'Joe Camber', 'Camber, Joe', 'supporting'),
 ('charity-camber', 'Charity Camber', 'Camber, Charity', 'supporting'),
 ('brett-camber', 'Brett Camber', 'Camber, Brett', 'supporting'),
 ('steve-kemp', 'Steve Kemp', 'Kemp, Steve', 'supporting'),
 ('roger-breakstone', 'Roger Breakstone', 'Breakstone, Roger', 'supporting'),
 ('gary-pervier', 'Gary Pervier', 'Pervier, Gary', 'supporting'),
 ('george-bannerman', 'George Bannerman', 'Bannerman, George', 'supporting'),
 ('ray-crowell', 'Ray Crowell', 'Crowell, Ray', 'supporting'),
 ('yancey-harrington', 'Yancey Harrington', 'Harrington, Yancey', 'supporting'),
 ('sharp-cereal-professor', 'Sharp Cereal Professor', 'Sharp Cereal Professor', 'unclassified'),
]
for slug, label, locator, role in entries:
 c = 'character:' + slug
 a = 'assertion:cast13:' + slug
 embedded = slug == 'sharp-cereal-professor'
 t['entity'].append(dict(id=c, kind='character', label=label, slug=slug))
 t['character'].append(dict(id=c, character_kind='human'))
 t['assertion'].append(dict(id=a, subject_id=c, predicate='appearance', object_id=w, context_work_id=w, story_stage='Advertising persona within the novel.' if embedded else 'Novel-level participation; individual scene and plot outcomes not asserted.', verification='reference-reviewed', spoiler=False))
 t['evidence'].append(dict(assertion_id=a, source_id=s, locator='Characters → ' + locator, stance='supports', checked_on='2026-11-14', scope_note='Literary identity only. The in-story actor and his advertising persona are separate identities; no adaptation actor likeness or unverified cross-book appearance imported.'))
 t['character_role'].append(dict(appearance_assertion_id=a, character_id=c, work_id=w, role=role, narrative_layer='embedded-story' if embedded else 'outer-story', editorial_note='Editorial prominence in a partial literary cast, not a source ranking. Embedded advertising is not a real-world King screen production.', reviewed_on='2026-11-14'))
for d in docs:
 for a in d['tables'].get('assertion', []):
  if a['predicate'] == 'appearance' and a.get('context_work_id') == w:
   t['character_role'].append(dict(appearance_assertion_id=a['id'], character_id=a['subject_id'], work_id=w, role='primary', narrative_layer='outer-story', editorial_note='Editorial classification in a partial cast. Cujo remains an animal character.', reviewed_on='2026-11-14'))
for slug, category, text, locator in [
 ('roger-breakstone', 'build', 'A heavy build.', 'Breakstone, Roger'),
 ('ray-crowell', 'eyes', 'Has one eye.', 'Crowell, Ray'),
]:
 a = 'assertion:cast13:physical:' + slug
 t['assertion'].append(dict(id=a, subject_id='character:' + slug, predicate='physical-feature', value_text=text, context_work_id=w, story_stage='Novel-index description; individual scene unverified.', verification='reference-reviewed', spoiler=False))
 t['physical_feature'].append(dict(assertion_id=a, category=category))
 t['evidence'].append(dict(assertion_id=a, source_id=s, locator='Characters → ' + locator, stance='supports', checked_on='2026-11-14', scope_note='One explicit visible trait in neutral wording. No eye side, injury cause, prosthesis, height or later state inferred.'))
for slug, label, description, source, locator in [
 ('seven-oaks-farm', 'Seven Oaks Farm', 'Joe Camber’s farm and vehicle-repair premises on the outskirts of Castle Rock.', s, 'Characters → Camber, Joe; Mousam, John'),
 ('cujo-bat-cave', 'Bat cave (Cujo)', 'A concealed underground cave into which Cujo follows a rabbit.', ps, 'About the Book: Cujo follows a rabbit underground.'),
]:
 c = 'place:' + slug
 t['entity'].append(dict(id=c, kind='place', label=label, slug=slug))
 t['place'].append(dict(id=c, place_kind='fictional'))
 for predicate, text in [('place-appearance', None), ('environment-description', description)]:
  a = 'assertion:cast13:' + slug + ':' + predicate
  row = dict(id=a, subject_id=c, predicate=predicate, context_work_id=w, story_stage='Novel setting described in the public reference; later outcomes excluded.', verification='reference-reviewed', spoiler=False)
  if text:
   row['value_text'] = text
  else:
   row['object_id'] = w
  t['assertion'].append(row)
  t['evidence'].append(dict(assertion_id=a, source_id=source, locator=locator, stance='supports', checked_on='2026-11-14', scope_note='Limited literary setting orientation. Cave label is descriptive, not an official proper name. No exact address, dimensions, architecture or real-life inspiration substituted for the fictional place.'))
r.joinpath('reviewed', filename).write_text(json.dumps(dict(schemaVersion=1, reviewedOn='2026-11-14', scope='Partial cast: thirteen outer-story characters including Cujo, plus one embedded advertising persona. Thirteen new identities, two single-category physical descriptions and two places.', tables=t), ensure_ascii=False, indent=2) + '\n')
