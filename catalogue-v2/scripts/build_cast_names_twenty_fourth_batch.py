"""Partial names-only cast review of two Nightmares & Dreamscapes galleries, 2026-11-25."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-25';filename='supplement-cast-names-47.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
    'doctors-case': [
        ('Dr. Watson (The Doctor’s Case)','watson-doctors-case','Official synopsis and literary account: Watson',1),
        ('Sherlock Holmes (The Doctor’s Case)','holmes-doctors-case','Official synopsis and literary account: Holmes',1),
        ('Inspector Lestrade (The Doctor’s Case)','lestrade-doctors-case','Literary account: Lestrade',0),
        ('Lord Albert Hull','lord-albert-hull','Literary account: Lord Albert Hull',0),
        ('Lady Rebecca Hull','lady-rebecca-hull','Literary account: Lady Rebecca Hull',0),
        ('William Hull','william-hull','Literary account: William Hull',0),
        ('Jory Hull','jory-hull','Literary account: Jory Hull',0),
        ('Stephen Hull','stephen-hull','Literary account: Stephen Hull',0),
    ],
    'my-pretty-pony': [
        ('Clive Banning','clive-banning','My Pretty Pony chapter summary: Clive',1),
        ('George Banning','george-banning','My Pretty Pony chapter summary: George Banning',0),
    ],
}
extra_sources={
    'doctors-case': dict(id='source:cast47:doctors-case',url='https://schoolandholmes.com/summariesk.html',title='School and Holmes — The Doctor’s Case, literary character list',source_kind='secondary-reference'),
    'my-pretty-pony': dict(id='source:cast47:my-pretty-pony',url='https://www.bookey.app/book/nightmares-and-dreamscapes',title='Bookey — Nightmares and Dreamscapes, My Pretty Pony summary',source_kind='secondary-reference'),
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
   a=f'assertion:cast47:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='embedded-story' if book=='doctors-case' and slug!='watson-doctors-case' else 'outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only selection based on literary sources. Given names and surnames are retained only where supported.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
