"""Partial names-only cast review of five shorter literary works, 2026-11-17."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-17';filename='supplement-cast-names-38.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'a-very-tight-place':[('Curtis Johnson','curtis-johnson','Synopsis: Curtis Johnson',1),('Tim Grunwald','tim-grunwald','Synopsis: Tim Grunwald',0),('Betsy (A Very Tight Place)','betsy-tight-place','Synopsis: Johnson’s dog Betsy',0)],
'n':[('Johnny (N)','johnny-n','Synopsis: Johnny, psychiatrist and author of notes',1),('N (patient)','patient-n','Synopsis: patient anonymously designated N in Johnny’s notes',0),('Sheila (N)','sheila-n','Synopsis: Sheila writes to Charlie',0),('Charlie (N)','charlie-n','Synopsis: letter recipient Charlie',0)],
'morality':[('Nora (Morality)','nora-morality','Synopsis: Nora',1),('Chad (Morality)','chad-morality','Synopsis: Chad',0),('George Winston','george-winston','Plot summary: retired clergyman George Winston',0)],
'willa':[('David Sanderson','david-sanderson','Synopsis: David Sanderson',1),('Willa','willa','Synopsis: Willa',0)],
'ledge':[('Stan Norris','stan-norris','Literary plot summary: Stan Norris',1),('Cressner (The Ledge)','cressner-ledge','Literary plot summary: Cressner',0)]}
extra_sources={
'morality':dict(id='source:cast38:morality',url='https://en.wikipedia.org/wiki/Morality_(novella)',title='Wikipedia — Morality, literary plot summary',source_kind='secondary-reference'),
'ledge':dict(id='source:cast38:ledge',url='https://en.wikipedia.org/wiki/The_Ledge_(short_story)',title='Wikipedia — The Ledge, literary short-story plot summary',source_kind='secondary-reference')}
source_docs={e['url']:e for d in old for e in d.get('source_document',[])}
for doc in extra_sources.values():
 if doc['url'] in sources:
  doc['id']=sources[doc['url']];t['source_document'].append(source_docs[doc['url']])
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no story or summary prose reproduced.'))
overrides={'george-winston':'morality','stan-norris':'ledge','cressner-ledge':'ledge'}
for book,entries in configs.items():
 kind='novella' if book in ['n','a-very-tight-place'] else 'short'
 url=f'https://stephenking.com/works/{kind}/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  row_source=extra_sources[overrides[slug]]['id'] if slug in overrides else source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='animal' if slug=='betsy-tight-place' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast38:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='embedded-story' if slug=='patient-n' else 'outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only literary selection. N’s patient is represented in the psychiatrist’s notes, separately from the letter/notes frame. Remembered participants do not imply physical presence. Missing surnames, adaptations, outcomes and physical traits are not inferred. Betsy is a dog, not the Big Driver character.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
