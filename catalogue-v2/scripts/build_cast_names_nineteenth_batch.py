"""Partial names-only cast review of four Nightmares & Dreamscapes galleries, 2026-11-17."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-17';filename='supplement-cast-names-42.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'chattery-teeth':[('Bill Hogan','bill-hogan','Official synopsis: Bill Hogan',1),('Mrs. Scooter (Chattery Teeth)','mrs-scooter-chattery','Literary plot summary: Mrs. Scooter',0)],
'popsy':[('Briggs Sheridan','briggs-sheridan','Literary plot summary: Briggs Sheridan',1),('Popsy','popsy','Literary plot summary: grandfather called Popsy',0),('The Boy (Popsy)','boy-popsy','Literary plot summary: unnamed boy calling his grandfather Popsy',0),('Mr. Wizard (Popsy)','mr-wizard-popsy','Literary plot summary: Mr. Wizard',0),('Mr. Reggie (Popsy)','mr-reggie-popsy','Literary plot summary: Mr. Reggie',0)],
'night-flier':[('Richard Dees','richard-dees','Literary plot summary: reporter Richard Dees',1),('The Night Flier','night-flier','Literary plot summary: Night Flier',0)],
'umneys-last-case':[('Clyde Umney','clyde-umney','Official synopsis: Clyde Umney',1),('Landry (Umney’s Last Case)','landry-umney','Literary plot summary: author Landry',0)]}
extra_sources={
'chattery-teeth':dict(id='source:cast42:chattery',url='https://en.wikipedia.org/wiki/Chattery_Teeth_(short_story)',title='Wikipedia — Chattery Teeth, literary short-story summary',source_kind='secondary-reference'),
'popsy':dict(id='source:cast42:popsy',url='https://en.wikipedia.org/wiki/Popsy_(short_story)',title='Wikipedia — Popsy, literary short-story summary',source_kind='secondary-reference'),
'night-flier':dict(id='source:cast42:night-flier',url='https://en.wikipedia.org/wiki/The_Night_Flier',title='Wikipedia — The Night Flier, literary short-story summary',source_kind='secondary-reference'),
'umneys-last-case':dict(id='source:cast42:umney',url="https://en.wikipedia.org/wiki/Umney%27s_Last_Case",title='Wikipedia — Umney’s Last Case, literary plot summary',source_kind='secondary-reference')}
source_docs={e['url']:e for d in old for e in d.get('source_document',[])}
for doc in extra_sources.values():
 if doc['url'] in sources:
  doc['id']=sources[doc['url']];t['source_document'].append(source_docs[doc['url']])
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no story or summary prose reproduced.'))
for book,entries in configs.items():
 url=f'https://stephenking.com/works/short/{book}.html';w=works[url]
 for label,slug,locator,primary in entries:
  row_source=sources[url] if slug in ['bill-hogan','clyde-umney'] else extra_sources[book]['id']
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='unknown' if slug in ['popsy','boy-popsy','night-flier'] else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast42:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only literary selection. Popsy and the Night Flier remain separate pending identity verification. The Boy is an explicit unnamed role, not an invented proper name. Umney and Landry remain separate despite crossing narrative worlds. Screen roles, physical traits, outcomes and names from other authors are not imported.',reviewed_on=day))
t['research_task']=[dict(id='research:cast42:popsy-night-flier',entity_id='character:popsy',source_id=extra_sources['popsy']['id'],reason='character-identity',detail='Literary secondary summaries attribute to King’s collection notes the possibility that Popsy and the Night Flier could be the same character. This conditional suggestion does not authorize merging. Check a specified edition of the author’s notes before adding a qualified identity relationship. Do not import the name Andrews from Kim Newman’s separate story.')]
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
