"""Frozen partial literary cast review, 2026-11-15."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
filename='supplement-green-mile-cast-17.json'
docs=[json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name!=filename]
w='work:novel:green-mile-the-complete-serial-novel'
s='source:bibliography:3d4c62bb38812e64bc6cf95e'
ps='source:cast17:green-mile-hodder'
day='2026-11-15'
t={k:[] for k in ['entity','character','place','source_document','assertion','evidence','physical_feature','character_role','name_variant']}
t['source_document'].append(dict(id=ps,url='https://www.hodder.co.uk/titles/stephen-king-3/the-green-mile/9781399762694/',title='Hodder & Stoughton — The Green Mile, public book description',source_kind='publisher',retrieved_on=day,license_notice='Short original factual paraphrases only; no source prose or artwork redistributed.'))
entries=[('paul-edgecombe','Paul Edgecombe','Edgecombe, Paul'),('brutus-howell','Brutus Howell','Howell, Brutus (Brutal)'),('percy-wetmore','Percy Wetmore','Wetmore, Percy'),('eduard-delacroix','Eduard Delacroix','Delacroix, Eduard'),('william-wharton','William Wharton','Wharton, William (Wild Bill)'),('hal-moores','Hal Moores','Moores, Hal'),('melinda-moores','Melinda Moores','Moores, Melinda'),('dean-stanton','Dean Stanton','Stanton, Dean'),('harry-terwilliger','Harry Terwilliger','Terwilliger, Harry'),('elaine-connelly','Elaine Connelly','Connelly, Elaine'),('brad-dolan','Brad Dolan','Dolan, Brad'),('mr-jingles','Mr. Jingles','Mr. Jingles'),('sam-hollis','Sam Hollis','Hollis, Sam')]
# Janice belongs to the outer story, not a fictional story told by its narrator.
entries.append(('janice-edgecombe','Janice Edgecombe','Edgecombe, Janice'))
for slug,label,locator in entries:
 c='character:'+slug;a='assertion:cast17:'+slug
 t['entity'].append(dict(id=c,kind='character',label=label,slug=slug))
 t['character'].append(dict(id=c,character_kind='animal' if slug=='mr-jingles' else 'human'))
 t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Novel participation; prison and retirement-home phases not combined into a physical portrait.',verification='reference-reviewed',spoiler=False))
 t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → '+locator,stance='supports',checked_on=day,scope_note='Literary identity only. No actor likeness, later bodily condition or plot outcome imported. The six serial parts remain publication parts of one novel.'))
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if slug=='paul-edgecombe' else 'supporting',narrative_layer='outer-story',editorial_note='Editorial prominence in a partial selection, not a source-issued ranking. Recollections and the framing narrative belong to the outer story.',reviewed_on=day))
for d in docs:
 for a in d['tables'].get('assertion',[]):
  if a['predicate']=='appearance' and a.get('context_work_id')==w:
   t['character_role'].append(dict(appearance_assertion_id=a['id'],character_id=a['subject_id'],work_id=w,role='primary',narrative_layer='outer-story',editorial_note='John Coffey’s role is editorial; his pre-existing height evidence remains separate.',reviewed_on=day))
for slug,category,text,locator,stage in [('sam-hollis','build','A large build.','Hollis, Sam','During the search described in the novel index; later events excluded.'),('mr-jingles','species','A mouse.','Mr. Jingles','The mouse associated with Eduard Delacroix; later bodily states excluded.')]:
 a='assertion:cast17:physical:'+slug
 t['assertion'].append(dict(id=a,subject_id='character:'+slug,predicate='physical-feature',value_text=text,context_work_id=w,story_stage=stage,verification='reference-reviewed',spoiler=False))
 t['physical_feature'].append(dict(assertion_id=a,category=category))
 t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → '+locator,stance='supports',checked_on=day,scope_note='One explicit visible form/build fact only. No precise weight, fur colour, species subtype or actor-derived anatomy inferred.'))
t['name_variant'].append(dict(entity_id='character:mr-jingles',name='Steamboat Willie',context_work_id=w,note='Earlier name explicitly linked to the same mouse by the official index; not an extra animal identity or a franchise character.'))
for slug,label,text,source,locator,stage in [('green-mile-e-block','E Block (the Green Mile)','The prison’s death-row block has a broad central corridor with green linoleum flooring.',ps,'Public book description: E Block corridor and its floor.','The prison narrative; later changes excluded.'),('georgia-pines','Georgia Pines','A retirement home where Paul Edgecombe and Elaine Connelly are residents.',s,'Characters → Connelly, Elaine; Avery, Kent; Howland, Chuck','Retirement-home framing narrative; not the 1932 prison setting.')]:
 c='place:'+slug;t['entity'].append(dict(id=c,kind='place',label=label,slug=slug));t['place'].append(dict(id=c,place_kind='fictional'))
 for predicate,value in [('place-appearance',None),('environment-description',text)]:
  a='assertion:cast17:'+slug+':'+predicate;row=dict(id=a,subject_id=c,predicate=predicate,context_work_id=w,story_stage=stage,verification='reference-reviewed',spoiler=False)
  if value:row['value_text']=value
  else:row['object_id']=w
  t['assertion'].append(row);t['evidence'].append(dict(assertion_id=a,source_id=source,locator=locator,stance='supports',checked_on=day,scope_note='Limited literary orientation. E Block is a part of the existing Cold Mountain prison, not another prison identity. No film set, real address or unmentioned architecture inferred.'))
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,scope='Partial Green Mile cast: fifteen outer-story characters including the existing John Coffey and the mouse Mr. Jingles. Fourteen new identities, two limited physical descriptions and two places. No new literary work or film cast imported.',tables=t),ensure_ascii=False,indent=2)+'\n')
