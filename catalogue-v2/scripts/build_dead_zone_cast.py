"""Frozen partial literary cast review, 2026-11-15."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
w='work:novel:dead-zone';s='source:bibliography:c92baaf9bd6099703c7eee3c';day='2026-11-15'
t={k:[] for k in ['entity','character','place','assertion','evidence','physical_feature','character_role','name_variant']}
entries=[('johnny-smith','Johnny Smith','Smith, John'),('sarah-hazlett','Sarah Hazlett','Bracknell, Sarah'),('greg-stillson','Greg Stillson','Stillson, Gregory Ammas'),('herbert-smith','Herbert Smith','Smith, Herbert'),('vera-smith','Vera Helen Smith','Smith, Vera Helen'),('sam-weizak','Dr. Sam Weizak','Weizak, Dr. Sam'),('frank-dodd','Frank Dodd','Dodd, Frank'),('henrietta-dodd','Henrietta Dodd','Dodd, Henrietta'),('chuck-chatsworth','Chuck Chatsworth','Chatsworth, Chuck Murphy'),('roger-chatsworth','Roger Chatsworth','Chatsworth, Roger'),('marie-michaud','Marie Michaud','Michaud, Marie'),('mrs-sylvester-dead-zone','Mrs. Sylvester (The Dead Zone)','Sylvester, Mrs.'),('george-bannerman','George Bannerman','Bannerman, George F.')]
for slug,label,locator in entries:
 c='character:'+slug;a='assertion:cast19:'+slug
 if slug!='george-bannerman':
  t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
 t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Novel participation; later fates and screen adaptations excluded.',verification='reference-reviewed',spoiler=False))
 t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → '+locator,stance='supports',checked_on=day,scope_note='Literary index identity only. Bannerman is the Castle Rock sheriff already recorded for Cujo; no traits transferred between books. No screen likeness or later fate imported.'))
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if slug=='johnny-smith' else 'supporting',narrative_layer='outer-story',editorial_note='Editorial selection in a partial literary cast, not an exhaustive source-issued ranking.',reviewed_on=day))
a='assertion:cast19:physical:sylvester:walker'
t['assertion'].append(dict(id=a,subject_id='character:mrs-sylvester-dead-zone',predicate='physical-feature',value_text='Uses a walker.',context_work_id=w,story_stage='Novel-index description; individual scene and duration unspecified.',verification='reference-reviewed',spoiler=False))
t['physical_feature'].append(dict(assertion_id=a,category='other-visible'))
t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → Sylvester, Mrs.',stance='supports',checked_on=day,scope_note='Visible mobility aid only. No age, diagnosis, permanent disability, body shape or actor likeness inferred. This is a limited single-feature record, not a complete physical portrait.'))
for name in ['John Smith','Frankenstein']:
 t['name_variant'].append(dict(entity_id='character:johnny-smith',name=name,context_work_id=w,note='Official index name or explicit student nickname; not a separate identity or a crossover with the Frankenstein character.'))
t['name_variant'].append(dict(entity_id='character:sarah-hazlett',name='Sarah Bracknell',context_work_id=w,note='Official index explicitly identifies this as Sarah Hazlett’s maiden name.'))
for slug,label,text,locator in [('the-bucket-dead-zone','The Bucket','A tavern run by Henry Burke.','Burke, Henry'),('cathys-roadhouse','Cathy’s Roadhouse','A roadhouse owned by Bruce Carrick.','Carrick, Bruce')]:
 c='place:'+slug;t['entity'].append(dict(id=c,kind='place',label=label,slug=slug));t['place'].append(dict(id=c,place_kind='fictional'))
 for predicate,value in [('place-appearance',None),('environment-description',text)]:
  a='assertion:cast19:'+slug+':'+predicate;row=dict(id=a,subject_id=c,predicate=predicate,context_work_id=w,story_stage='Novel-index setting; individual scene not specified.',verification='reference-reviewed',spoiler=False)
  if value:row['value_text']=value
  else:row['object_id']=w
  t['assertion'].append(row);t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → '+locator,stance='supports',checked_on=day,scope_note='Limited functional setting orientation only; architecture, address and filming locations not inferred. Later events excluded.'))
r.joinpath('reviewed','supplement-dead-zone-cast-19.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,scope='Partial Dead Zone cast: twelve new human identities and one existing Castle Rock sheriff; one visible mobility aid and two limited setting orientations. No adaptation appearance imported.',tables=t),ensure_ascii=False,indent=2)+'\n')
