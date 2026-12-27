"""Frozen partial literary cast and English publisher excerpt review, 2026-11-15."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];w='work:novel:geralds-game';day='2026-11-15';s='source:bibliography:f2a072a854e35a431dfc6db4';preview='source:cast22:scribner-geralds-game'
t={k:[] for k in ['entity','character','place','source_document','assertion','evidence','physical_feature','character_role','name_variant']}
t['source_document'].append(dict(id=preview,url='https://www.simonandschuster.com/books/Geralds-Game/Stephen-King/9781501144202',title='Gerald’s Game — Simon & Schuster official publisher page, chapter 1 excerpt',source_kind='publisher',retrieved_on=day,license_notice='All rights reserved by author and publisher. Short original factual paraphrases only; no excerpt prose or artwork redistributed.'))
def claim(slug,subject,predicate,locator,stage,text=None,category=None,publisher=False):
 a='assertion:cast22:'+slug;row=dict(id=a,subject_id=subject,predicate=predicate,context_work_id=w,story_stage=stage,verification='reference-reviewed',spoiler=False)
 if text:row['value_text']=text
 else:row['object_id']=w
 t['assertion'].append(row);t['evidence'].append(dict(assertion_id=a,source_id=preview if publisher else s,locator=locator,stance='supports',checked_on=day,scope_note='Literary identity or visible fact only, scoped to the stated scene. Publisher excerpt reference review, not complete novel or named-edition collation. No film likeness, sexual detail, mental-health diagnosis or derogatory character judgment imported.'))
 if category:t['physical_feature'].append(dict(assertion_id=a,category=category))
 return a
entries=[('jessie-burlingame','Jessie Burlingame','Burlingame, Jessie Angela'),('gerald-burlingame','Gerald Burlingame','Burlingame, Gerald'),('william-mahout','William Mahout','Mahout, William'),('tom-mahout','Tom Mahout','Mahout, Tom'),('sally-mahout','Sally Mahout','Mahout, Sally'),('maddy-mahout','Maddy Mahout','Mahout, Maddy'),('ruth-neary','Ruth Neary','Neary, Ruth'),('nora-callighan','Nora Callighan','Callighan, Nora'),('megan-landis','Megan Landis','Landis, Megan'),('bill-dunn','Bill Dunn','Dunn, Bill')]
stages={'gerald-burlingame':'Adult Gerald in the opening bedroom scene, chapter 1; later events excluded.','william-mahout':'Jessie’s recollection of William’s ninth-birthday party; childhood hair only, not adult appearance.'}
for slug,label,locator in entries:
 c='character:'+slug;t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='human'))
 a=claim(slug,c,'appearance','Characters → '+locator,stages.get(slug,'Novel-index participation; individual scene not specified.'))
 t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if slug=='jessie-burlingame' else 'supporting',narrative_layer='outer-story',editorial_note='Editorial selection in a partial literary cast. Childhood recollections are part of the outer story; people are not duplicated as voices or younger selves.',reviewed_on=day))
for n,(category,text,locator) in enumerate([
 ('face','A broad, heavy face.','Chapter 1 excerpt, first description of Gerald’s grin and the following face description'),
 ('skin','Pink facial skin.','Chapter 1 excerpt, first description of Gerald’s face'),
 ('hair','Black hair receding to a narrow widow’s peak.','Chapter 1 excerpt, first hair description and the following paragraph on the narrowing hairline'),
 ('eyes','Blue eyes.','Chapter 1 excerpt, description when Gerald’s eyes open wide'),
 ('clothing','Gold-rimmed spectacles.','Chapter 1 excerpt, description of his eyes behind spectacles'),
 ('build','Plump calves.','Chapter 1 excerpt, description as Gerald rocks backward')],1):
 claim('physical:gerald:'+str(n),'character:gerald-burlingame','physical-feature',locator,stages['gerald-burlingame'],text,category,True)
claim('physical:william:hair','character:william-mahout','physical-feature','Chapter 1 excerpt, recollection of William laughing at his ninth-birthday party',stages['william-mahout'],'Long enough hair to hang down over his face when he bends forward.','hair',True)
for name in ['Jessie Angela Burlingame','Jessie Mahout']:
 t['name_variant'].append(dict(entity_id='character:jessie-burlingame',name=name,context_work_id=w,note='Official index explicitly identifies the full or maiden name; the younger Jessie is the same person.'))
t['name_variant'].append(dict(entity_id='character:william-mahout',name='Will Mahout',context_work_id=w,note='Chapter 1 uses Will and William for Jessie’s brother in the same childhood recollection.'))
c='place:burlingame-summer-house';t['entity'].append(dict(id=c,kind='place',label='Burlingame summer house',slug='burlingame-summer-house'));t['place'].append(dict(id=c,place_kind='fictional'))
stage='Opening chapter bedroom and back-door setting; later damage or events excluded.'
loc='Chapter 1 excerpt, opening back-door paragraphs and bedroom descriptions around the dresser and bathroom door'
claim('summer-house:appearance',c,'place-appearance',loc,stage,publisher=True)
claim('summer-house:environment',c,'environment-description',loc,stage,'A lakeside summer house with a bedroom’s high white ceiling, mahogany bedposts and a dresser beside the bathroom door. Its back-door jamb swells in autumn.',publisher=True)
r.joinpath('reviewed','supplement-geralds-game-cast-22.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,scope='Partial Gerald’s Game literary cast: ten new human identities, six categories of adult Gerald’s appearance, one childhood hair feature for William and one summer-house setting. No film traits or separate inner-voice identities.',tables=t),ensure_ascii=False,indent=2)+'\n')
