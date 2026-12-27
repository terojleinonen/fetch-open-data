"""Frozen, manually checked public-excerpt decisions, 2026-11-14."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]
url='https://www.simonandschuster.com/books/Elevation/Stephen-King/9781982102326'
works={x['value']:x['work_id'] for f in r.joinpath('reviewed').glob('*.json') for x in json.loads(f.read_text())['tables'].get('work_identifier',[])}
w=works['https://stephenking.com/works/novella/elevation.html'] if 'https://stephenking.com/works/novella/elevation.html' in works else works['https://stephenking.com/works/novel/elevation.html']
s='source:elevation-excerpt-20261114'
t={k:[] for k in ['entity','character','place','source_document','assertion','evidence','physical_feature']}
t['source_document'].append(dict(id=s,url=url,title='Elevation — Simon & Schuster, chapter 1 public excerpt',source_kind='publisher',retrieved_on='2026-11-14'))
def assertion(slug,kind,predicate,text=None,category=None):
 a='assertion:elevation05:'+slug+':'+predicate+(':'+category if category else '')
 d=dict(id=a,subject_id=kind+':'+slug,predicate=predicate,context_work_id=w,story_stage='Opening visit to Bob Ellis in early October.',verification='reference-reviewed',spoiler=False)
 if text:d['value_text']=text
 else:d['object_id']=w
 t['assertion'].append(d);t['evidence'].append(dict(assertion_id=a,source_id=s,locator='Chapter 1, Losing Weight: opening visit, physical descriptions and living-room window',stance='supports',checked_on='2026-11-14',scope_note='Public literary excerpt, reference-reviewed rather than full-book or named-edition verification. Visible build is distinct from the anomalous scale reading; no later body change, medical diagnosis, actor appearance or exact address inferred.'))
 if category:t['physical_feature'].append(dict(assertion_id=a,category=category))
for slug,label,features in [('scott-carey','Scott Carey',[('height','6 feet 4 inches tall without shoes.'),('build','Large frame, broad chest and a visible belly.'),('clothing','Jeans, a flannel shirt and worn work boots during the visit.')]),('bob-ellis','Bob Ellis',[('hair','Thinning silver hair.'),('other-visible','A slight limp.')])]:
 t['entity'].append(dict(id='character:'+slug,kind='character',label=label,slug=slug));t['character'].append(dict(id='character:'+slug,character_kind='human'));assertion(slug,'character','appearance')
 for category,text in features:assertion(slug,'character','physical-feature',text,category)
slug='highland-acres';t['entity'].append(dict(id='place:'+slug,kind='place',label='Highland Acres',slug=slug));t['place'].append(dict(id='place:'+slug,place_kind='fictional'));assertion(slug,'place','place-appearance');assertion(slug,'place','environment-description','A gated Castle Rock residential community with a golf course; the Ellis living-room bay window overlooks its fourteenth green.')
r.joinpath('reviewed/supplement-elevation-05.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn='2026-11-14',scope='Two multi-category human descriptions and one fictional place from the publisher excerpt. Scale readings do not substitute for visible build.',tables=t),ensure_ascii=False,indent=2)+'\n')
