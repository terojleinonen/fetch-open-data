"""Frozen partial literary cast, reviewed 2026-11-14."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
docs=[json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name!='supplement-misery-cast-08.json']
w='work:misery';s='source:misery';t={k:[] for k in ['entity','character','assertion','evidence','character_role']}
for slug,label,entry,hidden in [('bryce-bell','Bryce Bell','Bell, Bryce',False),('charlie-merrill','Charlie Merrill','Merrill, Charlie',False),('duane-kushner','Duane Kushner','Kushner, Duane',True),('trooper-mcknight','Trooper McKnight','McKnight, Trooper',True),('david-wicks','David Wicks','Wicks, Trooper (David)',True),('misery-chastain','Misery Chastain','Chastain, Misery; Synopsis',False)]:
 c='character:'+slug;a='assertion:cast08:'+slug;embedded=slug=='misery-chastain'
 t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
 t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Embedded romance character in Paul Sheldon’s fiction.' if embedded else 'Novel-level participation; exact scene not checked.',verification='reference-reviewed',spoiler=hidden))
 t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → '+entry,stance='supports',checked_on='2026-11-14',scope_note='Official literary reference. The embedded romance heroine is not presented as a participant at Annie’s farmhouse. No physical features or film casting inferred. Later-story police involvement is spoiler-protected.'))
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='unclassified' if embedded else 'supporting',narrative_layer='embedded-story' if embedded else 'outer-story',editorial_note='Partial editorial cast review. An embedded character has no outer-story prominence ranking. Police plot outcomes are not part of the public description.',reviewed_on='2026-11-14'))
for d in docs:
 for a in d['tables'].get('assertion',[]):
  if a['predicate']=='appearance' and a.get('context_work_id')==w:
   t['character_role'].append(dict(appearance_assertion_id=a['id'],character_id=a['subject_id'],work_id=w,role='primary' if a['subject_id'] in ['character:annie-wilkes','character:paul-sheldon'] else 'supporting',narrative_layer='outer-story',editorial_note='Partial editorial prominence classification; not a complete cast or source-provided ranking.',reviewed_on='2026-11-14'))
r.joinpath('reviewed/supplement-misery-cast-08.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn='2026-11-14',scope='Nine selected literary identities: eight outer-story participants and one embedded character. No new physical descriptions.',tables=t),ensure_ascii=False,indent=2)+'\n')
