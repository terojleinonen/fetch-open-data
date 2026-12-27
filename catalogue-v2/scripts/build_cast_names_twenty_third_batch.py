"""Partial names-only cast review of three Nightmares & Dreamscapes galleries, 2026-11-25."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-25';filename='supplement-cast-names-46.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
    'fifth-quarter': [('Jerry Tarkanian','jerry-tarkanian','Narrator’s self-used name Jerry Tarkanian',1),('Barney (The Fifth Quarter)','barney-fifth-quarter','Barney',0),('Keenan (The Fifth Quarter)','keenan-fifth-quarter','Keenan',0),('Sarge (The Fifth Quarter)','sarge-fifth-quarter','Sarge',0),('Jagger (The Fifth Quarter)','jagger-fifth-quarter','Jagger',0)],
    'dedication': [('Martha Rosewall','martha-rosewall','Martha Rosewall',1),('Darcy (Dedication)','darcy-dedication','Darcy',0),('Peter (Dedication)','peter-dedication','Martha’s son Peter',0),('Peter Jefferies','peter-jefferies','Writer Peter Jefferies',0),('Mama Delorme','mama-delorme','Mama Delorme',0),('Johnny (Dedication)','johnny-dedication','Martha’s husband Johnny',0)],
    'you-know-they-got-a-hell-of-a-band': [('Mary (You Know They Got a Hell of a Band)','mary-hell-of-a-band','Mary',1),('Clark (You Know They Got a Hell of a Band)','clark-hell-of-a-band','Clark',1),('Sissy Thomas','sissy-thomas','Literary waitress Sissy Thomas',0)],
}
extra_sources = {
    book: dict(id=f'source:cast46:{book}', url='https://en.wikipedia.org/wiki/'+path, title=f'Wikipedia — {title}, literary plot summary', source_kind='secondary-reference')
    for book, path, title in [
        ('fifth-quarter','The_Fifth_Quarter_(short_story)','The Fifth Quarter'),
        ('dedication','Dedication_(short_story)','Dedication'),
        ('you-know-they-got-a-hell-of-a-band','You_Know_They_Got_a_Hell_of_a_Band','You Know They Got a Hell of a Band'),
    ]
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
   a=f'assertion:cast46:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='embedded-story' if slug in ['peter-jefferies','mama-delorme','johnny-dedication'] else 'outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only selection based on literary sources. Given names and surnames are retained only where supported.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
