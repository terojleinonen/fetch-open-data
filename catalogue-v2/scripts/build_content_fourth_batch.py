import json
from pathlib import Path
r=Path(__file__).resolve().parents[1]; docs=[json.loads(f.read_text()) for f in r.joinpath('reviewed').glob('*.json') if f.name!='supplement-content-04.json']; src={x['url']:x['id'] for d in docs for x in d['tables'].get('source_document',[])}; works={x['value']:x['work_id'] for d in docs for x in d['tables'].get('work_identifier',[])}
t={k:[] for k in ['entity','character','place','source_document','assertion','evidence','physical_feature']}
out='https://www.simonandschuster.net/books/The-Outsider/Stephen-King/9781501180989'; gw='https://stephenking.com/works/novella/gwendys-button-box.html'; final='https://stephenking.com/works/novel/gwendys-final-task.html'
for i,u in enumerate([out,gw,final]):
 if u not in src:
  src[u]='source:content04:'+str(i);t['source_document'].append(dict(id=src[u],url=u,title=['The Outsider — publisher excerpt','Gwendy’s Button Box — official synopsis','Gwendy’s Final Task — official synopsis'][i],source_kind='publisher' if i==0 else 'official-reference',retrieved_on='2026-11-14'))
def add(slug,label,kind,book,u,stage,text,category=None):
 id=kind+':'+slug;t['entity'].append(dict(id=id,kind=kind,label=label,slug=slug));t[kind].append(dict(id=id,**({'character_kind':'unknown' if slug=='richard-farris' else 'human'} if kind=='character' else {'place_kind':'fictional'})))
 for pred,value in [('appearance' if kind=='character' else 'place-appearance',None),('physical-feature' if kind=='character' else 'environment-description',text)]:
  a='assertion:content04:'+slug+':'+pred;row=dict(id=a,subject_id=id,predicate=pred,context_work_id=book,story_stage=stage,verification='reference-reviewed',spoiler=False)
  if value:row['value_text']=value
  else:row['object_id']=book
  t['assertion'].append(row);t['evidence'].append(dict(assertion_id=a,source_id=src[u],locator='Opening baseball arrest scene' if u==out else 'Synopsis: summer 1974 stairs and bench encounter',stance='supports',checked_on='2026-11-14',scope_note='Limited public literary reference. Scene-specific clothing or hair detail only; no complete portrait, actor likeness, permanent appearance or cross-book transfer inferred.'))
  if category and value:t['physical_feature'].append(dict(assertion_id=a,category=category))
book=works['https://stephenking.com/works/novel/outsider.html'] if 'https://stephenking.com/works/novel/outsider.html' in works else works['https://stephenking.com/works/novel/the-outsider.html']
add('terry-maitland','Terry Maitland','character',book,out,'Opening baseball-game arrest.','A Golden Dragons baseball cap.','clothing')
add('baibir-patel','Baibir Patel','character',book,out,'Opening baseball game, after removing his helmet.','Black hair, flattened with sweat in this scene.','hair')
add('estelle-barga-field','Estelle Barga Field','place',book,out,'Opening City League tournament.','A baseball ground equipped for night games, with spectator areas, a dugout and a nearby snack shack.')
b=works[gw]
add('richard-farris','Richard Farris','character',b,gw,'The bench encounter in summer 1974.','Black jeans and jacket, an open-necked white shirt and a small black hat.','clothing')
# Additional evidence identifies the stranger retrospectively without merging him with Flagg.
t['evidence'].append(dict(assertion_id='assertion:content04:richard-farris:appearance',source_id=src[final],locator='Synopsis: Richard Farris gives twelve-year-old Gwendy the box',stance='supports',checked_on='2026-11-14',scope_note='Explicit retrospective naming identifies the earlier stranger. His species and any proposed Flagg identity remain unverified.'))
add('castle-view','Castle View','place',b,gw,'Summer 1974.','A cliff-top destination above Castle Rock, with a playground, baseball practice nearby and a shaded bench.')
add('suicide-stairs','Suicide Stairs','place',b,gw,'Summer 1974.','A stairway zigzagging up the cliff, secured by iron bolts showing rust.')
r.joinpath('reviewed/supplement-content-04.json').write_text(json.dumps(dict(schemaVersion=1,reviewedOn='2026-11-14',scope='Three limited single-category descriptions and three literary places; no complete portraits or Farris/Flagg identity merge.',tables=t),ensure_ascii=False,indent=2)+'\n')
