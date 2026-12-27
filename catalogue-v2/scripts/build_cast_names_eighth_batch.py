"""Partial names-only cast review of seven Skeleton Crew stories, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-31.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'wedding-gig':[
('Maureen Romano','maureen-romano','Romano, Maureen (married name of Maureen Scollay)',1),('Mike Scollay','mike-scollay','Scollay, Mike',1),('Rico Romano','rico-romano','Romano, Rico',0),('Demetrius Katzenos','demetrius-katzenos','Katzenos, Demetrius',0),('The Greek (The Wedding Gig)','greek-wedding-gig','Greek, The',0),('Billy Boy Williams','billy-boy-williams','Williams, Billy Boy',0),('Biff (The Wedding Gig)','biff-wedding-gig','Biff',0),('Charlie (The Wedding Gig)','charlie-wedding-gig','Charlie',0),('Manny (The Wedding Gig)','manny-wedding-gig','Manny',0)],
'cain-rose-up':[
('Curt Garrish','curt-garrish','Garrish, Curt',1),('Reverend Garrish','reverend-garrish','Garrish, Reverend',0),('Jimmy Brody','jimmy-brody','Brody, Jimmy',0),('Harry (Cain Rose Up)','harry-cain-rose-up','Harry (The Beaver)',0),('Quinn (Cain Rose Up)','quinn-cain-rose-up','Quinn',0),('Bailey (Cain Rose Up)','bailey-cain-rose-up','Bailey',0)],
'here-there-be-tygers':[
('Charles (Here There Be Tygers)','charles-tygers','?, Charles',1),('Miss Bird','miss-bird-tygers','Bird, Miss',0),('Kenneth Griffen','kenneth-griffen','Griffen, Kenneth',0),('Cathy Scott','cathy-scott','Scott, Cathy',0),('The Tiger (Here There Be Tygers)','tiger-tygers','Tiger, The',0)],
'morning-deliveries-(milkman-1)':[
('Spike Milligan (Milkman)','spike-milligan-milkman','Milligan, Spike',1),('Rocky Blier (Milkman)','rocky-blier-milkman','Blier, Rocky',0),('Nella MacKenzie','nella-mackenzie','MacKenzie, Nella',0),('Mrs. McCarthy (Milkman)','mrs-mccarthy-milkman','McCarthy, Mrs.',0),('Miss Ordway (Milkman)','miss-ordway-milkman','Ordway, Miss',0)],
'big-wheels-a-tale-of-the-laundry-game-(milkman-2)':[
('Rocky Blier (Milkman)','rocky-blier-milkman','Blier, Rocky',1),('Leo Edwards','leo-edwards','Edwards, Leo',1),('Bobby Driscoll (Big Wheels)','bobby-driscoll-big-wheels','Driscoll, Bobby',0),('Spike Milligan (Milkman)','spike-milligan-milkman','Milligan, Spike',0),('Mrs. Blier (Milkman)','mrs-blier-milkman','Blier, Mrs.',0),('Diana Rucklehouse','diana-rucklehouse','Rucklehouse, Diana',0)],
'uncle-ottos-truck':[
('Otto Schenck','otto-schenck','McCutcheon, George: business partner Otto Schenck; Schenck, Mr. / Mrs.: parents of Otto',1),('George McCutcheon','george-mccutcheon','McCutcheon, George',0),('Carl Durkin','carl-durkin','Durkin, Carl',0),('Chuckie Barger','chuckie-barger','Barger, Chuckie',0),('Billy Dodd','billy-dodd','Dodd, Billy',0)],
'man-who-would-not-shake-hands':[
('George Gregson','george-gregson','Gregson, George',1),('David Adley','david-adley','Adley, David',0),('Dr. Emlyn McCarron','emlyn-mccarron','McCarron, Emlyn',0),('Stevens (The Club)','stevens-club','Stevens',0),('Henry Brower','henry-brower','Brower, Henry',1),('Jason Davidson','jason-davidson','Davidson, Jason',0),('Darrel Baker','darrel-baker','Baker, Darrel',0),('Raymond Greer','raymond-greer','Greer, Raymond',0)]}
frame_source=dict(id='source:cast31:shake-hands-frame',url='https://en.wikipedia.org/wiki/The_Man_Who_Would_Not_Shake_Hands',title='Wikipedia — The Man Who Would Not Shake Hands, nested narrative overview',source_kind='secondary-reference',retrieved_on=day,license_notice='Source linked for narrative-layer review only; no source prose copied.')
if frame_source['url'] in sources:frame_source['id']=sources[frame_source['url']]
else:t['source_document'].append(frame_source)
for book,entries in configs.items():
 url=f'https://stephenking.com/works/short/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  row_source=source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='animal' if slug=='tiger-tygers' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','text-reviewed'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast31:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator='Characters → '+locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='embedded-story' if book=='man-who-would-not-shake-hands' and slug in ['henry-brower','jason-davidson','darrel-baker','raymond-greer'] else 'outer-story'
  if book=='man-who-would-not-shake-hands':
   t['evidence'].append(dict(assertion_id=a,source_id=frame_source['id'],locator='Plot summary and Relation to other works: Gregson recounts a past card game at a Manhattan club',stance='supports',checked_on=day,scope_note='Supplementary narrative-layer context only. Appearance names are independently supported by the official Characters index. No outcomes imported.'))
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only selection, not an exhaustive cast. Literary names from the Skeleton Crew story index only. Milkman identities are shared across its two stories. The Club frame and the past card-game story are distinguished; Gregson is the frame storyteller and also recounts his younger self, without a second identity. Maiden names and biblical or schoolbook references do not create additional ordinary cast members.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
