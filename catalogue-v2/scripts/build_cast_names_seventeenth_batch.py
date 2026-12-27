"""Partial names-only cast review of four new You Like It Darker galleries and two returning cameos, 2026-11-17."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-17';filename='supplement-cast-names-40.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'laurie':[('Lloyd Sunderland','lloyd-sunderland','Opening and section 1: Lloyd Sunderland',1),('Laurie (dog)','laurie-dog','Sections 1–2 and later scenes: puppy named Laurie',1),('Beth Young','beth-young','Section 1: Beth Young',0),('Marian Sunderland','marian-sunderland','Section 7: Marian Sunderland, remembered participant',0),('Don Pitcher','don-pitcher','Section 3: neighbor Don Pitcher',0),('Dr. Albright (Laurie)','dr-albright-laurie','Sections 6–7: Dr. Albright',0)],
'on-slide-inn-road':[('Donald “Grandpop” Brown','donald-grandpop-brown','Literary plot summary: Donald, Grandpop, in the Brown family',1),('Billy (On Slide Inn Road)','billy-slide-inn','Literary plot summary: Billy',1),('Frank (On Slide Inn Road)','frank-slide-inn','Literary plot summary: Frank',0),('Corinne (On Slide Inn Road)','corinne-slide-inn','Literary plot summary: Corinne',0),('Mary (On Slide Inn Road)','mary-slide-inn','Literary plot summary: Mary',0),('Galen Prentice','galen-prentice','Literary plot summary: Galen Prentice',0),('Pete Smith (On Slide Inn Road)','pete-smith-slide-inn','Literary plot summary: Pete Smith',0)],
'finn':[('Finn Murrie','finn-murrie','Literary plot summary: Finn Murrie',1),('Mr. Ludlum (Finn)','mr-ludlum-finn','Literary plot summary: Mr. Ludlum',0),('Doc (Finn)','doc-finn','Literary plot summary: Doc',0),('Pando (Finn)','pando-finn','Literary plot summary: Pando',0)],
'dreamers':[('William Davis (The Dreamers)','william-davis-dreamers','Literary plot summary: William Davis',1),('Elgin (The Dreamers)','elgin-dreamers','Literary plot summary: Elgin',0)],
'rattlesnakes':[('Lloyd Sunderland','lloyd-sunderland','Relation to other works: Lloyd Sunderland cameo from Laurie',0),('Laurie (dog)','laurie-dog','Relation to other works: Laurie cameo from Laurie',0)]}
extra_sources={
'laurie':dict(id='source:cast40:laurie-text',url='https://stephenking.com/other/stephenking-laurie.pdf',title='Stephen King — Laurie, author-published story PDF',source_kind='primary-text'),
'on-slide-inn-road':dict(id='source:cast40:slide-inn',url='https://en.wikipedia.org/wiki/On_Slide_Inn_Road',title='Wikipedia — On Slide Inn Road, literary plot summary',source_kind='secondary-reference'),
'finn':dict(id='source:cast40:finn',url='https://en.wikipedia.org/wiki/Finn_(short_story)',title='Wikipedia — Finn, literary plot summary',source_kind='secondary-reference'),
'dreamers':dict(id='source:cast40:dreamers',url='https://en.wikipedia.org/wiki/The_Dreamers_(novella)',title='Wikipedia — The Dreamers, literary plot summary',source_kind='secondary-reference'),
'rattlesnakes':dict(id='source:cast40:rattlesnakes',url='https://en.wikipedia.org/wiki/Rattlesnakes_(novella)',title='Wikipedia — Rattlesnakes, literary plot and returning cameos',source_kind='secondary-reference')}
source_docs={e['url']:e for d in old for e in d.get('source_document',[])}
for doc in extra_sources.values():
 if doc['url'] in sources:
  doc['id']=sources[doc['url']];t['source_document'].append(source_docs[doc['url']])
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no story or summary prose reproduced.'))
for book,entries in configs.items():
 url=f'https://stephenking.com/works/short/{book}.html';w=works[url]
 for label,slug,locator,primary in entries:
  row_source=extra_sources[book]['id']
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='animal' if slug=='laurie-dog' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast40:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only literary selection. Lloyd and Laurie keep one identity across their original story and returning Rattlesnakes cameos. Laurie is a dog. Marian is a remembered participant, not asserted physically present. Finn is not identified with Bobby Feeney. Missing surnames, stage-specific traits, outcomes and screen additions are not inferred.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
