"""Partial names-only cast review of eight Everything’s Eventual stories, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-36.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'autopsy-room-four':[
('Howard Cottrell (Autopsy Room Four)','howard-cottrell-autopsy','Synopsis: Howard Cottrell',1),('Katie Arlen','katie-arlen','Plot summary: doctor Katie Arlen',0)],
'everythings-eventual':[
('Dinky Earnshaw','dinky-earnshaw','Synopsis: Dinky Earnshaw',1),('Mr. Sharpton','mr-sharpton','Connections → Everything’s Eventual: Mr. Sharpton is a character in this story',0),('Skipper Brannigan','skipper-brannigan','Connections → Everything’s Eventual: Skipper Brannigan torments Dinky',0)],
'little-sisters-of-eluria':[
('Roland Deschain','roland-deschain','Synopsis: Roland; Inspiration explicitly connects the story to The Dark Tower',1),('Sister Jenna (Eluria)','sister-jenna-eluria','Characters → LITTLE SISTERS OF ELURIA: Sister Jenna',0),('The Little Sisters of Eluria','little-sisters-eluria','Synopsis: the Little Sisters',0)],
'lunch-at-the-gotham-cafe':[
('Steve Davis','steve-davis-gotham','Synopsis: Steve Davis',1),('Diane (Lunch at the Gotham Cafe)','diane-gotham','Plot summary: Diane',0),('William Humboldt','william-humboldt','Plot summary: William Humboldt',0),('Guy (Lunch at the Gotham Cafe)','guy-gotham','Plot summary: maître d’ Guy',0)],
'man-in-the-black-suit':[
('Gary (The Man in the Black Suit)','gary-black-suit','Plot summary: Gary, narrator recalling his childhood',1),('Dan (The Man in the Black Suit)','dan-black-suit','Opening diary paragraph: narrator’s brother Dan',0),('The Man in the Black Suit','man-in-black-suit','Narrator’s encounter at Castle Stream with the man in the black suit',0)],
'1408':[
('Mike Enslin','mike-enslin','Synopsis: Mike Enslin',1),('Mr. Olin (1408)','mr-olin-1408','Plot: hotel manager Mr. Olin',0)],
'lts-theory-of-pets':[
('L.T. (Theory of Pets)','lt-theory-pets','Synopsis: LT',1),('The Narrator (L.T.’s Theory of Pets)','narrator-lt-theory-pets','Plot: first-person working-class co-worker tells L.T.’s story',0),('Cynthia (L.T.’s Theory of Pets)','cynthia-lt-theory-pets','Plot: Cynthia, wife in the story told by L.T.',0)],
'riding-the-bullet':[
('Alan Parker','alan-parker','Synopsis: Alan Parker',1),('George Staub','george-staub','Plot summary: George Staub',0)]}
extra_sources={
'autopsy':dict(id='source:cast36:autopsy-overview',url='https://en.wikipedia.org/wiki/Autopsy_Room_Four',title='Wikipedia — Autopsy Room Four, literary summary and identity caution',source_kind='secondary-reference'),
'gotham':dict(id='source:cast36:gotham-overview',url='https://en.wikipedia.org/wiki/Lunch_at_the_Gotham_Caf%C3%A9',title='Wikipedia — Lunch at the Gotham Café, literary plot summary',source_kind='secondary-reference'),
'black-suit':dict(id='source:cast36:black-suit-overview',url='https://en.wikipedia.org/wiki/The_Man_in_the_Black_Suit',title='Wikipedia — The Man in the Black Suit, literary plot summary',source_kind='secondary-reference'),
'black-suit-text':dict(id='source:cast36:black-suit-new-yorker',url='https://www.newyorker.com/magazine/1994/10/31/the-man-in-the-black-suit',title='Stephen King — The Man in the Black Suit, The New Yorker original story',source_kind='primary-text'),
'1408':dict(id='source:cast36:1408-overview',url='https://en.wikipedia.org/wiki/1408_(short_story)',title='Wikipedia — 1408, literary short-story plot',source_kind='secondary-reference'),
'pets':dict(id='source:cast36:pets-overview',url="https://en.wikipedia.org/wiki/L._T.'s_Theory_of_Pets",title='Wikipedia — L.T.’s Theory of Pets, narrative frame and story',source_kind='secondary-reference'),
'bullet':dict(id='source:cast36:bullet-overview',url='https://en.wikipedia.org/wiki/Riding_the_Bullet',title='Wikipedia — Riding the Bullet, literary plot summary',source_kind='secondary-reference'),
'guide':dict(id='source:cast36:dt-guide',url='https://stephenking.com/darktower/misc/dark_tower_characters.html',title='StephenKing.com — Dark Tower literary character guide',source_kind='official-reference'),
'connections':dict(id='source:cast36:dt-connections',url='https://stephenking.com/darktower/connections/',title='StephenKing.com — Dark Tower official literary connections',source_kind='official-reference')}
source_docs={e['url']:e for d in old for e in d.get('source_document',[])}
for doc in extra_sources.values():
 if doc['url'] in sources:
  doc['id']=sources[doc['url']];t['source_document'].append(source_docs[doc['url']])
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no story or summary prose reproduced.'))
overrides={'katie-arlen':'autopsy','mr-sharpton':'connections','skipper-brannigan':'connections','sister-jenna-eluria':'guide','diane-gotham':'gotham','william-humboldt':'gotham','guy-gotham':'gotham','gary-black-suit':'black-suit','dan-black-suit':'black-suit-text','man-in-black-suit':'black-suit-text','mr-olin-1408':'1408','narrator-lt-theory-pets':'pets','cynthia-lt-theory-pets':'pets','george-staub':'bullet'}
for book,entries in configs.items():
 url=f'https://stephenking.com/works/short/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  row_source=extra_sources[overrides[slug]]['id'] if slug in overrides else source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='collective' if slug=='little-sisters-eluria' else 'unknown' if slug in ['sister-jenna-eluria','man-in-black-suit','george-staub'] else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast36:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='embedded-story' if slug=='cynthia-lt-theory-pets' else 'outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only literary selection. Cottrell’s uncertain Shining namesake is not merged. The black-suited figure is not identified as Randall Flagg. Roland and Dinky reuse their established identities. L.T.’s co-worker frame is distinguished from the story about Cynthia. Autobiographical recollection alone does not split the same narrator into multiple people. No screen additions, physical traits or outcomes imported.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
