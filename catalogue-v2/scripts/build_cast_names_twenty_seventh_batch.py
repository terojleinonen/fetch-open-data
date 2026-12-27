"""Partial names-only cast review of three literary cast galleries, 2026-11-25."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-25';filename='supplement-cast-names-50.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
    'a-death': [('Jim Trusdale','jim-trusdale','Opening: Jim Trusdale',1),('Sheriff Barclay','sheriff-barclay','Opening: Sheriff Barclay',1),('Rebecca Cline','rebecca-cline','Trial testimony: Rebecca Cline',0),('Prosecutor Mizell','prosecutor-mizell','Trial: Prosecutor Mizell',0),('Judge Mizell','judge-mizell','Trial: Judge Mizell',0),('Dale Gerard','dale-gerard','Trial testimony: Dale Gerard',0)],
    'all-that-you-love-will-be-carried-away': [('Alfie Zimmer','alfie-zimmer','Opening: Alfie Zimmer',1),('Maura (All That You Love Will Be Carried Away)','maura-all-you-love','Alfie’s thoughts about his family: Maura',0),('Carlene (All That You Love Will Be Carried Away)','carlene-all-you-love','Alfie’s thoughts and phone message: Carlene',0)],
}
extra_sources={
    'a-death': dict(id='source:cast50:a-death',url='https://www.newyorker.com/magazine/2015/03/09/a-death-stephen-king',title='Stephen King — A Death, The New Yorker',source_kind='primary-text'),
    'all-that-you-love-will-be-carried-away': dict(id='source:cast50:all-that-you-love',url='https://www.newyorker.com/magazine/2001/01/29/all-that-you-love-will-be-carried-away',title='Stephen King — All That You Love Will Be Carried Away, The New Yorker',source_kind='primary-text'),
}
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
   a=f'assertion:cast50:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only selection based on literary sources. Given names and surnames are retained only where supported.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
