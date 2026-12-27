"""Partial names-only cast review of four remaining You Like It Darker galleries, 2026-11-17."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-17';filename='supplement-cast-names-41.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'red-screen':[('Frank Wilson','frank-wilson','Literary plot summary: Frank Wilson',1),('Sandi (Red Screen)','sandi-red-screen','Literary plot summary: Sandi',0),('Leonard Crocker','leonard-crocker','Literary plot summary: Leonard Crocker',0),('Arlene (Red Screen)','arlene-red-screen','Literary plot summary: Arlene',0)],
'fifth-step':[('Harold Jamieson','harold-jamieson','Literary plot summary: Harold Jamieson',1),('Jack (The Fifth Step)','jack-fifth-step','Literary plot summary: man introducing himself as Jack',0)],
'willie-the-weirdo':[('Willie Fiedler','willie-fiedler','Literary plot summary: Willie Fiedler',1),('James (Willie the Weirdo)','james-willie-weirdo','Literary plot summary: grandfather James',0)],
 'turbulence-expert':[('Craig Dixon','craig-dixon','Literary plot summary: Craig Dixon',1),('Mary Worth (The Turbulence Expert)','mary-worth-turbulence','Literary plot summary: Mary Worth',0),('Frank Freeman','frank-freeman','Literary plot summary: Frank Freeman',0)]}
extra_sources={
'red-screen':dict(id='source:cast41:red-screen',url='https://en.wikipedia.org/wiki/Red_Screen',title='Wikipedia — Red Screen, literary plot summary',source_kind='secondary-reference'),
'fifth-step':dict(id='source:cast41:fifth-step',url='https://en.wikipedia.org/wiki/The_Fifth_Step',title='Wikipedia — The Fifth Step, literary plot summary',source_kind='secondary-reference'),
'willie-the-weirdo':dict(id='source:cast41:willie',url='https://en.wikipedia.org/wiki/Willie_the_Weirdo',title='Wikipedia — Willie the Weirdo, literary plot summary',source_kind='secondary-reference'),
 'turbulence-expert':dict(id='source:cast41:turbulence',url='https://en.wikipedia.org/wiki/The_Turbulence_Expert',title='Wikipedia — The Turbulence Expert, literary plot summary',source_kind='secondary-reference')}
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
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast41:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only literary selection. Jack is a story-scoped introduced name, not a verified legal identity or another King character. James is not assigned Willie’s surname. Mary Worth is not merged with the comic-strip character. Remembered or recounted participants do not imply physical co-presence. No physical traits, outcomes, speculative possession identities or screen additions are inferred.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
