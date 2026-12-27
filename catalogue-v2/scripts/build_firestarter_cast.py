"""Frozen partial literary cast review, 2026-11-15."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
filename='supplement-firestarter-cast-18.json'
docs=[json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name!=filename]
w='work:novel:firestarter';s='source:bibliography:19267e0da8ca8706170946ab';day='2026-11-15'
t={k:[] for k in ['entity','character','place','source_document','assertion','evidence','physical_feature','character_role','name_variant','research_task']}
review='source:cast18:winter-firestarter'
t['source_document'].append(dict(id=review,url='https://fanac.org/fanzines/Fantasy_Newsletter/fantasy_newsletter_30.pdf',title='Douglas E. Winter — Shadowings, Fantasy Newsletter 30, November 1980, p. 28',source_kind='secondary-reference',retrieved_on=day,license_notice='Signed literary criticism preserved in the FANAC scan archive. Short original factual paraphrases only; no review prose, book passage or artwork redistributed.'))
entries=[('andy-mcgee','Andy McGee','McGee, Andrew (Andy)'),('vicky-mcgee','Vicky McGee','McGee, Vicky; Tomlinson, Vicky'),('john-rainbird','John Rainbird','Rainbird, John'),('cap-hollister','Cap Hollister','Hollister, Captain (Cap)'),('irv-manders','Irv Manders','Manders, Irv'),('norma-manders','Norma Manders','Manders, Norma; Breedlove, Norma'),('herman-pynchot','Dr. Herman Pynchot','Pynchot, Dr. Herman'),('joseph-wanless','Dr. Joseph Wanless','Wanless, Dr. Joseph'),('albert-steinowitz','Albert Steinowitz','Steinowitz, Albert'),('patrick-hockstetter-firestarter','Patrick Hockstetter (Firestarter)','Hockstetter, Patrick'),('ralph-baxter','Ralph Baxter','Baxter, Ralph'),('peter-drabble','Peter Drabble','Drabble, Peter')]
for slug,label,locator in entries:
 c='character:'+slug;a='assertion:cast18:'+slug
 t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
 t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Novel participation; later fates, adaptations and other books excluded.',verification='reference-reviewed',spoiler=False))
 t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → '+locator,stance='supports',checked_on=day,scope_note='Literary identity only. The Firestarter psychologist is not merged with a same-named IT character; Cap Hollister is not inferred to be an Institute character. No actor likeness, later fate or unstated physical trait imported.'))
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if slug=='andy-mcgee' else 'supporting',narrative_layer='outer-story',editorial_note='Editorial prominence within a partial literary selection, not a source-issued ranking.',reviewed_on=day))
for d in docs:
 for a in d['tables'].get('assertion',[]):
  if a['predicate']=='appearance' and a.get('context_work_id')==w:
   t['character_role'].append(dict(appearance_assertion_id=a['id'],character_id=a['subject_id'],work_id=w,role='primary' if a['subject_id']=='character:charlie-mcgee' else 'supporting',narrative_layer='outer-story',editorial_note='Editorial classification in a partial cast. The horse remains an animal character; existing work/stage-specific traits remain separate.',reviewed_on=day))
stage='Rainbird’s established appearance quoted in the 1980 novel review; later story changes excluded.'
for category,text in [('height','Height: 6 feet 10 inches.'),('hair','Black hair tied back in a short ponytail.'),('face','Extensive facial scarring.'),('eyes','Left eye absent.')]:
 a='assertion:cast18:physical:john-rainbird:'+category
 t['assertion'].append(dict(id=a,subject_id='character:john-rainbird',predicate='physical-feature',value_text=text,context_work_id=w,story_stage=stage,verification='reference-reviewed',spoiler=False))
 t['physical_feature'].append(dict(assertion_id=a,category=category));t['evidence'].append(dict(assertion_id=a,source_id=review,locator='Printed p. 28 (PDF page 28), Shadowings: Rainbird description reproduced from the novel.',stance='supports',checked_on=day,scope_note='Signed criticism by Douglas E. Winter quotes the literary description. The review, not the hosting archive, is the source. Reference review only: no complete named-edition/page verification or screen likeness. Injury cause and ethnicity are not inferred from appearance.'))
for c,name,note in [('character:vicky-mcgee','Vicky Tomlinson','Explicit maiden name in the novel index.'),('character:norma-manders','Norma Breedlove','Explicit maiden name in the novel index.')]:
 t['name_variant'].append(dict(entity_id=c,name=name,context_work_id=w,note=note+' Same person; not another identity.'))
for slug,label,text,locator in [('slumberland-motel','Slumberland Motel','A motel owned by Lena and Sam Cunningham.','Cunningham, Lena; Cunningham, Sam'),('bradford-general-store','Bradford General Store','A general store owned by Jake Rowley.','Rowley, Jake')]:
 c='place:'+slug;t['entity'].append(dict(id=c,kind='place',label=label,slug=slug));t['place'].append(dict(id=c,place_kind='fictional'))
 for predicate,value in [('place-appearance',None),('environment-description',text)]:
  a='assertion:cast18:'+slug+':'+predicate;row=dict(id=a,subject_id=c,predicate=predicate,context_work_id=w,story_stage='Novel-index setting; individual scene not specified.',verification='reference-reviewed',spoiler=False)
  if value:row['value_text']=value
  else:row['object_id']=w
  t['assertion'].append(row);t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Characters → '+locator,stance='supports',checked_on=day,scope_note='Limited functional setting orientation only. No address, architecture, filming location or exact geographic coordinates inferred.'))
t['research_task'].append(dict(id='research:firestarter:charlie-age',entity_id='character:charlie-mcgee',source_id=s,reason='age-conflict',detail='The official From the Flap calls Charlie eight, while Characters calls her seven. Review narrative stage and edition context before asserting an age; do not use age as a visible feature or transfer screen ages.'))
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,scope='Partial Firestarter cast: fourteen outer-story characters, including the existing Charlie McGee and Necromancer. Twelve new humans, four sourced Rainbird traits and two limited place orientations. No work, edition or production duplicates.',tables=t),ensure_ascii=False,indent=2)+'\n')
