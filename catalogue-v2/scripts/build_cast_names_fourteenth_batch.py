"""Partial names-only cast review of four Full Dark, No Stars stories, 2026-11-17."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-17';filename='supplement-cast-names-37.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'1922': [('Wilfred James','wilfred-james','Excerpt opening: Wilfred Leland James',1),('Arlette James','arlette-james','Excerpt opening: Arlette Christina Winters James',0),('Henry James (1922)','henry-james-1922','Excerpt opening: Henry Freeman James',0),('Shannon Cotterie','shannon-cotterie','Excerpt: Shannon Cotterie',0),('Harlan Cotterie','harlan-cotterie','Excerpt: Harlan Cotterie, nearest neighbor',0)],
'big-driver':[('Tess (Big Driver)','tess-big-driver','Synopsis: Tess',1),('Ramona Norville','ramona-norville','Literary synopsis: Ramona Norville',0),('Betsy (Big Driver)','betsy-big-driver','Literary synopsis: Betsy',0),('Big Driver','big-driver','Literary synopsis: Big Driver',0),('Little Driver','little-driver','Literary synopsis: Little Driver',0)],
'fair-extension':[('Streeter (Fair Extension)','streeter-fair-extension','Synopsis: Streeter; given name withheld because official Harry conflicts with secondary Dave',1),('George Elvid','george-elvid','Literary synopsis: George Elvid',0),('Tom Goodhugh','tom-goodhugh','Literary synopsis: Tom Goodhugh',0)],
'a-good-marriage':[('Darcy Anderson','darcy-anderson','Synopsis: Darcy Anderson',1),('Bob Anderson','bob-anderson','Literary plot and Background: Bob Anderson',0),('Holt Ramsey','holt-ramsey','Literary plot: retired detective Holt Ramsey',0)]}
extra_sources={
'excerpt':dict(id='source:cast37:full-dark-publisher',url='https://www.simonandschuster.com/books/Full-Dark-No-Stars/Stephen-King/9781501197949',title='Simon & Schuster — Full Dark, No Stars, authorized 1922 excerpt',source_kind='publisher'),
'big':dict(id='source:cast37:big-driver',url='https://en.wikipedia.org/wiki/Big_Driver',title='Wikipedia — Big Driver, literary synopsis',source_kind='secondary-reference'),
'fair':dict(id='source:cast37:fair-extension',url='https://en.wikipedia.org/wiki/Fair_Extension',title='Wikipedia — Fair Extension, literary synopsis',source_kind='secondary-reference'),
'marriage':dict(id='source:cast37:good-marriage',url='https://en.wikipedia.org/wiki/A_Good_Marriage',title='Wikipedia — A Good Marriage, literary plot',source_kind='secondary-reference')}
source_docs={e['url']:e for d in old for e in d.get('source_document',[])}
for doc in extra_sources.values():
 if doc['url'] in sources:
  doc['id']=sources[doc['url']];t['source_document'].append(source_docs[doc['url']])
 else:t['source_document'].append(dict(**doc,retrieved_on=day,license_notice='Names and original metadata only; no story or summary prose reproduced.'))
overrides={slug:('excerpt' if book=='1922' else 'big' if book=='big-driver' else 'fair' if book=='fair-extension' else 'marriage') for book,entries in configs.items() for label,slug,locator,primary in entries if book=='1922' or not primary}
for book,entries in configs.items():
 url=f'https://stephenking.com/works/short/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  row_source=extra_sources[overrides[slug]]['id'] if slug in overrides else source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='unknown' if slug=='george-elvid' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','primary-verified'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast37:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator=locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  layer='outer-story'
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only literary selection. No screen names, physical traits, identities behind nicknames, or outcomes imported. Streeter’s conflicting given names are withheld pending edition review. Real inspirations are not cast members.',reviewed_on=day))
t['research_task']=[dict(id='research:cast37:streeter-given-name',entity_id='character:streeter-fair-extension',source_id=sources['https://stephenking.com/works/short/fair-extension.html'],reason='character-name-conflict',detail='Official synopsis names Harry Streeter; the literary secondary synopsis names Dave Streeter. Display retains Streeter only until a published edition is checked. Do not merge with other Streeters or create two people.')]
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
