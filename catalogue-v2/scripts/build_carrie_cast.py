"""Frozen partial Carrie cast review, 2026-11-14; official novel index only."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
docs=[json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name!='supplement-carrie-cast-07.json']
sources={x['url']:x['id'] for d in docs for x in d['tables'].get('source_document',[])}
w='work:novel:carrie';url='https://stephenking.com/works/novel/carrie.html';source=sources[url]
t={k:[] for k in ['entity','character','assertion','evidence','physical_feature','character_role']}
for slug,label,entry in [('sue-snell','Sue Snell','Snell, Sue'),('margaret-white','Margaret White','White, Margaret'),('chris-hargensen','Chris Hargensen','Hargensen, Chris'),('tommy-ross','Tommy Ross','Ross, Tommy (Thomas Everett)'),('billy-nolan','Billy Nolan','Nolan, Billy'),('freddy-holt','Freddy Holt','Holt, Freddy, The Beak')]:
 c='character:'+slug;a='assertion:cast07:'+slug
 t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
 t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Novel-level participation; precise scene not established by this index review.',verification='reference-reviewed',spoiler=False))
 t['evidence'].append(dict(assertion_id=a,source_id=source,locator='Characters → '+entry,stance='supports',checked_on='2026-11-14',scope_note='Literary index identifies this participant. Relationships and occupation do not count as physical traits. No actor appearance, film name or later plot outcome imported.'))
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='supporting',editorial_note='Editorial supporting-cast selection, not an explicit publisher ranking or exhaustive cast. Freddy Holt is a minor school participant within this broader category.',reviewed_on='2026-11-14'))
 if slug=='freddy-holt':
  f='assertion:cast07:freddy-holt:nose';t['assertion'].append(dict(id=f,subject_id=c,predicate='physical-feature',value_text='A prominent nose.',context_work_id=w,story_stage='School-era description in the novel index; exact scene unverified.',verification='reference-reviewed',spoiler=False));t['physical_feature'].append(dict(assertion_id=f,category='face'));t['evidence'].append(dict(assertion_id=f,source_id=source,locator='Characters → Holt, Freddy, The Beak',stance='supports',checked_on='2026-11-14',scope_note='Single visible facial trait from the official literary index. Not a full portrait or inference from a nickname alone; the index explicitly describes the nose.'))
for d in docs:
 for a in d['tables'].get('assertion',[]):
  if a['predicate']=='appearance' and a.get('context_work_id')==w:
   t['character_role'].append(dict(appearance_assertion_id=a['id'],character_id=a['subject_id'],work_id=w,role='primary' if a['subject_id']=='character:carrie-white' else 'supporting',editorial_note='Editorial prominence classification in this partial literary cast. It does not certify complete coverage.',reviewed_on='2026-11-14'))
r.joinpath('reviewed/supplement-carrie-cast-07.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn='2026-11-14',scope='Partial cast: eight literary participants. Only Freddy Holt adds a newly checked physical trait; five other new people await physical evidence.',tables=t),ensure_ascii=False,indent=2)+'\n')
