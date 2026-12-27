"""Partial names-only cast review of four You Like It Darker stories, 2026-11-17."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-17';filename='supplement-cast-names-39.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'danny-coughlins-bad-dream':[('Danny Coughlin','danny-coughlin','Literary plot summary: Danny Coughlin',1),('Franklin Jalbert','franklin-jalbert','Literary plot summary: Franklin Jalbert',0),('Ella Davis','ella-davis','Literary plot summary: Ella Davis',0),('Edgar Ball','edgar-ball','Literary plot summary: lawyer Edgar Ball',0),('Yvonne Wicker','yvonne-wicker','Literary plot summary: Yvonne Wicker',0)],
'two-talented-bastids':[('Mark Carmody','mark-carmody','Literary plot summary: Mark Carmody, frame narrator',1),('Laird Carmody','laird-carmody','Literary plot summary: Laird Carmody, present in frame and recounted past',1),('David “Butch” LaVerdiere','david-butch-laverdiere','Literary plot summary: David Butch LaVerdiere in Laird’s recounted past',0),('Ruth Crawford','ruth-crawford','Literary plot summary: interviewer Ruth Crawford',0)],
'rattlesnakes':[('Vic Trenton','vic-trenton','Introduction and Relation to other works: Vic Trenton returns from Cujo',1),('Alita Bell','alita-bell','Literary plot summary: Alita Bell',0),('Jacob (Rattlesnakes)','jacob-rattlesnakes','Literary plot summary: twin Jacob',0),('Joseph (Rattlesnakes)','joseph-rattlesnakes','Literary plot summary: twin Joseph',0),('Mr. Ito (Rattlesnakes)','mr-ito-rattlesnakes','Literary plot summary: caretaker Mr. Ito',0),('Andy Pelley','andy-pelley','Literary plot summary: Andy Pelley',0)],
'answer-man':[('Phil Parker','phil-parker','Literary plot summary: Phil Parker',1),('The Answer Man','answer-man','Literary plot summary: Answer Man',0),('Sally Ann (The Answer Man)','sally-ann-answer-man','Literary plot summary: Sally Ann',0),('Jacob (The Answer Man)','jacob-answer-man','Literary plot summary: son Jacob',0),('Christine Lacasse','christine-lacasse','Literary plot summary: Christine Lacasse',0)]}
extra_sources={
'danny-coughlins-bad-dream':dict(id='source:cast39:danny',url="https://en.wikipedia.org/wiki/Danny_Coughlin%27s_Bad_Dream",title='Wikipedia — Danny Coughlin’s Bad Dream, literary plot summary',source_kind='secondary-reference'),
 'two-talented-bastids':dict(id='source:cast39:bastids',url='https://en.wikipedia.org/wiki/Two_Talented_Bastids',title='Wikipedia — Two Talented Bastids, literary plot and narrative frame',source_kind='secondary-reference'),
'rattlesnakes':dict(id='source:cast39:rattlesnakes',url='https://en.wikipedia.org/wiki/Rattlesnakes_(novella)',title='Wikipedia — Rattlesnakes, literary plot and Cujo continuity',source_kind='secondary-reference'),
'answer-man':dict(id='source:cast39:answer-man',url='https://en.wikipedia.org/wiki/The_Answer_Man_(novella)',title='Wikipedia — The Answer Man, literary plot summary',source_kind='secondary-reference')}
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
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='unknown' if slug in ['answer-man','jacob-rattlesnakes','joseph-rattlesnakes'] else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast39:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='embedded-story' if slug=='david-butch-laverdiere' else 'outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only literary selection. Vic reuses the established Cujo identity. Butch belongs to the recounted past; Laird also participates in the frame and is not duplicated. Two Jacobs remain distinct. Missing surnames, physical traits, screen identities, revelations and outcomes are not inferred.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
