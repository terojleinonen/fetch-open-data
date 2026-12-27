"""Partial names-only cast review of three literary cast galleries, 2026-11-25."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-25';filename='supplement-cast-names-52.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
    'ayana': [('Ayana','ayana-ayana','Hospital encounter: Ayana',1),('The Narrator (Ayana)','narrator-ayana','Opening: first-person narrator',1),('Don “Doc” Gentry','don-gentry','Family history: Don Gentry',0),('Bernadette (Ayana)','bernadette-ayana','Family history: Bernadette',0),('Ruth (Ayana)','ruth-ayana','Opening: the narrator’s wife Ruth',0),('Ralph (Ayana)','ralph-ayana','Opening: the narrator’s brother Ralph',0),('Trudy (Ayana)','trudy-ayana','Opening: Trudy',0)],
    'mute': [('Monette (Mute)','monette-mute','Literary plot summary: Monette',1),('Robert Yandowsky','robert-yandowsky','Character entry: Robert Yandowsky',0)],
    'graduation-afternoon': [('Janice (Graduation Afternoon)','janice-graduation','Literary analysis: Janice',1),('Buddy (Graduation Afternoon)','buddy-graduation','Literary analysis: Buddy',0)],
}
extra_sources={
    'ayana':dict(id='source:cast52:ayana',url='https://www.theparisreview.org/fiction/5795/ayana-stephen-king',title='Stephen King — Ayana, The Paris Review',source_kind='primary-text'),
    'mute':dict(id='source:cast52:mute',url='https://en.wikipedia.org/wiki/Mute_(short_story)',title='Wikipedia — Mute, literary plot',source_kind='secondary-reference'),
    'yandowsky':dict(id='source:cast52:yandowsky',url='https://thekingatlas.com/single-book-characters/story-mute/',title='The King Atlas — Mute, literary character index',source_kind='secondary-reference'),
    'graduation-afternoon':dict(id='source:cast52:graduation',url='https://www.slaphappylarry.com/graduation-afternoon-stephen-king-short-story-analysis/',title='Slap Happy Larry — Graduation Afternoon, literary analysis',source_kind='secondary-reference'),
}
source_docs={e['url']:e for d in old for e in d.get('source_document',[])}
for doc in extra_sources.values():
 if doc['url'] in sources:
  doc['id']=sources[doc['url']];t['source_document'].append(source_docs[doc['url']])
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no story or summary prose reproduced.'))
for book,entries in configs.items():
 url=f'https://stephenking.com/works/short/{book}.html';w=works[url]
 for label,slug,locator,primary in entries:
  row_source=extra_sources['yandowsky' if slug=='robert-yandowsky' else book]['id']
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast52:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='embedded-story' if slug=='robert-yandowsky' else 'outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only selection based on literary sources. Given names and surnames are retained only where supported.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
