"""Partial names-only cast review of eight novellas, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-32.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'low-men-in-yellow-coats':[
('Bobby Garfield','bobby-garfield','Synopsis: Bobby Garfield',1),('Ted Brautigan','ted-brautigan','Synopsis: Ted Brautigan',0),('Carol Gerber','carol-gerber','Synopsis: Carol Gerber',0),('John “Sully” Sullivan','john-sully-sullivan','Synopsis: John Sully Sullivan',0),('Liz Garfield','liz-garfield','Low Men in Yellow Coats excerpt: Liz / Elizabeth Penrose Garfield',0),('Randall Garfield','randall-garfield','Low Men in Yellow Coats excerpt: Randall Garfield, Bobby’s father',0),('Donald Biderman','donald-biderman','Low Men in Yellow Coats excerpt: Donald Biderman',0),('Mrs. Kelton','mrs-kelton-low-men','Low Men in Yellow Coats excerpt: Mrs. Kelton, library desk',0)],
'hearts-in-atlantis':[
('Pete Riley','pete-riley','Synopsis: Pete Riley',1),('Carol Gerber','carol-gerber','Synopsis: Carol Gerber explicitly continues Low Men in Yellow Coats',0)],
'mr-harrigans-phone':[
('Craig (Mr. Harrigan’s Phone)','craig-harrigans-phone','Synopsis: Craig',1),('Mr. Harrigan','mr-harrigan','Synopsis: Mr. Harrigan',0)],
'life-of-chuck':[
('Chuck Krantz','chuck-krantz','Synopsis: Charles Krantz; title identifies Chuck',1),('Marty Anderson','marty-anderson','Novellas → The Life of Chuck → Act 3: Marty Anderson',0),('Felicia (The Life of Chuck)','felicia-life-of-chuck','Novellas → The Life of Chuck → Act 3: Felicia, Marty’s ex-wife',0)],
'if-it-bleeds':[
('Holly Gibney','holly-gibney','Synopsis: Holly Gibney',1),('Chet Ondowsky','chet-ondowsky','Novellas → If It Bleeds: reporter Chet Ondowsky',0),('Jerome Robinson','jerome-robinson','Novellas → If It Bleeds: Jerome assists Holly with Barbara',0),('Barbara (End of Watch)','barbara-end-of-watch','Novellas → If It Bleeds: Barbara assists Holly with Jerome',0)],
'rat':[
('Drew Larson','drew-larson','Synopsis: Drew Larson',1),('The Rat (If It Bleeds)','rat-if-it-bleeds','Synopsis: the rodent with whom Drew makes a bargain',0)],
'elevation':[
('Scott Carey','scott-carey','Synopsis: Scott Carey',1),('Bob Ellis','bob-ellis','Synopsis: Doctor Bob Ellis',0),('Deirdre McComb','deirdre-mccomb','Sarah Rachel Egelman review: Deirdre McComb',0),('Missy Donaldson','missy-donaldson','Sarah Rachel Egelman review: Missy Donaldson',0)],
'gwendys-button-box':[
('Gwendy Peterson','gwendy-peterson','Synopsis: Gwendy Peterson',1),('Richard Farris','richard-farris','Publishers Weekly review: Richard Farris',0)]}
extra_sources={
'hearts':dict(id='source:cast32:hearts-excerpt',url='https://www.simonandschuster.com/books/Hearts-In-Atlantis/Stephen-King/9780684853512',title='Simon & Schuster — Hearts in Atlantis, Low Men in Yellow Coats excerpt',source_kind='publisher'),
'ifbleeds':dict(id='source:cast32:if-bleeds-overview',url='https://en.wikipedia.org/wiki/If_It_Bleeds',title='Wikipedia — If It Bleeds, literary novella summaries',source_kind='secondary-reference'),
'elevation':dict(id='source:cast32:elevation-review',url='https://www.bookreporter.com/reviews/elevation',title='Sarah Rachel Egelman — Elevation review, Bookreporter, 2018-11-02',source_kind='secondary-reference'),
'gwendy':dict(id='source:cast32:gwendy-review',url='https://www.publishersweekly.com/9781587676109',title='Publishers Weekly — Gwendy’s Button Box review, 2017-04-17',source_kind='secondary-reference')}
for doc in extra_sources.values():
 if doc['url'] in sources:doc['id']=sources[doc['url']]
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no excerpt or review prose reproduced.'))
overrides={**{slug:'hearts' for slug in ['liz-garfield','randall-garfield','donald-biderman','mrs-kelton-low-men']},**{slug:'ifbleeds' for slug in ['marty-anderson','felicia-life-of-chuck','chet-ondowsky','jerome-robinson','barbara-end-of-watch']},**{slug:'elevation' for slug in ['deirdre-mccomb','missy-donaldson']},'richard-farris':'gwendy'}
for book,entries in configs.items():
 url=f'https://stephenking.com/works/novella/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  row_source=extra_sources[overrides[slug]]['id'] if slug in overrides else source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='unknown' if slug=='rat-if-it-bleeds' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast32:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only selection, not an exhaustive cast. Novellas stay separate from same-title collections. Carol Gerber continues between the two Hearts in Atlantis stories. Holly, Jerome and Barbara reuse their existing literary identities. Chuck’s acts are not separate people or works. Richard Farris is not merged with Flagg based on initials. Missing surnames and adaptation-only names are not inferred.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
