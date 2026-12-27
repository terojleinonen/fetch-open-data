"""Partial names-only cast review of eight novels, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-28.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'black-house':[
('Jack Sawyer','jack-sawyer','Sawyer, Jack',1),('Henry Leyden','henry-leyden','Leyden, Henry',0),('Dale Gilbertson','dale-gilbertson','Gilbertson, Dale',0),('Judy Marshall','judy-marshall','Marshall, Judy',0),('Fred Marshall','fred-marshall','Marshall, Fred',0),('Tyler Marshall','tyler-marshall','Marshall, Tyler',0),('Charles Burnside','charles-burnside','Burnside, Charles (Burney)',0),('Mr. Munshun','mr-munshun','Malshun, Lord (Mr Munshun)',0),('Beezer St. Pierre','beezer-st-pierre','St Pierre, Armand (Beezer)',0),('Doc Amberson','doc-amberson','Amberson, Reginald (Doc)',0),('Sonny Cantinaro','sonny-cantinaro','Cantinaro, Hubert (Sonny)',0),('Mouse Baumann','mouse-baumann','Baumann, Mouse',0),('Wendell Green','wendell-green','Green, Wendell',0)],
'cycle-of-the-werewolf':[
('Marty Coslaw','marty-coslaw','Coslaw, Marty',1),('Uncle Al (Cycle of the Werewolf)','uncle-al-cycle-werewolf','?, Al',0),('Kate Coslaw','kate-coslaw','Coslaw, Kate',0),('Herman Coslaw','herman-coslaw','Coslaw, Herman',0),('Reverend Lester Lowe','lester-lowe','Lowe, Lester',0),('Lander Neary','lander-neary','Neary, Lander',0),('Stella Randolph','stella-randolph','Randolph, Stella',0),('Arnie Westrum','arnie-westrum','Westrum, Arnie',0),('Alfie Knopfler','alfie-knopfler','Knopfler, Alfie',0),('Milt Sturmfuller','milt-sturmfuller','Sturmfuller, Milt',0)],
'duma-key':[
('Edgar Freemantle','edgar-freemantle','Synopsis: Edgar Freemantle',1),('Wireman (Duma Key)','wireman-duma-key','Synopsis: Wireman',0),('Elizabeth Eastlake','elizabeth-eastlake','Synopsis: Elizabeth Eastlake',0),('Perse (Duma Key)','perse-duma-key','Synopsis: Perse',0),('Dr. Kamen (Duma Key)','dr-kamen-duma-key','From the Flap: Dr. Kamen',0),('Ilse (Duma Key)','ilse-duma-key','From the Flap: Ilse',0)],
'cell':[
('Clayton Riddell','clayton-riddell','Synopsis: Clayton Riddell',1),('Tom McCourt','tom-mccourt','Synopsis: Tom McCourt',0),('Alice (Cell)','alice-cell','Synopsis: Alice',0),('Raggedy Man (Cell)','raggedy-man-cell','Synopsis: Raggedy Man',0),('Johnny (Cell)','johnny-cell','From the Flap: Johnny',0)],
'revival':[
('Jamie Morton','jamie-morton','Synopsis: Jamie Morton',1),('Charles Jacobs','charles-jacobs','Synopsis: Charles Jacobs',0),('Mrs. Jacobs (Revival)','mrs-jacobs-revival','Synopsis: Mrs. Jacobs',0),('Claire (Revival)','claire-revival','Synopsis: Claire',0)],
'11-22-63':[
('Jake Epping','jake-epping','Synopsis: Jake Epping; George Amberson is his assumed identity',1),('Harry Dunning','harry-dunning','Synopsis: Harry Dunning',0),('Al (11/22/63)','al-11-22-63','Synopsis: Al, the diner owner',0),('Sadie Dunhill','sadie-dunhill','Synopsis: Sadie Dunhill',0)],
'finders-keepers':[
('Pete Saubers','pete-saubers','Synopsis: Pete Saubers',1),('Bill Hodges','bill-hodges','Synopsis: Bill Hodges',1),('Holly Gibney','holly-gibney','Synopsis: Holly Gibney',0),('Jerome Robinson','jerome-robinson','Synopsis: Jerome Robinson',0),('John Rothstein','john-rothstein','Synopsis: John Rothstein',0),('Morris Bellamy','morris-bellamy','Synopsis: Morris Bellamy',0)],
'liseys-story':[
('Lisey Landon','lisey-landon','Synopsis and From the Flap: Lisey Landon / Lisey Debusher Landon',1),('Scott Landon','scott-landon','Synopsis: Scott Landon',0),('Zack McCool (Lisey’s Story)','zack-mccool-liseys-story','Synopsis: Zack McCool, the name used by the threatening caller',0)]}
capture=Path('/tmp/king-official-casts-28.json');indices=json.loads(capture.read_text()) if capture.exists() else None
for book,entries in configs.items():
 url=f'https://stephenking.com/works/novel/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  if indices is not None and book in indices:assert locator in dict(indices[book]),(book,locator)
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='supernatural' if slug in ['perse-duma-key','mr-munshun'] else 'unknown' if slug=='raggedy-man-cell' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','text-reviewed'] and not a.get('context_version_id')),None)
  if prior:a=prior['id']
  else:
   a=f'assertion:cast28:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=source,locator='Characters → '+locator if book in ['black-house','cycle-of-the-werewolf'] else locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer='outer-story',editorial_note='Partial names-only selection, not an exhaustive cast. Mentions of celebrities and characters from other authors are excluded. Jake Epping and George Amberson are one identity; unverified caller real names and film surnames are not added.',reviewed_on=day))
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
