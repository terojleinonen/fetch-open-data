"""Partial names-only cast review of first four Dark Tower novels, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-34.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'dark-tower-the-gunslinger':[
('Roland Deschain','roland-deschain','Revised synopsis: Roland of Gilead',1),('Jake Chambers','jake-chambers','Revised From the Flap: Jake; official guide: Jake Chambers',0),('Randall Flagg','randall-flagg','Revised synopsis: The Man in Black; Connections: Flagg’s Dark Tower names',0),('Alice (The Gunslinger)','alice-gunslinger','Revised From the Flap: Alice',0)],
'dark-tower-the-drawing-of-the-three':[
('Roland Deschain','roland-deschain','Book II overview: Roland',1),('Eddie Dean','eddie-dean','Book II overview: Eddie Dean',1),('Susannah Dean','susannah-dean','Book II overview: Odetta Holmes / Detta Walker; official guide: Susannah Dean',1),('Jake Chambers','jake-chambers','Characters → JAKE CHAMBERS: explicit Book II context',0),('Jack Mort','jack-mort','Characters → JACK MORT: explicit The Drawing of the Three context',0),('Enrico Balazar','enrico-balazar','Characters → ENRICO BALAZAR: explicit The Drawing of the Three context',0),('Henry Dean','henry-dean','Characters → EDDIE DEAN / HENRY DEAN: brother in the Balazar narrative',0)],
'dark-tower-the-waste-lands':[
('Roland Deschain','roland-deschain','Book III overview: Roland',1),('Eddie Dean','eddie-dean','Book III overview: Eddie Dean',1),('Susannah Dean','susannah-dean','Book III overview: Susannah Dean',1),('Jake Chambers','jake-chambers','Book III overview: Jake Chambers',1),('Blaine the Mono','blaine-mono','Book III overview: Blaine the Mono',0),('Gasher','gasher','From the Flap: Gasher',0),('Tick-Tock Man','tick-tock-man','From the Flap: Tick-Tock Man',0)],
'dark-tower-wizard-and-glass':[
('Roland Deschain','roland-deschain','Book IV overview: Roland, frame storyteller and younger participant',1),('Eddie Dean','eddie-dean','Book IV overview: Eddie',0),('Susannah Dean','susannah-dean','Book IV overview: Susannah',0),('Jake Chambers','jake-chambers','Book IV overview: Jake',0),('Oy','oy','Book IV overview: Jake’s pet bumbler; Characters → OY',0),('Blaine the Mono','blaine-mono','Book IV overview: Blaine the Mono',0),('Susan Delgado','susan-delgado','Book IV overview: Susan Delgado in Roland’s story',1),('Cuthbert Allgood','cuthbert-allgood','Book IV overview: Cuthbert; Characters → CUTHBERT ALLGOOD',0),('Alain Johns','alain-johns','Book IV overview: Alain; Characters → ALAIN JOHNS',0),('Eldred Jonas','eldred-jonas','Characters → BIG COFFIN HUNTERS: Eldred Jonas, explicit Wizard and Glass context',0)]}
extra_sources={
'ii':dict(id='source:cast34:dt2',url='https://stephenking.com/darktower/book/the_dark_tower_ii_the_drawing_of_the_three.html',title='StephenKing.com — Dark Tower II, literary book overview',source_kind='official-reference'),
'iii':dict(id='source:cast34:dt3',url='https://stephenking.com/darktower/book/the_dark_tower_iii_the_waste_lands.html',title='StephenKing.com — Dark Tower III, literary book overview',source_kind='official-reference'),
'iv':dict(id='source:cast34:dt4',url='https://stephenking.com/darktower/book/the_dark_tower_iv_wizard_and_glass.html',title='StephenKing.com — Dark Tower IV, literary book overview',source_kind='official-reference'),
'guide':dict(id='source:cast34:dt-characters',url='https://stephenking.com/darktower/misc/dark_tower_characters.html',title='StephenKing.com — Dark Tower character guide',source_kind='official-reference'),
'connections':dict(id='source:cast34:dt-connections',url='https://stephenking.com/darktower/connections/',title='StephenKing.com — Dark Tower official connections, Flagg identities',source_kind='official-reference')}
source_docs={e['url']:e for d in old for e in d.get('source_document',[])}
for doc in extra_sources.values():
 if doc['url'] in sources:
  doc['id']=sources[doc['url']];t['source_document'].append(source_docs[doc['url']])
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no source prose reproduced.'))
for book,entries in configs.items():
 url=f'https://stephenking.com/works/novel/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  version='version:novel:dark-tower-the-gunslinger:revised' if book=='dark-tower-the-gunslinger' else None
  key='guide' if book=='dark-tower-the-drawing-of-the-three' and slug in ['jake-chambers','jack-mort','enrico-balazar','henry-dean'] or slug=='eldred-jonas' else 'ii' if book=='dark-tower-the-drawing-of-the-three' else 'iii' if book=='dark-tower-the-waste-lands' and slug not in ['gasher','tick-tock-man'] else 'iv' if book=='dark-tower-wizard-and-glass' else None
  row_source=extra_sources[key]['id'] if key else sources['https://stephenking.com/works/novel/dark-tower-the-gunslinger-(revised).html'] if version else source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='object' if slug=='blaine-mono' else 'unknown' if slug=='oy' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and a.get('context_version_id')==version),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast34:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  if not prior and version:t['assertion'][-1]['context_version_id']=version
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  for guide_slug in ([slug] if slug in ['roland-deschain','jake-chambers','susannah-dean','oy','cuthbert-allgood','alain-johns'] else []):
   t['evidence'].append(dict(assertion_id=a,source_id=extra_sources['guide']['id'],locator='Dark Tower Characters → '+label,stance='supports',checked_on=day,scope_note='Canonical name and literary identity only. Specific work context is supplied by the book overview. No physical descriptions or later outcomes imported.'))
  if slug=='randall-flagg':
   t['evidence'].append(dict(assertion_id=a,source_id=extra_sources['connections']['id'],locator='FLAGG, RANDALL: The Man in Black and Walter are names used in the Dark Tower novels',stance='supports',checked_on=day,scope_note='Identity reconciliation from the official literary guide; no film identity used.'))
  layer='embedded-story' if book=='dark-tower-wizard-and-glass' and slug in ['susan-delgado','cuthbert-allgood','alain-johns','eldred-jonas'] else 'outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial literary names-only selection. Gunslinger claims are scoped to the 2003 revision, not automatically to the original. Odetta, Detta and Susannah are represented in one literary identity without new medical claims. Wizard and Glass separates the traveling frame from the Hambry story; young Roland is not a second person. Protected physical claims remain protected.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
