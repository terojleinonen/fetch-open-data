"""Frozen partial literary cast and Portuguese preview review, 2026-11-15."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];w='work:novel:needful-things';day='2026-11-15'
s='source:bibliography:e02d3081d1c5b04ff3050351';preview='source:cast21:suma-needful-things';v='version:novel:needful-things:pt-suma-2020';ed='edition:needful-things:suma-9788556511003';pub='assertion:cast21:publication:suma'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!='supplement-needful-things-cast-21.json'];existing={x['id'] for d in old for x in d.get('entity',[])}
t={k:[] for k in ['entity','character','place','source_document','work_version','edition','assertion','evidence','physical_feature','character_role','name_variant']}
t['source_document'].append(dict(id=preview,url='https://cdl-static.s3-sa-east-1.amazonaws.com/trechos/9788556511003.pdf',title='Trocas macabras — Suma publisher preview, Regiane Winarski translation, 2020',source_kind='publisher',retrieved_on=day,license_notice='All rights reserved by author and publisher. Short original factual paraphrases only; no book prose, scans or artwork redistributed.'))
t['work_version'].append(dict(id=v,work_id=w,label='Portuguese translation by Regiane Winarski, Suma 2020 publisher preview; not collated against English',version_kind='translation',assertion_id=pub));t['edition'].append(dict(id=ed,version_id=v,isbn='9788556511003',publisher='Suma / Editora Schwarcz',publication_year=2020,assertion_id=pub))
def claim(slug,subject,predicate,text,locator,stage,translated=False,category=None):
 a='assertion:cast21:'+slug;row=dict(id=a,subject_id=subject,predicate=predicate,context_work_id=w,story_stage=stage,verification='reference-reviewed',spoiler=False)
 if text:row['value_text']=text
 else:row['object_id']=w
 if translated:row['context_version_id']=v
 t['assertion'].append(row);ev=dict(assertion_id=a,source_id=preview if translated else s,locator=locator,stance='supports',checked_on=day,scope_note='Limited literary evidence only; source scene, recollection and translation remain scoped. No actor likeness, diagnosis, permanent clothing or unstated architecture inferred. No later fate imported.')
 if translated:ev['edition_id']=ed
 t['evidence'].append(ev)
 if category:t['physical_feature'].append(dict(assertion_id=a,category=category))
 return a
claim('publication:suma',w,'publication','Trocas macabras, Regiane Winarski translation, Suma first edition 2020, ISBN 9788556511003.','PDF page 6, copyright/CIP panel','Publisher sample metadata only.',True)
features={
 'polly-chalmers':('build','Narrow hips.','Printed p. 23 / PDF page 23','Brian sees Polly outside the new shop before its opening.'),
 'danforth-keeton':('clothing','Wears a suit.','Printed p. 15 / PDF page 15','Town-square introduction: Keeton on the courthouse steps.'),
 'eddie-warburton':('clothing','Wears a work uniform.','Printed p. 15 / PDF page 15','Town-square introduction: Warburton on the municipal-building steps.'),
 'lenore-potter':('hair','Permed hair.','Printed p. 16 / PDF page 16','Town-square introduction: Lenore heading toward Western Auto.'),
 'myrtle-keeton':('eyes','Puffy eyes.','Printed p. 16 / PDF page 16','Town-square introduction; temporary visible condition, duration unspecified.'),
 'ace-merrill':('clothing','A motorcycle jacket with buckles and zippers, and motorcycle boots.','Printed p. 17 / PDF page 17','Narrator’s recollection of Ace during his school years; not his current adult outfit.')}
entries=[('alan-pangborn','Alan Pangborn','Pangborn, Alan J.'),('leland-gaunt','Leland Gaunt','Synopsis'),('polly-chalmers','Polly Chalmers','Chalmers, Patricia (Polly)'),('brian-rusk','Brian Rusk','Rusk, Brian'),('cora-rusk','Cora Rusk','Rusk, Cora'),('sean-rusk','Sean Rusk','Rusk, Sean'),('myra-evans','Myra Evans','Evans, Myra Josephine'),('nettie-cobb','Nettie Cobb','Cobb, Netitia (Nettie)'),('wilma-jerzyck','Wilma Jerzyck','Jerzyck, Wilma Wadlowski'),('danforth-keeton','Danforth Keeton','Keeton, Danforth (Buster)'),('myrtle-keeton','Myrtle Keeton','Keeton, Myrtle'),('eddie-warburton','Eddie Warburton','Warburton, Eddie'),('lenore-potter','Lenore Potter','Potter, Lenore'),('ace-merrill','Ace Merrill','Merrill, John (Ace)'),('henry-beaufort','Henry Beaufort','Beaufort, Henry'),('hugh-priest','Hugh Priest','Priest, Hugh Albert'),('john-lapointe','John LaPointe','LaPointe, John'),('sally-ratcliffe','Sally Ratcliffe','Ratcliffe, Sally')]
for slug,label,locator in entries:
 c='character:'+slug
 if c not in existing:t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
 prior=[a for d in old for a in d.get('assertion',[]) if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler',False)]
 if prior:a=prior[0]['id']
 elif slug in features:
  _,_,loc,stage=features[slug];a=claim(slug,c,'appearance',None,loc,stage,True)
 else:a=claim(slug,c,'appearance',None,'Characters → '+locator,'Novel-index participation; individual scene not specified.')
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if slug in ['alan-pangborn','leland-gaunt','polly-chalmers','brian-rusk'] else 'supporting',narrative_layer='outer-story',editorial_note='Editorial prominence in a partial literary selection; not a complete cast or source-issued ranking. Recurrent characters keep their existing identities.',reviewed_on=day))
 if slug in features:
  cat,text,loc,stage=features[slug];claim('physical:'+slug,c,'physical-feature',text,loc,stage,True,cat)
for c,name in [('polly-chalmers','Patricia Chalmers'),('ace-merrill','John Merrill'),('danforth-keeton','Buster Keeton')]:t['name_variant'].append(dict(entity_id='character:'+c,name=name,context_work_id=w,note='Expanded name or nickname explicitly given in the official literary index.'))
places=[('castle-rock-bandstand','Castle Rock bandstand','A bandstand in the central town square; its steps are splintered and need sanding and paint.','Printed p. 13 / PDF page 13','Opening town-square introduction.',True),('mellow-tiger','Mellow Tiger','Henry Beaufort’s bar, with a jukebox and an outdoor parking area.','Printed pp. 17–18 / PDF pages 17–18; official Characters → Beaufort, Henry','Opening town introduction.',True),('needful-things-shop','Needful Things','A shop on Main Street with a dark-green fabric awning and a large obscured display window.','Printed pp. 18, 21–24 / PDF pages 18, 21–24','Shop exterior before opening; not a description of its later interior.',True),('you-sew-and-sew','You Sew and Sew','Polly Chalmers’s sewing shop.','Printed p. 23 / PDF page 23','Brian sees the sewing-shop owner outside the new shop.',True)]
for slug,label,text,loc,stage,translated in places:
 c='place:'+slug
 if c not in existing:t['entity'].append(dict(id=c,kind='place',label=label,slug=slug));t['place'].append(dict(id=c,place_kind='fictional'))
 claim(slug+':appearance',c,'place-appearance',None,loc,stage,translated);claim(slug+':environment',c,'environment-description',text,loc,stage,translated)
t['evidence'].append(dict(assertion_id='assertion:cast21:mellow-tiger:environment',source_id=s,locator='Characters → Beaufort, Henry',stance='supports',checked_on=day,scope_note='Supports bar ownership and function only; jukebox and parking-area details come from the separately scoped Portuguese preview.'))
r.joinpath('reviewed','supplement-needful-things-cast-21.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,scope='Partial Needful Things cast: 18 outer-story characters, 16 new identities; six scene-specific visible descriptions in a separately scoped Portuguese preview. Two new places and two existing-place descriptions. No edition duplicate work.',tables=t),ensure_ascii=False,indent=2)+'\n')
