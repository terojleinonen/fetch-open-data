"""Partial names-only cast review of remaining four Dark Tower novels, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-35.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'dark-tower-wolves-of-the-calla':[
('Roland Deschain','roland-deschain','From the Flap: Roland Deschain',1),('Eddie Dean','eddie-dean','From the Flap: Eddie Dean',1),('Susannah Dean','susannah-dean','From the Flap: Susannah',1),('Jake Chambers','jake-chambers','From the Flap: Jake Chambers',1),('Oy','oy','From the Flap: Oy',0),('Father Donald Callahan','donald-callahan','Synopsis: Father Callahan, once of Salem’s Lot',0),('The Wolves (Calla)','wolves-calla','Synopsis: the Wolves',0),('Tian (Wolves of the Calla)','tian-calla','Prologue Roont, Section 1: farmer Tian',0)],
'dark-tower-song-of-susannah':[
('Susannah Dean','susannah-dean','Book VI overview: Susannah Dean',1),('Roland Deschain','roland-deschain','Book VI overview: Roland',0),('Eddie Dean','eddie-dean','Book VI overview: Eddie',0),('Jake Chambers','jake-chambers','Book VI overview: Jake',0),('Oy','oy','Book VI overview: Jake’s bumbler companion; Book VII overview names Oy',0),('Father Donald Callahan','donald-callahan','Book VI overview: Father Callahan',0),('Mia (The Dark Tower)','mia-dark-tower','Book VI overview: Mia',0),('Calvin Tower','calvin-tower','Book VI overview: Calvin Tower',0),('Enrico Balazar','enrico-balazar','Book VI overview: Eddie’s old enemy Balazar',0),('Stephen King (The Dark Tower portrayal)','stephen-king-dark-tower-portrayal','Book VI overview: author Stephen King appears within the fiction',0)],
'dark-tower':[
('Roland Deschain','roland-deschain','Book VII overview: Roland Deschain',1),('Eddie Dean','eddie-dean','Book VII overview: Eddie Dean',0),('Susannah Dean','susannah-dean','Book VII overview: Susannah Dean',0),('Jake Chambers','jake-chambers','Book VII overview: Jake Chambers',0),('Oy','oy','Book VII overview: bumbler Oy',0),('Father Donald Callahan','donald-callahan','Book VII overview: Father Callahan',0),('Mia (The Dark Tower)','mia-dark-tower','Book VII overview: Mia',0),('The Crimson King','crimson-king','Connections → Insomnia: Crimson King explicitly appears in The Dark Tower',0),('Ted Brautigan','ted-brautigan','Connections → Hearts in Atlantis: Ted Brautigan is a major character in The Dark Tower',0),('Patrick Danville','patrick-danville','Connections → Insomnia: Patrick Danville accompanies Roland in The Dark Tower',0),('Dinky Earnshaw','dinky-earnshaw','Connections → Everything’s Eventual: Dinky Earnshaw allies with Roland’s tet in The Dark Tower',0),('Stephen King (The Dark Tower portrayal)','stephen-king-dark-tower-portrayal','Connections → 11/22/63: Stephen King participates in Dark Tower VII',0),('Mordred Deschain','mordred-deschain','Plot summary: Mordred Deschain',0),('Randall Flagg','randall-flagg','Plot summary: Walter O’Dim; official Connections identifies Walter as Flagg',0),('Dandelo','dandelo','Plot summary: Dandelo / Joe Collins',0)],
'dark-tower-the-wind-through-the-keyhole':[
('Roland Deschain','roland-deschain','About the Book: Roland Deschain and his traveling ka-tet',1),('Eddie Dean','eddie-dean','About the Book: Eddie',0),('Susannah Dean','susannah-dean','About the Book: Susannah',0),('Jake Chambers','jake-chambers','About the Book: Jake',0),('Oy','oy','About the Book: Oy',0),('Jamie De Curry','jamie-de-curry','Plot → The Skin-Man: Jamie De Curry',0),('Bill Streeter','bill-streeter','Synopsis: Bill Streeter, witness in Roland’s Skin-Man story',0),('Hugh Peavy','hugh-peavy','Plot → The Skin-Man: Sheriff Hugh Peavy',0),('Tim Ross','tim-ross','Plot → The Wind Through the Keyhole, story within The Skin-Man: Tim Ross',1),('Nell (The Wind Through the Keyhole)','nell-keyhole','Plot → story within The Skin-Man: Nell, Tim’s mother',0),('Bern Kells','bern-kells','Plot → story within The Skin-Man: Bern Kells',0),('Armaneeta','armaneeta','Plot → story within The Skin-Man: Armaneeta',0),('Maerlyn (The Wind Through the Keyhole)','maerlyn-keyhole','Plot → story within The Skin-Man: Maerlyn',0)]}
extra_sources={
'vi':dict(id='source:cast35:dt6',url='https://stephenking.com/darktower/book/the_dark_tower_vi_song_of_susannah.html',title='StephenKing.com — Dark Tower VI, literary book overview',source_kind='official-reference'),
'vii':dict(id='source:cast35:dt7',url='https://stephenking.com/darktower/book/the_dark_tower_vii_the_dark_tower.html',title='StephenKing.com — Dark Tower VII, literary book overview',source_kind='official-reference'),
'connections':dict(id='source:cast35:connections',url='https://stephenking.com/darktower/connections/',title='StephenKing.com — Dark Tower official connections',source_kind='official-reference'),
'vii-overview':dict(id='source:cast35:dt7-overview',url='https://en.wikipedia.org/wiki/The_Dark_Tower_VII:_The_Dark_Tower',title='Wikipedia — The Dark Tower VII, literary plot overview',source_kind='secondary-reference'),
'keyhole':dict(id='source:cast35:keyhole-publisher',url='https://www.simonandschuster.net/books/The-Wind-Through-the-Keyhole/Stephen-King/The-Dark-Tower/9781451658903',title='Simon & Schuster — The Wind Through the Keyhole, book description',source_kind='publisher'),
'keyhole-overview':dict(id='source:cast35:keyhole-overview',url='https://en.wikipedia.org/wiki/The_Dark_Tower:_The_Wind_Through_the_Keyhole',title='Wikipedia — The Wind Through the Keyhole, nested literary narratives',source_kind='secondary-reference'),
'calla':dict(id='source:cast35:calla-reading',url='https://reactormag.com/a-read-of-the-dark-tower-constant-reader-tackles-wolves-of-the-calla-prologue-qroontq/',title='Suzanne Johnson — Wolves of the Calla prologue reading, Reactor, 2012-11-12',source_kind='secondary-reference')}
source_docs={e['url']:e for d in old for e in d.get('source_document',[])}
for doc in extra_sources.values():
 if doc['url'] in sources:
  doc['id']=sources[doc['url']];t['source_document'].append(source_docs[doc['url']])
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no source prose reproduced.'))
for book,entries in configs.items():
 url=f'https://stephenking.com/works/novel/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  key='calla' if slug=='tian-calla' else 'vi' if book=='dark-tower-song-of-susannah' else 'vii-overview' if book=='dark-tower' and slug in ['mordred-deschain','randall-flagg','dandelo'] else 'connections' if book=='dark-tower' and slug in ['crimson-king','ted-brautigan','patrick-danville','dinky-earnshaw','stephen-king-dark-tower-portrayal'] else 'vii' if book=='dark-tower' else 'keyhole' if book=='dark-tower-the-wind-through-the-keyhole' and slug in ['roland-deschain','eddie-dean','susannah-dean','jake-chambers','oy'] else 'keyhole-overview' if book=='dark-tower-the-wind-through-the-keyhole' and slug!='bill-streeter' else None
  row_source=extra_sources[key]['id'] if key else source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='collective' if slug=='wolves-calla' else 'supernatural' if slug=='mia-dark-tower' else 'unknown' if slug in ['maerlyn-keyhole','mordred-deschain','dandelo','armaneeta'] else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast35:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='embedded-story' if book=='dark-tower-the-wind-through-the-keyhole' and slug in ['jamie-de-curry','bill-streeter','hugh-peavy','tim-ross','nell-keyhole','bern-kells','armaneeta','maerlyn-keyhole'] else 'outer-story'
  if not prior and layer=='embedded-story':
   t['assertion'][-1]['story_stage']='The Skin-Man, Roland’s recounted youth.' if slug in ['jamie-de-curry','bill-streeter','hugh-peavy'] else 'The Wind Through the Keyhole folktale, told within The Skin-Man; second embedded narrative level.'
  if slug=='randall-flagg':
   t['evidence'].append(dict(assertion_id=a,source_id=extra_sources['connections']['id'],locator='FLAGG, RANDALL: Walter O’Dim is a Dark Tower incarnation',stance='supports',checked_on=day,scope_note='Canonical identity only; no screen identity or outcome imported.'))
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only literary selection. Continuation characters retain their IDs. The King portrayal is a fictional character record, not the author/contributor identity. Mia remains distinct from Susannah. Keyhole separates the journey frame, The Skin-Man and the folktale within it; both nested levels are stored as embedded-story with precise stage notes. No physical traits or outcomes imported.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
