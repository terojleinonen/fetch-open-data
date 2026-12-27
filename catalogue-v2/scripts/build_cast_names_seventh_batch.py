"""Partial names-only cast review of eight Skeleton Crew stories, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-30.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
assertions={e['id']:e for d in old for e in d.get('assertion',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','source_document']}
# label, stable identity, exact index entry or synopsis/flap locator, editorial main role
configs={
'monkey':[
('Hal Shelburn','hal-shelburn','Shelburn, Hal',1),('Terry Shelburn','terry-shelburn','Shelburn, Terry',0),('Dennis Shelburn','dennis-shelburn','Shelburn, Dennis',0),('Petey Shelburn','petey-shelburn','Shelburn, Petey',0),('Bill Shelburn','bill-shelburn','Shelburn, Bill',0),('Uncle Will (The Monkey)','uncle-will-monkey','?, Will',0),('Aunt Ida (The Monkey)','aunt-ida-monkey','?, Ida',0),('Beulah McCaffery','beulah-mccaffery','McCaffery, Beulah',0),('The Monkey (Skeleton Crew)','monkey-skeleton-crew','Monkey, The',0)],
'word-processor-of-the-gods':[
('Richard Hagstrom','richard-hagstrom','Hagstrom, Richard',1),('Lina Hagstrom','lina-hagstrom','Hagstrom, Adelina Mabel (Lina)',0),('Jonathan Hagstrom','jonathan-hagstrom','Hagstrom, Jonathan',0),('Belinda Hagstrom','belinda-hagstrom','Hagstrom, Belinda',0),('Roger Hagstrom','roger-hagstrom','Hagstrom, Roger',0),('Seth Hagstrom','seth-hagstrom','Hagstrom, Seth',0),('Mr. Nordhoff','mr-nordhoff','Nordhoff, Mr.',0)],
'gramma':[
('George Bruckner','george-bruckner','Bruckner, George',1),('Gramma (Skeleton Crew)','gramma-skeleton-crew','Gramma',0),('Ruth Bruckner','ruth-bruckner','Bruckner, Ruth',0),('Buddy Bruckner','buddy-bruckner','Bruckner, Buddy',0),('Dr. Arlinder','dr-arlinder','Arlinder, Dr.',0)],
'survivor-type':[
('Richard Pine','richard-pine','Pine, Dr. Richard; Pinzetti, Richard (birth name)',1),('Henry Li Tsu','henry-li-tsu','Li Tsu, Henry',0),('Solom Ngo','solom-ngo','Ngo, Solom',0),('Will Hammersmith','will-hammersmith','Hammersmith, Will',0),('Howie Plotsky','howie-plotsky','Plotsky, Howie',0)],
'beachworld':[
('Rand (Beachworld)','rand-beachworld','Rand',1),('Bill Shapiro','bill-shapiro','Shapiro, Bill',1),('Grimes (Beachworld)','grimes-beachworld','Grimes',0),('Gomez (Beachworld)','gomez-beachworld','Gomez',0),('Dud (Beachworld)','dud-beachworld','Dud',0),('Excellent Montoya','excellent-montoya','Montoya, Excellent',0)],
'reach':[
('Stella Flanders','stella-flanders','Flanders, Stella; Godlin, Stella (maiden name)',1),('Bill Flanders','bill-flanders','Flanders, Bill',0),('Alden Flanders','alden-flanders','Flanders, Alden',0),('Jane Wakefield','jane-wakefield','Wakefield, Jane',0),('Lois Perrault','lois-perrault','Perrault, Lois; Wakefield, Lois (maiden name)',0),('Hattie Stoddard','hattie-stoddard','Stoddard, Hattie',0),('Vera Spruce','vera-spruce','Spruce, Vera',0)],
'nona':[
('The Prisoner (Nona)','prisoner-nona','Prisoner, The',1),('Nona (Skeleton Crew)','nona-skeleton-crew','?, Nona; Craig, Cheryl (name used)',0),('Norman Blanchette','norman-blanchette','Blanchette, Norman',0),('Drake (Nona)','drake-nona','?, Drake',0),('Mr. Hollis (Nona)','mr-hollis-nona','Hollis, Mr.',0),('Mrs. Hollis (Nona)','mrs-hollis-nona','Hollis, Mrs.',0)],
'reapers-image':[
('Johnson Spangler','johnson-spangler','Spangler, Johnson',1),('Mr. Carlin (The Reaper’s Image)','mr-carlin-reapers-image','Carlin, Mr.',0),('Samuel Claggert','samuel-claggert','Claggert, Samuel',0),('Sandra Bates','sandra-bates','Bates, Sandra',0)]}
for book,entries in configs.items():
 url=f'https://stephenking.com/works/short/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  row_source=source
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='object' if slug=='monkey-skeleton-crew' else 'unknown' if slug=='nona-skeleton-crew' else 'human'))
  prior=next((a for a in assertions.values() if a['subject_id']==c and a['predicate']=='appearance' and a.get('context_work_id')==w and not a.get('spoiler') and a.get('verification') in ['reference-reviewed','text-reviewed'] and not a.get('context_version_id')),None)
  if prior:
   a=prior['id'];t['assertion'].append(prior)
  else:
   a=f'assertion:cast30:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage='Named literary participation, including recollection; no outcomes or physical co-presence inferred.',verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=row_source,locator='Characters → '+locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence; main/supporting selection is editorial. No physical traits, screen identities, outcomes or unprovided given names/surnames inferred.'))
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer='outer-story',editorial_note='Partial names-only selection, not an exhaustive cast. Literary names from the Skeleton Crew story index only. Remembered people share the story context without implied physical presence. Maiden names and assumed names do not create extra people. Film identities, supernatural explanations and passing literary references are not inferred.',reviewed_on=day))
for key in ['entity','character']:
 t[key]=list({row['id']:row for row in t[key]}.values())
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,tables=t),ensure_ascii=False,indent=2)+'\n')
print({k:len(v) for k,v in t.items()})
