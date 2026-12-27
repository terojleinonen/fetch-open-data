"""Partial names-only cast review of eight novels, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-29.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'desperation':[
('David Carver (Desperation)','david-carver-desperation','From the Flap: David Carver',1),('Johnny Marinville (Desperation)','johnny-marinville-desperation','From the Flap: Johnny Marinville',0),('Collie Entragian (Desperation)','collie-entragian-desperation','From the Flap: Collie Entragian',0),('Tak (Desperation)','tak-desperation','Synopsis: Tak',0)],
'doctor-sleep':[
('Danny Torrance','danny-torrance','Synopsis: Dan Torrance; continuation of his Overlook childhood',1),('Abra Stone','abra-stone','Synopsis: Abra Stone',1),('The True Knot','true-knot','Synopsis: The True Knot',0),('Rose the Hat','rose-the-hat','Hachette publisher description: Rose the Hat',0)],
'joyland':[
('Devin Jones','devin-jones','Synopsis: Devin Jones',1),('Tom Kennedy','tom-kennedy','Synopsis: Tom Kennedy',0),('Erin Cook','erin-cook','Synopsis: Erin Cook',0),('Linda Gray','linda-gray','Synopsis: Linda Gray',0),('Mike Ross','mike-ross','Synopsis: Mike Ross',0),('Annie (Joyland)','annie-joyland','Synopsis: Annie, Mike Ross’s mother',0)],
'end-of-watch':[
('Bill Hodges','bill-hodges','Synopsis: Bill Hodges',1),('Holly Gibney','holly-gibney','Synopsis: Holly Gibney',1),('Brady Hartsfield','brady-hartsfield','From the Flap: Brady Hartsfield',0),('Jerome Robinson','jerome-robinson','From the Flap: Jerome Robinson',0),('Barbara (End of Watch)','barbara-end-of-watch','From the Flap: Barbara, Jerome Robinson’s sister',0)],
'fairy-tale':[
('Charlie Reade','charlie-reade','Synopsis: Charlie Reade',1),('Radar (Fairy Tale)','radar-fairy-tale','Synopsis: Radar, the dog',0),('Howard Bowditch','howard-bowditch','Synopsis: Howard Bowditch',0)],
'under-the-dome':[
('Dale Barbara','dale-barbara','Dale Barbara',1),('Big Jim Rennie','big-jim-rennie','Jim Rennie, Sr.',0),('Joseph McClatchey','joseph-mcclatchey','Joseph McClatchey',0),('Julia Shumway','julia-shumway','Julia Shumway',1),('Horace Greeley (Under the Dome)','horace-greeley-dog','Horace Greeley',0),('Junior Rennie','junior-rennie','Jim Rennie, Jr.',0),('Rose Twitchell','rose-twitchell','Rose Twitchell',0),('Andy Sanders','andy-sanders','Andy Sanders',0),('Colonel James O. Cox','james-o-cox','Col. James O. Cox, U.S. Army',0),('Rusty Everett','rusty-everett','Eric Everett',0),('Andrea Grinnell','andrea-grinnell','Andrea Grinnell',0),('Linda Everett','linda-everett','Linda Everett',0),('Romeo Burpee','romeo-burpee','Romeo Burpee',0),('Peter Randolph','peter-randolph','Peter Randolph',0)],
'holly':[
('Holly Gibney','holly-gibney','Synopsis: Holly Gibney',1),('Penny Dahl','penny-dahl','Synopsis: Penny Dahl',0),('Bonnie Dahl','bonnie-dahl','Synopsis: Bonnie Dahl',0),('Rodney Harris','rodney-harris','Synopsis: Professors Rodney and Emily Harris',0),('Emily Harris','emily-harris','Synopsis: Professors Rodney and Emily Harris',0),('Pete (Holly)','pete-holly','Synopsis: Pete, Holly’s investigation partner',0)],
'outsider':[
('Ralph Anderson','ralph-anderson','Synopsis: Ralph Anderson',1),('Terry Maitland','terry-maitland','Synopsis: Terry Maitland',0),('Holly Gibney','holly-gibney','Holly synopsis: retrospective explicitly identifies her detective role in The Outsider',0)]}
extra_sources={
'utd':dict(id='source:cast29:utd-characters',url='https://stephenking.com/promo/utd_widget/characters/characters.html',title='StephenKing.com — Under the Dome, novel character guide',source_kind='official-reference'),
'rose':dict(id='source:cast29:doctor-sleep-hachette',url='https://www.hachette.co.uk/titles/stephen-king-3/doctor-sleep/9781444761191/',title='Hachette UK — Stephen King, Doctor Sleep, publisher description',source_kind='publisher')}
for key,doc in extra_sources.items():
 if doc['url'] in sources:doc['id']=sources[doc['url']]
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original factual metadata only; no source prose or artwork redistributed.'))
for book,entries in configs.items():
 url=f'https://stephenking.com/works/novel/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  row_source=extra_sources['utd']['id'] if book=='under-the-dome' else extra_sources['rose']['id'] if slug=='rose-the-hat' else sources['https://stephenking.com/works/novel/holly.html'] if book=='outsider' and slug=='holly-gibney' else source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='animal' if slug in ['radar-fairy-tale','horace-greeley-dog'] else 'collective' if slug=='true-knot' else 'supernatural' if slug=='tak-desperation' else 'unknown' if slug=='rose-the-hat' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','text-reviewed'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast29:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator='Novel character guide → '+locator if book=='under-the-dome' else locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer='outer-story',editorial_note='Partial names-only selection, not an exhaustive cast. Desperation identities remain separate from their Regulators namesakes. Dan and Danny Torrance use one identity. Quote attributions are not cast appearances. Pete in Holly is not identified as Pete Saubers. The Under the Dome guide is for the novel, not the television continuity.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
