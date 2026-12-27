"""Partial names-only cast review of four Nightmares & Dreamscapes galleries, 2026-11-25."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-25';filename='supplement-cast-names-44.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
    'sneakers': [('John Tell','john-tell','Synopsis: John Tell',1),('Paul Jannings','paul-jannings','Synopsis: first mention; literary summary also uses Jannings',0)],
    'crouch-end': [('Doris Freeman','doris-freeman','Plot: Doris Freeman reports her husband’s disappearance',1),('Lonnie Freeman','lonnie-freeman','Plot: Lonnie Freeman in Doris’s account',1),('Ted Vetter','ted-vetter','Plot: police constable Ted Vetter',0),('Robert Farnham','robert-farnham','Plot: police constable Robert Farnham',0)],
    'rainy-season': [('John Graham (Rainy Season)','john-graham-rainy','Synopsis: John Graham',1),('Elise Graham','elise-graham','Synopsis: Elise Graham',1),('Willow Residents (Rainy Season)','willow-residents-rainy','Official synopsis: local residents who warn the couple',0)],
}
extra_sources={
    'crouch-end': dict(id='source:cast44:crouch-end',url='https://en.wikipedia.org/wiki/Crouch_End_(short_story)',title='Wikipedia — Crouch End, literary plot',source_kind='secondary-reference'),
    'rainy-review': dict(id='source:cast44:rainy-summary',url='https://www.bookey.app/book/nightmares-and-dreamscapes',title='Bookey — Nightmares and Dreamscapes, Rainy Season summary',source_kind='secondary-reference'),
}
source_docs={e['url']:e for d in old for e in d.get('source_document',[])}
for doc in extra_sources.values():
 if doc['url'] in sources:
  doc['id']=sources[doc['url']];t['source_document'].append(source_docs[doc['url']])
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no story or summary prose reproduced.'))
for book,entries in configs.items():
 url=f'https://stephenking.com/works/short/{book}.html';w=works[url]
 for label,slug,locator,primary in entries:
  row_source=sources[url] if book=='sneakers' or slug=='willow-residents-rainy' else extra_sources['rainy-review' if book=='rainy-season' and primary else book]['id']
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='collective' if slug=='willow-residents-rainy' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast44:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='embedded-story' if slug=='lonnie-freeman' else 'outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial literary cast. Lonnie appears in Doris’s account. Jannings follows the first official spelling and the literary summary. No screen details or physical traits.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
