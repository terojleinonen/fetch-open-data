"""Frozen partial literary cast review, 2026-11-14."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
docs=[json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name!='supplement-christine-cast-09.json']
w='work:christine';s='source:christine';t={k:[] for k in ['entity','character','place','assertion','evidence','character_role']}
for slug,label,entry in [('dennis-guilder','Dennis Guilder','Guilder, Dennis'),('leigh-cabot','Leigh Cabot','Cabot, Leigh'),('will-darnell','Will Darnell','Darnell, Will'),('buddy-repperton','Buddy Repperton','Repperton, Clarence (Buddy)'),('michael-cunningham','Michael Cunningham','Cunningham, Michael'),('regina-cunningham','Regina Cunningham','Cunningham, Regina')]:
 c='character:'+slug;a='assertion:cast09:'+slug;t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
 t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Novel-level participation; individual scene unverified.',verification='reference-reviewed',spoiler=False))
 t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → '+entry,stance='supports',checked_on='2026-11-14',scope_note='Literary identity and participation only. Plot outcomes, later surnames, actor appearance and inferred physical traits excluded.'))
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if slug=='dennis-guilder' else 'supporting',narrative_layer='outer-story',editorial_note='Editorial classification of this partial literary cast, not a publisher ranking or complete cast certification.',reviewed_on='2026-11-14'))
for d in docs:
 for a in d['tables'].get('assertion',[]):
  if a['predicate']=='appearance' and a.get('context_work_id')==w:
   t['character_role'].append(dict(appearance_assertion_id=a['id'],character_id=a['subject_id'],work_id=w,role='primary' if a['subject_id'] in ['character:arnie-cunningham','character:christine'] else 'supporting',narrative_layer='outer-story',editorial_note='Editorial prominence classification. Christine remains an object character, not a human or a separate adaptation identity.',reviewed_on='2026-11-14'))
c='place:darnells-used-auto-parts';t['entity'].append(dict(id=c,kind='place',label='Darnell’s Used Auto Parts',slug='darnells-used-auto-parts'));t['place'].append(dict(id=c,place_kind='fictional'))
for predicate,text in [('place-appearance',None),('environment-description','Vehicle-parts premises where Arnie stores Christine and works on the car.')]:
 a='assertion:cast09:darnells:'+predicate;row=dict(id=a,subject_id=c,predicate=predicate,context_work_id=w,verification='reference-reviewed',spoiler=False,story_stage='Arnie’s restoration work described by the novel index.')
 if text:row['value_text']=text
 else:row['object_id']=w
 t['assertion'].append(row);t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → Darnell, Will',stance='supports',checked_on='2026-11-14',scope_note='Limited functional orientation of the literary premises. No building materials, street address, real scrapyard or film set inferred.'))
r.joinpath('reviewed/supplement-christine-cast-09.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn='2026-11-14',scope='Partial cast: nine identities including the object character; six new human identities and one place, no invented physical traits.',tables=t),ensure_ascii=False,indent=2)+'\n')
