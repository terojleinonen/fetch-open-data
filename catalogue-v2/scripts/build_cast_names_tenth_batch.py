"""Partial names-only cast review of six novels, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-33.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'billy-summers':[
('Billy Summers','billy-summers','From the Flap: Billy Summers',1),('Alice Maxwell','alice-maxwell','Ray Palen review: Alice Maxwell',1),('Nick Majarian','nick-majarian','Ray Palen review: Nick Majarian',0)],
'sleeping-beauties':[
('Clinton Norcross','clinton-norcross','Ray Palen review: Dr. Clinton Norcross',1),('Lila (Sleeping Beauties)','lila-sleeping-beauties','Ray Palen review: sheriff Lila',0),('Evie (Sleeping Beauties)','evie-sleeping-beauties','Synopsis: Evie',0),('Frank Geary','frank-geary','Ray Palen review: Frank Geary',0)],
'later':[
('Jamie Conklin','jamie-conklin','Synopsis: Jamie Conklin',1),('Tia (Later)','tia-later','Story: Tia, Jamie’s mother',0),('Liz Dutton','liz-dutton','Story: Elizabeth Liz Dutton',0),('Regis Thomas','regis-thomas','Story: Regis Thomas',0),('Martin Burkett','martin-burkett','Story: Professor Martin Burkett',0),('Mona (Later)','mona-later','Story: Mona, Burkett’s wife',0),('Harry (Later)','harry-later','Story: Uncle Harry',0),('Kenneth Therriault','kenneth-therriault','Story: Kenneth Therriault',0),('Donald Marsden','donald-marsden','Story: Donald Marsden',0)],
'mr-mercedes':[
('Bill Hodges','bill-hodges','Main characters: Kermit William Bill Hodges',1),('Brady Hartsfield','brady-hartsfield','Main characters: Brady Hartsfield',0),('Holly Gibney','holly-gibney','Main characters: Holly Gibney',0),('Jerome Robinson','jerome-robinson','Main characters: Jerome Robinson',0),('Olivia Trelawney','olivia-trelawney','Main characters: Olivia Trelawney',0),('Janey Patterson','janey-patterson','Main characters: Janelle Janey Patterson',0),('Pete Huntley','pete-huntley','Main characters: Peter Pete Huntley',0),('Deborah Ann Hartsfield','deborah-ann-hartsfield','Main characters: Deborah Ann Hartsfield',0),('Elizabeth Wharton','elizabeth-wharton','Main characters: Elizabeth Wharton',0)],
'never-flinch':[
('Holly Gibney','holly-gibney','Synopsis: Holly Gibney',1),('Izzy Jaynes','izzy-jaynes','Synopsis: Detective Izzy Jaynes',0),('Kate McKay','kate-mckay','Synopsis: Kate McKay',0),('Sista Bessie','sista-bessie','Synopsis: Sista Bessie',0)],
'gwendys-final-task':[
('Gwendy Peterson','gwendy-peterson','Synopsis: Senator Gwendy Peterson',1),('Gareth Winston','gareth-winston','Dawn literary review: Gareth Winston',0)]}
extra_sources={
'billy':dict(id='source:cast33:billy-review',url='https://www.bookreporter.com/reviews/billy-summers',title='Ray Palen — Billy Summers review, Bookreporter, 2021-08-06',source_kind='secondary-reference'),
'sleeping':dict(id='source:cast33:sleeping-review',url='https://www.bookreporter.com/reviews/sleeping-beauties',title='Ray Palen — Sleeping Beauties review, Bookreporter, 2017-10-05',source_kind='secondary-reference'),
'later':dict(id='source:cast33:later-overview',url='https://en.wikipedia.org/wiki/Later_(novel)',title='Wikipedia — Later, literary novel overview',source_kind='secondary-reference'),
'mercedes':dict(id='source:cast33:mercedes-characters',url='https://en.wikipedia.org/wiki/Mr._Mercedes',title='Wikipedia — Mr. Mercedes, novel main characters',source_kind='secondary-reference'),
'gwendy':dict(id='source:cast33:gwendy-review',url='https://www.dawn.com/news/1735291/fiction-saving-the-earth-from-evil',title='Dawn Books & Authors — Gwendy’s Final Task review, 2023-02-05',source_kind='secondary-reference')}
for doc in extra_sources.values():
 if doc['url'] in sources:doc['id']=sources[doc['url']]
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no review prose reproduced.'))
for book,entries in configs.items():
 url=f'https://stephenking.com/works/novel/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  key='mercedes' if book=='mr-mercedes' else 'later' if book=='later' and slug!='jamie-conklin' else 'sleeping' if book=='sleeping-beauties' and slug!='evie-sleeping-beauties' else 'billy' if book=='billy-summers' and slug!='billy-summers' else 'gwendy' if slug=='gareth-winston' else None
  row_source=extra_sources[key]['id'] if key else source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='unknown' if slug=='evie-sleeping-beauties' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast33:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only selection, not an exhaustive cast. Literary reviews and novel summaries remain distinct from author synopses. Billy’s assumed identities and references to real writers are not extra cast members. Later’s dead and living presentations share one identity. Continuation characters reuse their existing records.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
