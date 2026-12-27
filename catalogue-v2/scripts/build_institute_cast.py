"""Frozen editorial cast review, based on official synopsis and publisher excerpt."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
docs=[json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name!='supplement-institute-cast-06.json']
sources={x['url']:x['id'] for d in docs for x in d['tables'].get('source_document',[])}
w='work:novel:institute';url='https://stephenking.com/works/novel/institute.html';s=sources[url]
t={k:[] for k in ['entity','character','assertion','evidence','character_role']}
for slug,name in [('luke-ellis','Luke Ellis'),('institute-kalisha','Kalisha'),('institute-nick','Nick'),('institute-george','George'),('institute-iris','Iris'),('avery-dixon','Avery Dixon'),('mrs-sigsby','Mrs. Sigsby')]:
 c='character:'+slug;a='assertion:cast06:'+slug
 t['entity'].append(dict(id=c,kind='character',label=name,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
 t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,verification='reference-reviewed',spoiler=False,story_stage='The novel’s public premise; later events not included.'))
 t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Synopsis and From the Flap: Luke, other children and director',stance='supports',checked_on='2026-11-14',scope_note='Literary participation only. First names remain first names where the reference gives no surname; no TV casting, age-as-appearance or invented physical detail.'))
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if slug=='luke-ellis' else 'supporting',editorial_note='Editorial prominence classification of the named synopsis cast; not an explicit publisher ranking. Supporting means part of this working selection, not an exhaustive or final hierarchy.',reviewed_on='2026-11-14'))
for d in docs:
 for a in d['tables'].get('assertion',[]):
  if a['predicate']=='appearance' and a.get('context_work_id')==w:
   t['character_role'].append(dict(appearance_assertion_id=a['id'],character_id=a['subject_id'],work_id=w,role='primary' if a['subject_id']=='character:tim-jamieson' else 'supporting',editorial_note='Editorial classification of the opening Night Knocker excerpt. This is a partial novel cast review, not evidence that all remaining characters have been checked.',reviewed_on='2026-11-14'))
r.joinpath('reviewed/supplement-institute-cast-06.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn='2026-11-14',scope='Partial literary cast review; 14 people, two editorial leads. Appearance and physical-description readiness remain independent.',tables=t),ensure_ascii=False,indent=2)+'\n')
