"""Frozen partial literary cast and Portuguese publisher-preview review, 2026-11-15."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
w='work:novel:dark-half';s='source:bibliography:bf8eba740ae3cbacbd315775';day='2026-11-15'
v='version:novel:dark-half:pt-suma-2019';edition='edition:dark-half:suma-9788556510778';preview='source:cast20:suma-dark-half';pub='assertion:cast20:publication:suma'
t={k:[] for k in ['entity','character','place','source_document','work_version','edition','assertion','evidence','physical_feature','character_role','name_variant']}
t['source_document'].append(dict(id=preview,url='https://www.companhiadasletras.com.br/trechos/28000547.pdf',title='A metade sombria — Suma publisher preview, translation by Regiane Winarski, 2019',source_kind='publisher',retrieved_on=day,license_notice='Copyright Stephen King 1989; Portuguese edition Editora Schwarcz/Suma 2019. Short original factual paraphrases only. No excerpt prose, scan or artwork redistributed.'))
t['work_version'].append(dict(id=v,work_id=w,label='Portuguese translation by Regiane Winarski, Suma 2019 publisher preview; not collated against English',version_kind='translation',assertion_id=pub))
t['edition'].append(dict(id=edition,version_id=v,isbn='9788556510778',publisher='Suma / Editora Schwarcz',publication_year=2019,assertion_id=pub))
t['assertion'].append(dict(id=pub,subject_id=w,predicate='publication',context_work_id=w,context_version_id=v,value_text='A metade sombria, translated by Regiane Winarski, Suma, first Portuguese edition 2019, ISBN 9788556510778.',verification='reference-reviewed',spoiler=False))
t['evidence'].append(dict(assertion_id=pub,source_id=preview,locator='PDF page 6, copyright/CIP panel (zero-based page index 5)',stance='supports',checked_on=day,scope_note='Publication and translation metadata printed in the publisher sample. This creates a version and edition, not another literary work.',edition_id=edition))
entries=[('thad-beaumont','Thad Beaumont','Beaumont, Thaddeus (Thad)'),('liz-beaumont','Liz Beaumont','Beaumont, Elizabeth (Liz)'),('wendy-beaumont','Wendy Beaumont','Beaumont, Wendy'),('william-beaumont','William Beaumont','Beaumont, William'),('alan-pangborn','Alan Pangborn','Pangborn, Alan J.'),('george-stark','George Stark','Stark, George'),('rick-cowley','Rick Cowley','Cowley, Rick'),('miriam-cowley','Miriam Cowley','Cowley, Miriam'),('rawlie-delesseps','Rawlie DeLesseps','DeLesseps, Rawlie'),('homer-gamache','Homer Gamache','Gamache, Homer'),('hugh-pritchard','Hugh Pritchard','Pritchard, Hugh'),('lester-albertson','Dr. Lester Albertson','Albertson, Dr. Lester'),('alexis-machine','Alexis Machine','Machine, Alexis'),('jack-rangely','Jack Rangely','Rangely, Jack')]
scoped={'thad-beaumont':('Printed p. 26 / PDF page 23','Adult Thad reading the People article at home.'),'liz-beaumont':('Printed p. 28 / PDF page 25','Posed cemetery photograph described in the fictional People article.'),'alexis-machine':('Printed p. 23 / PDF page 20','Embedded George Stark fiction, The Way to Babylon epigraph.'),'jack-rangely':('Printed p. 23 / PDF page 20','Embedded George Stark fiction, The Way to Babylon epigraph.')}
for slug,label,locator in entries:
 c='character:'+slug;a='assertion:cast20:'+slug;embedded=slug in ['alexis-machine','jack-rangely']
 if slug!='homer-gamache':
  t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='supernatural' if slug=='george-stark' else 'human'))
 row=dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage=scoped[slug][1] if slug in scoped else 'Novel-index participation; later fates and screen adaptations excluded.',verification='reference-reviewed',spoiler=False)
 if slug in scoped:row['context_version_id']=v
 t['assertion'].append(row)
 ev=dict(assertion_id=a,source_id=preview if slug in scoped else s,locator=scoped[slug][0] if slug in scoped else 'Characters → '+locator,stance='supports',checked_on=day,scope_note='Literary participation only. Embedded fiction is not outer-story action; no actor likeness or later fate imported.')
 if slug in scoped:ev['edition_id']=edition
 t['evidence'].append(ev)
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='unclassified' if embedded else ('primary' if slug in ['thad-beaumont','george-stark'] else 'supporting'),narrative_layer='embedded-story' if embedded else 'outer-story',editorial_note='Editorial selection in a partial literary cast. George Stark is separately embodied in the outer story, not simply merged into the author as an alias.',reviewed_on=day))
for slug,category,text in [('thad-beaumont','markings','A small white scar high on the forehead.'),('liz-beaumont','clothing','Black clothing in the posed cemetery photograph.'),('alexis-machine','build','Long, strong fingers.'),('jack-rangely','build','Large hands.'),('homer-gamache','other-visible','Has a prosthetic arm.')]:
 a='assertion:cast20:physical:'+slug;is_preview=slug in scoped
 row=dict(id=a,subject_id='character:'+slug,predicate='physical-feature',value_text=text,context_work_id=w,story_stage=scoped[slug][1] if is_preview else 'Novel-index description; later events excluded.',verification='reference-reviewed',spoiler=False)
 if is_preview:row['context_version_id']=v
 t['assertion'].append(row);t['physical_feature'].append(dict(assertion_id=a,category=category))
 ev=dict(assertion_id=a,source_id=preview if is_preview else s,locator=scoped[slug][0] if is_preview else 'Characters → Gamache, Homer',stance='supports',checked_on=day,scope_note='One limited visible feature only, not a complete portrait. Portuguese wording paraphrased without asserting English-edition equivalence. Temporary photo clothing is not an everyday costume. Prosthesis side, cause and diagnosis are not inferred; later violence omitted.')
 if is_preview:ev['edition_id']=edition
 t['evidence'].append(ev)
for c,name,note in [('thad-beaumont','Thaddeus Beaumont','Expanded name in the official index.'),('liz-beaumont','Elizabeth Stevens','Explicit maiden name in the official index.')]:
 t['name_variant'].append(dict(entity_id='character:'+c,name=name,context_work_id=w,note=note))
for slug,label,text,locator,src in [('bergenfield-county-hospital','Bergenfield County Hospital','A county hospital with an emergency department and an operating room.','Printed pp. 16–19 / PDF pages 12–15, prologue hospital and operation scenes',preview),('you-sew-and-sew','You Sew and Sew','A shop owned by Patricia “Polly” Chalmers.','Characters → Chalmers, Patricia (Polly)',s)]:
 c='place:'+slug;t['entity'].append(dict(id=c,kind='place',label=label,slug=slug));t['place'].append(dict(id=c,place_kind='fictional'))
 for predicate,value in [('place-appearance',None),('environment-description',text)]:
  a='assertion:cast20:'+slug+':'+predicate;row=dict(id=a,subject_id=c,predicate=predicate,context_work_id=w,story_stage='Prologue hospital setting.' if src==preview else 'Novel-index setting.',verification='reference-reviewed',spoiler=False)
  if value:row['value_text']=value
  else:row['object_id']=w
  if src==preview:row['context_version_id']=v
  t['assertion'].append(row)
  ev=dict(assertion_id=a,source_id=src,locator=locator,stance='supports',checked_on=day,scope_note='Limited functional orientation only; no architecture, address, coordinates or real-world hospital identity inferred. Shop merchandise is not inferred from its name.')
  if src==preview:ev['edition_id']=edition
  t['evidence'].append(ev)
r.joinpath('reviewed','supplement-dark-half-cast-20.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,scope='Partial Dark Half literary cast: twelve outer-story and two embedded-story identities; five single-category visible descriptions, four scoped to the Portuguese publisher preview. Two limited places. No new work or screen identity.',tables=t),ensure_ascii=False,indent=2)+'\n')
