"""Names-only review of five novellas and five short stories, 2026-11-15."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-15';filename='supplement-cast-names-26.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','name_variant']}
# Each entry: display label, identity slug, exact index locator, editorial primary.
configs=[('novella','langoliers',[
 ('Brian Engle','brian-engle','Engle, Brian',1),('Dinah Bellman','dinah-bellman','Bellman, Dinah Catherine',1),('Nick Hopewell','nick-hopewell','Hopewell, Nicholas (Nick)',0),('Bob Jenkins','bob-jenkins','Jenkins, Robert',0),('Laurel Stevenson','laurel-stevenson','Stevenson, Laurel',0),('Craig Toomy','craig-toomy','Toomy, Craig',0),('Albert Kaussner','albert-kaussner','Kaussner, Albert (Ace) (The Arizona Jew)',0),('Bethany Simms','bethany-simms','Simms, Bethany',0),('Don Gaffney','don-gaffney','Gaffney, Don',0),('Rudy Warwick','rudy-warwick','Warwick, Rudy',0),('The Langoliers','langoliers-creatures','Langoliers, The',0)]),
 ('novella','library-policeman',[
 ('Sam Peebles','sam-peebles','Peebles, Samuel',1),('Naomi Higgins','naomi-higgins','Higgins, Naomi Sarah (Omes)',0),('Dave Duncan','dave-duncan','Duncan, Dave (Dirty Dave)',0),('Ardelia Lortz','ardelia-lortz','Lortz, Ardelia',0),('The Library Policeman','library-policeman','Library Policeman, The',0)]),
 ('novella','sun-dog',[
 ('Kevin Delevan','kevin-delevan','Delevan, Kevin',1),('John Delevan','john-delevan','Delevan, John',0),('Mary Delevan','mary-delevan','Delevan, Mary',0),('Meg Delevan','meg-delevan','Delevan, Megan (Meg)',0),('Pop Merrill','pop-merrill','Merrill, Reginald Marion (Pop)',0),('The Sun Dog','sun-dog-creature','Sun Dog, The',0)]),
 ('novella','breathing-method',[
 ('David Adley','david-adley','Adley, David',1),('Dr. Emlyn McCarron','emlyn-mccarron','McCarron, Emlyn',1),('Sandra Stansfield','sandra-stansfield','Stansfield, Sandra',1),('Ella Davidson','ella-davidson','Davidson, Ella',0),('Mrs. Kelly (The Breathing Method)','mrs-kelly-breathing-method','Kelly, Mrs.',0),('Mrs. Gibbs (The Breathing Method)','mrs-gibbs-breathing-method','Gibbs, Mrs.',0),('Stevens (The Club)','stevens-club','Stevens',0),('Ellen Adley','ellen-adley','Adley, Ellen',0)]),
 ('novella','secret-window-secret-garden',[
 ('Mort Rainey','mort-rainey','Rainey, Morton',1),('John Shooter','john-shooter','Shooter, John',0),('Amy Rainey','amy-rainey','Rainey, Amy',0),('Ted Milner','ted-milner','Milner, Ted',0),('Tom Greenleaf','tom-greenleaf','Greenleaf, Tom',0),('Greg Carstairs','greg-carstairs','Carstairs, Greg',0),('Herb Creekmore','herb-creekmore','Creekmore, Herb',0)]),
 ('short','children-of-the-corn',[
 ('Burt Robeson','burt-robeson','Robeson, Burt',1),('Vicky Robeson','vicky-robeson','Robeson, Vicky',1),('Malachi Boardman','malachi-boardman','Boardman, Malachi',0),('Isaac (Children of the Corn)','isaac-children-of-the-corn','?, Isaac',0),('He Who Walks Behind the Rows','he-who-walks-behind-the-rows','He Who Walks Behind the Rows',0)]),
 ('short','raft',[
 ('Randy (The Raft)','randy-the-raft','?, Randy',1),('Deke (The Raft)','deke-the-raft','?, Deke',0),('Rachel (The Raft)','rachel-the-raft','?, Rachel',0),('LaVerne (The Raft)','laverne-the-raft','?, LaVerne',0)]),
 ('short','graveyard-shift',[
 ('Hall (Graveyard Shift)','hall-graveyard-shift','Hall, ?',1),('Warwick (Graveyard Shift)','warwick-graveyard-shift','Warwick, ?',0),('Charlie Brochu','charlie-brochu','Brochu, Charlie',0),('Cy Ippeston','cy-ippeston','Ippeston, Cy',0),('Ray Upson','ray-upson','Upson, Ray',0),('Harry Wisconsky','harry-wisconsky','Wisconsky, Harry',0),('Tony (Graveyard Shift)','tony-graveyard-shift','?, Tony',0),('The rats (Graveyard Shift)','rats-graveyard-shift','Rats, The',0)]),
 ('short','battleground',[
 ('John Renshaw','john-renshaw','Renshaw, John',1),('Calvin Bates','calvin-bates','Bates, Calvin',0),('Hans Morris','hans-morris','Morris, Hans',0),('Mrs. Morris (Battleground)','mrs-morris-battleground','Morris, Mrs.',0),('The soldiers (Battleground)','soldiers-battleground','Soldiers, The',0)]),
 ('short','jaunt',[
 ('Mark Oates','mark-oates','Oates, Mark',1),('Marilys Oates','marilys-oates','Oates, Marilys',0),('Ricky Oates','ricky-oates','Oates, Ricky',0),('Patty Oates','patty-oates','Oates, Patricia (Patty)',0),('Victor Carune','victor-carune','Carune, Victor',0),('Lester Michaelson','lester-michaelson','Michaelson, Lester',0),('Rudy Foggia','rudy-foggia','Foggia, Rudy',0)])]
inner={'sandra-stansfield','ella-davidson','mrs-kelly-breathing-method','mrs-gibbs-breathing-method'}
kinds={'langoliers-creatures':'collective','rats-graveyard-shift':'collective','soldiers-battleground':'collective','sun-dog-creature':'unknown','ardelia-lortz':'unknown','library-policeman':'unknown','john-shooter':'unknown','he-who-walks-behind-the-rows':'supernatural'}
capture=Path('/tmp/king-official-casts-26.json');indices=json.loads(capture.read_text()) if capture.exists() else None
for form,book,entries in configs:
 url=f'https://stephenking.com/works/{form}/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  if indices is not None:assert locator in dict(indices[book]),(book,locator)
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind=kinds.get(slug,'human')))
  layer='embedded-story' if slug in inner else 'outer-story'
  stage='McCarron’s account told inside the Club frame; not a Club attendee.' if slug in inner else 'Club frame and storytelling participation.' if book=='breathing-method' else 'Names-only literary participation; outcomes, screen names and physical descriptions excluded.'
  a=f'assertion:cast26:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage=stage,verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=source,locator='Characters → '+locator,stance='supports',checked_on=day,scope_note='Official literary index name only. Prominence and frame/story grouping are editorial, not a published ranking. No missing first or last name supplied from a film; no later fate, diagnosis or physical feature imported. Indexed adversary/accuser labels do not establish real-world humanity or reveal hidden identities.'))
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only literary selection. The Breathing Method distinguishes Club frame from McCarron’s account. The Jaunt includes named people in narrated history without implying they travel with the Oates family. Collectives are not counted as individual humans; the two Warwick names are separate people.',reviewed_on=day))
for slug,name,book,note in [('sandra-stansfield','Jane Smith','breathing-method','Explicit assumed name in Smith, Jane and Stansfield, Sandra entries; not another woman.'),('malachi-boardman','Craig Boardman','children-of-the-corn','Explicit original/adopted name pairing; not two children.'),('amy-rainey','Amy Dowd','secret-window-secret-garden','Explicit maiden-name pairing; later married-name outcomes omitted.')]:
 t['name_variant'].append(dict(entity_id='character:'+slug,name=name,context_work_id=works[f'https://stephenking.com/works/{"short" if book=="children-of-the-corn" else "novella"}/{book}.html'],note=note))
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,scope='Names-only review across five novellas and five short stories: 66 roles, with four Breathing Method inner-story characters separated from the frame. No physical descriptions or new work identities.',tables=t),ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:len(v) for k,v in t.items()}))
