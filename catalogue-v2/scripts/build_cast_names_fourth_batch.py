"""Names-only review of eight novels, 2026-11-16."""
import json
from pathlib import Path
r=Path(__file__).resolve().parents[1];day='2026-11-16';filename='supplement-cast-names-27.json'
old=[json.loads(p.read_text())['tables'] for p in r.joinpath('reviewed').glob('*.json') if p.name!=filename]
existing={e['id']:e for d in old for e in d.get('entity',[])};chars={e['id']:e for d in old for e in d.get('character',[])};sources={e['url']:e['id'] for d in old for e in d.get('source_document',[])};works={e['value']:e['work_id'] for d in old for e in d.get('work_identifier',[])}
t={k:[] for k in ['entity','character','assertion','evidence','character_role','research_task']}
configs={
 'talisman':[
 ('Jack Sawyer','jack-sawyer','Sawyer, Jack (John Benjamin)',1),('Lily Sawyer','lily-sawyer','Sawyer, Lily Cavanaugh',0),('Richard Sloat','richard-sloat','Sloat, Richard Llewell',0),('Morgan Sloat','morgan-sloat','Sloat, Morgan',0),('Speedy Parker','speedy-parker','Parker, Lester (Speedy)',0),('Wolf (The Talisman)','wolf-talisman','Wolf',0),('Queen Laura DeLoessian','queen-laura-deloessian','DeLoessian, Queen Laura',0),('Morgan of Orris','morgan-of-orris','Morgan of Orris',0),('Osmond (The Talisman)','osmond-talisman','Osmond',0),('Reverend Sunlight Gardener','sunlight-gardener','Gardener, Reverend Sunlight',0),('Smokey Updike','smokey-updike','Updike, Smokey',0),('Philip Sawyer','philip-sawyer','Sawyer, Philip',0)],
 'rage':[
 ('Charlie Decker','charlie-decker','Decker, Charles Everett',1),('Ted Jones (Rage)','ted-jones-rage','Jones, Theodore (Ted)',0),('Sandra Cross','sandra-cross','Cross, Sandra',0),('Grace Stanner','grace-stanner','Stanner, Grace',0),('Joe McKennedy','joe-mckennedy','McKennedy, Joe',0),('John Dano','john-dano','Dano, John (Pig Pen)',0),('Jean Underwood','jean-underwood','Underwood, Jean Alice',0),('Thomas Denver','thomas-denver','Denver, Thomas',0),('Carl Decker','carl-decker','Decker, Carl',0),('Rita Decker','rita-decker','Decker, Rita',0)],
 'roadwork':[
 ('Bart Dawes','bart-dawes','Dawes, Barton George (Bart)',1),('Mary Dawes','mary-dawes','Dawes, Mary',0),('Charles Dawes','charles-dawes','Dawes, Charles Frederick',0),('Salvatore Magliore','salvatore-magliore','Magliore, Salvatore (Sally one-eye)',0),('Olivia Brenner','olivia-brenner','Brenner, Olivia',0),('Steve Ordner','steve-ordner','Ordner, Stephan (Steve)',0),('Phillip Fenner','phillip-fenner','Fenner, Phillip T.',0),('Pete Mansey','pete-mansey','Mansey, Pete',0)],
 'bag-of-bones':[
 ('Mike Noonan','mike-noonan','Noonan, Michael',1),('Jo Noonan','jo-noonan','Noonan, Johanna',0),('Mattie Devore','mattie-devore','Devore, Mary (Mattie)',0),('Kyra Devore','kyra-devore','Devore, Kyra Elizabeth',0),('Max Devore','max-devore','Devore, Maxwell',0),('Rogette Whitmore','rogette-whitmore','Whitmore, Rogette D.',0),('John Storrow','john-storrow','Storrow, John',0),('Romeo Bissonette','romeo-bissonette','Bissonette, Romeo (Rommie)',0),('Bill Dean','bill-dean','Dean, William (Bill)',0),('Frank Arlen','frank-arlen','Arlen, Frank',0),('Sara Tidwell','sara-tidwell','Tidwell, Sara',0),('Kito Tidwell','kito-tidwell','Tidwell, Kito',0)],
 'dreamcatcher':[
 ('Jonesy (Gary Jones)','gary-jones','Jones, Gary Ambrose (Jonesy)',1),('Henry Devlin','henry-devlin','Devlin, Henry',1),('Joe “Beaver” Clarendon','joe-clarendon','Clarendon, Joe (Beaver)',1),('Pete Moore','pete-moore','Moore, Pete',1),('Duddits (Douglas Cavell)','douglas-cavell','Cavell, Douglas (Duddits)',1),('Abraham Kurtz','abraham-kurtz','Kurtz, Abraham Peter',0),('Owen Underhill','owen-underhill','Underhill, Owen Phillip',0),('Rick McCarthy','rick-mccarthy','McCarthy, Richard (Rick)',0),('Mr. Gray (Dreamcatcher)','mr-gray-dreamcatcher','Gray, Mr.',0)],
 'from-a-buick-8':[
 ('Ned Wilcox','ned-wilcox','Wilcox, Ned',1),('Curtis Wilcox','curtis-wilcox','Wilcox, Curtis',0),('Sandy Dearborn','sandy-dearborn','Dearborn, Sander Freemont (Sandy)',0),('Ennis Rafferty','ennis-rafferty','Rafferty, Ennis',0),('Tony Schoondist','tony-schoondist','Schoondist, Tony',0),('Arky Arkanian','arky-arkanian','Arkanian, Arky',0),('Huddie Royer','huddie-royer','Royer, Hudson (Huddie)',0),('George Stankowski','george-stankowski','Stankowski, George',0),('Shirley Pasternak','shirley-pasternak','Pasternak, Shirley',0),('Eddie Jacubois','eddie-jacubois','Jacubois, Eddie',0),('Matt Babicki','matt-babicki','Babicki, Matt',0),('The Buick (From a Buick 8)','buick-roadmaster','Buick',0)],
 'colorado-kid':[
 ('Stephanie McCann','stephanie-mccann','Synopsis: Stephanie McCann',1),('Vince Teague','vince-teague','Synopsis: Vince Teague',0),('Dave Bowie','dave-bowie','Synopsis: Dave Bowie',0),('The Colorado Kid','colorado-kid','Synopsis and From the Flap: unidentified man and the mystery being recounted',0)],
 'blaze':[
 ('Blaze (Clayton Blaisdell Jr.)','clayton-blaisdell-jr','Synopsis: Clayton Blaisdell, Jr., a/k/a Blaze',1),('George Rackley','george-rackley','Synopsis: George Rackley',0),('Joe (Blaze)','joe-blaze','Synopsis: baby Joe',0)]}
capture=Path('/tmp/king-official-casts-27.json');indices=json.loads(capture.read_text()) if capture.exists() else None
for book,entries in configs.items():
 url=f'https://stephenking.com/works/novel/{book}.html';w=works[url];source=sources[url]
 for label,slug,locator,primary in entries:
  if indices is not None and book not in ['colorado-kid','blaze']:assert locator in dict(indices[book]),(book,locator)
  c='character:'+slug
  if c in existing:t['entity'].append(existing[c]);t['character'].append(chars[c])
  else:
   t['entity'].append(dict(id=c,kind='character',label=label,slug=slug));t['character'].append(dict(id=c,character_kind='object' if slug=='buick-roadmaster' else 'unknown' if slug in ['wolf-talisman','mr-gray-dreamcatcher'] else 'human'))
  layer='embedded-story' if slug=='colorado-kid' else 'outer-story'
  stage='Mystery recounted by the journalists; separate from the interview frame.' if slug=='colorado-kid' else 'Named literary participation across present action and recollection; no outcome or physical co-presence inferred.'
  a=f'assertion:cast27:{book}:{slug}';t['assertion'].append(dict(id=a,subject_id=c,predicate='appearance',object_id=w,context_work_id=w,story_stage=stage,verification='reference-reviewed',spoiler=False))
  t['evidence'].append(dict(assertion_id=a,source_id=source,locator=locator if book in ['colorado-kid','blaze'] else 'Characters → '+locator,stance='supports',checked_on=day,scope_note='Names-only literary evidence. Roles are editorial; no screen identities, physical traits, later fates or missing surnames inferred. Twinners remain separate people. A remembered person is not asserted to be physically present in the frame.'))
  t['character_role'].append(dict(appearance_assertion_id=a,character_id=c,work_id=w,role='unclassified' if slug=='colorado-kid' else 'primary' if primary else 'supporting',narrative_layer=layer,editorial_note='Partial names-only selection. Talisman twinners are not aliases. Colorado Kid investigation frame and recounted mystery are separate. Blaze’s remembered partner is not split into another ghost identity. Dreamcatcher names are literary, not film character biology.',reviewed_on=day))
t['research_task'].append(dict(id='research:cast27:jo-noonan-given-name',entity_id='character:jo-noonan',source_id=sources['https://stephenking.com/works/novel/bag-of-bones.html'],reason='character-name-conflict',detail='Official synopsis uses Joanna, while Characters uses Johanna. Display uses the source-supported short form Jo from the flap. Verify a literary edition before adding a full given-name alias; do not create two wives.'))
r.joinpath('reviewed',filename).write_text(json.dumps(dict(schemaVersion=1,reviewedOn=day,scope='Names-only review of eight novels: 70 roles, including the recounted Colorado Kid mystery figure separately from its frame. No new physical features, works or screen identities.',tables=t),ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:len(v) for k,v in t.items()}))
