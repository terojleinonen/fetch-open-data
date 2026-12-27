"""The manually reviewed 14 November 2026 literary-description batch.

No scraping or legacy import: the short factual paraphrases below are editorial
decisions. Re-running this file reproduces those decisions, not a fresh review.
"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DAY = '2026-11-14'
tables = {name: [] for name in ['entity', 'character', 'place', 'work_version',
                              'edition', 'source_document', 'assertion', 'evidence',
                              'physical_feature', 'research_task']}
sources, works = {}, {}
for filename in ['pilot.json', 'bibliography-01.json', 'bibliography-02-shorts.json']:
    old = json.loads((ROOT / 'reviewed' / filename).read_text())['tables']
    sources.update({r['url']: r['id'] for r in old.get('source_document', [])})
    works.update({r['value']: r['work_id'] for r in old.get('work_identifier', [])})


def official(slug):
    return 'https://stephenking.com/works/novel/' + slug + '.html'


def work(slug):
    url = slug if slug.startswith('https:') else official(slug)
    return works[url]


def source(url, title, kind, attribution=None):
    if url not in sources:
        sid = 'source:people-places:' + hashlib.sha256(url.encode()).hexdigest()[:20]
        row = dict(id=sid, url=url, title=title, source_kind=kind, retrieved_on=DAY)
        if attribution:
            row['attribution'] = attribution
        if kind == 'community':
            row['license_notice'] = 'Wikipedia contributors; CC BY-SA 4.0. Factual lead paraphrases only; no copied article prose or images.'
        tables['source_document'].append(row)
        sources[url] = sid
    return sources[url]


def evidence(aid, url, locator, note, stance='supports', edition=None):
    row = dict(assertion_id=aid, source_id=sources[url], locator=locator,
               stance=stance, checked_on=DAY, scope_note=note)
    if edition:
        row['edition_id'] = edition
    tables['evidence'].append(row)


REFERENCE = 'Literary public reference, manually checked; not a complete novel or named-edition/page verification. No screen performance, artwork or later life-stage facts inferred.'


def claim(aid, subject, predicate, wid, url, locator, text=None, version=None,
          stage=None, spoiler=False, pending=False, note=REFERENCE, edition=None):
    row = dict(id=aid, subject_id=subject, predicate=predicate, context_work_id=wid,
               verification='pending' if pending else 'reference-reviewed', spoiler=spoiler)
    if text is not None:
        row['value_text'] = text
    if predicate in ['appearance', 'place-appearance']:
        row['object_id'] = wid
    if version:
        row['context_version_id'] = version
    if stage:
        row['story_stage'] = stage
    tables['assertion'].append(row)
    evidence(aid, url, locator, note, 'lead' if pending else 'supports', edition)


def person(slug, label, kind, book, url, locator, stage, features, version=None,
           spoiler=False, note=REFERENCE, pending=False, appearance_url=None,
           appearance_locator=None):
    sid, wid = 'character:' + slug, work(book)
    tables['entity'].append(dict(id=sid, kind='character', label=label, slug=slug))
    tables['character'].append(dict(id=sid, character_kind=kind))
    claim('assertion:pp:appearance:' + slug, sid, 'appearance', wid,
          appearance_url or url, appearance_locator or locator,
          version=version, stage=stage, spoiler=spoiler,
          pending=pending and not appearance_url, note=note)
    for i, (category, text) in enumerate(features, 1):
        aid = f'assertion:pp:physical:{slug}:{i}'
        claim(aid, sid, 'physical-feature', wid, url, locator, text,
              version, stage, spoiler, pending, note)
        tables['physical_feature'].append(dict(assertion_id=aid, category=category))
    if pending:
        tables['research_task'].append(dict(id='research:pp:' + slug, entity_id=sid,
            reason='literary-physical-evidence', source_id=sources[url],
            detail='Community reference gives a scoped physical-description lead. Check a literary excerpt or independent editorial reference before accepting it. ' + note))


def place(slug, label, kind, book, url, locator, text, stage,
          version=None, note=REFERENCE, edition=None, pending=False,
          appearance_url=None, appearance_locator=None):
    sid, wid = 'place:' + slug, work(book)
    tables['entity'].append(dict(id=sid, kind='place', label=label, slug=slug))
    tables['place'].append(dict(id=sid, place_kind=kind))
    claim('assertion:pp:setting:' + slug, sid, 'place-appearance', wid,
          appearance_url or url, appearance_locator or locator, version=version,
          stage=stage, note=note, edition=edition,
          pending=pending and not appearance_url)
    claim('assertion:pp:environment:' + slug, sid, 'environment-description', wid,
          url, locator, text, version, stage, note=note, edition=edition, pending=pending)
    if pending:
        tables['research_task'].append(dict(id='research:pp:' + slug, entity_id=sid,
            reason='literary-environment-evidence', source_id=sources[url],
            detail='Place appearance is supported by the official novel page; the more specific environmental lead still needs a non-community literary reference. No mapping to real terrain is accepted.'))


TOWER = 'https://stephenking.com/darktower/misc/dark_tower_characters.html'
CHRISTINE = 'https://www.simonandschuster.com/books/Christine/Stephen-King/9781501144189'
CARRIE = 'https://www.penguinrandomhouseretail.com/book/?isbn=9780385086950'
FROBISHER = 'https://pshares.org/issue-article/thin-scenery/'
GAUNT = 'https://iris.unito.it/retrieve/e27ce431-dea0-2581-e053-d805fe0acbaa/Needful%20Things%20final.pdf'
FLAGG = 'https://rauli.cbs.dk/index.php/assc/article/download/4422/4862/17055'
BEN = 'https://psychopomp.com/fantasy/dec-2021-issue-74/all-the-kings-women-the-fats/'
SALEM = 'https://content.penguinrandomhouse.de/content/edition/excerpts_extended/Leseprobe_978-3-453-44108-8.pdf'
NICK = 'https://en.wikipedia.org/wiki/List_of_The_Stand_characters'
DUD = 'https://en.wikipedia.org/wiki/Kurt_Barlow'
BARRENS = 'https://en.wikipedia.org/wiki/It_(novel)'
source(TOWER, 'Dark Tower Characters — official literary reference', 'official-reference')
source(CHRISTINE, 'Christine — Simon & Schuster, chapter 1 public excerpt', 'publisher')
source(CARRIE, 'Carrie — Penguin Random House, public opening excerpt, ISBN 9780385086950', 'publisher')
source(FROBISHER, 'Thin Scenery — Ploughshares, Summer 2017', 'publisher')
source(GAUNT, 'Stephen King’s Needful Things: A Dystopian Vision of Capitalism during Its Triumph — author manuscript', 'secondary-reference', 'Mario Cedrini, Joselle Dagnes and Çınla Akdere; DOI 10.1080/01603477.2021.1932525; AperTO, University of Turin')
source(FLAGG, 'Randall Flagg: Stephen King’s Devil or Trickster? — American Studies in Scandinavia 35 (2003)', 'secondary-reference', 'Heidi Strengell; journal-hosted article')
source(BEN, 'All the King’s Women: the Fats — Fantasy Magazine, 28 December 2021', 'secondary-reference', 'Meg Elison; hosted by Psychopomp')
source(SALEM, 'Brennen muss Salem — Heyne, 2020, German publisher preview', 'publisher')
source(NICK, 'List of The Stand characters — Nick Andros, novel subsection', 'community', 'Wikipedia contributors')
source(DUD, 'Kurt Barlow — History / Salem’s Lot, novel subsection', 'community', 'Wikipedia contributors')
source(BARRENS, 'It (novel) — Plot / 1957–1958', 'community', 'Wikipedia contributors')

green = 'green-mile-the-complete-serial-novel'
person('john-coffey', 'John Coffey', 'human', green, official(green),
       'Characters → Coffey, John; Synopsis', 'The 1932 prison narrative.',
       [('height', 'Height: 6 feet 8 inches.')])
person('edgar-freemantle', 'Edgar Freemantle', 'human', 'duma-key', official('duma-key'),
       'Synopsis; From the Flap → construction accident', 'After the construction accident, at the beginning of the novel.',
       [('other-visible', 'Right arm absent following the accident.')])
person('paul-sheldon', 'Paul Sheldon', 'human', 'misery', official('misery'),
       'From the Flap → recovery in the farmhouse', 'Recovery after the opening car accident; subsequent injuries are not included.',
       [('other-visible', 'Both legs are badly injured; he uses a wheelchair.')])
person('dumpster', 'Dumpster', 'animal', 'misery', official('misery'),
       'Characters → Dumpster', 'The novel reference identifies Paul Sheldon’s cat; exact scene placement is unverified.',
       [('eyes', 'A cat with crossed eyes.')])
person('carrie-white', 'Carrie White', 'human', 'carrie', CARRIE,
       'Excerpt → opening Ewen High shower scene', 'Opening school shower scene, before the prom.',
       [('build', 'Heavy-set build.'), ('skin', 'Pimples on her neck, back and buttocks.'),
        ('hair', 'Her wet hair appears colourless in this scene.')],
       note='Publisher’s opening excerpt, not a complete novel collation. The colourless appearance is explicitly limited to wet hair; no permanent hair colour is inferred.')
person('rita-desjardin', 'Rita L. Desjardin', 'human', 'carrie', CARRIE,
       'Excerpt → Miss Desjardin enters the locker room', 'Opening school locker-room scene.',
       [('build', 'Slim, with visibly muscular legs.'), ('clothing', 'White shorts and a silver whistle.')],
       appearance_url=official('carrie'), appearance_locator='Characters → Desjardin, Rita L.',
       note='The official character entry supplies the name; the publisher excerpt supplies the visible features of Miss Desjardin. No actor’s appearance is used.')
person('ben-hanscom', 'Ben Hanscom', 'human', 'it', BEN,
       'Paragraphs beginning “Returning to IT” and “Fat is feminizing”', 'Childhood narrative; the adult body is treated separately below.',
       [('build', 'Heavy-set as a child.')],
       note='Named literary essay about the novel; factual body-description paraphrase only, not the essay’s judgement about character or worth. No numeric weight or film appearance inferred.')
# One identity, a second stage: do not flatten the adult and childhood builds.
claim('assertion:pp:physical:ben-hanscom:adult', 'character:ben-hanscom', 'physical-feature',
      work('it'), BEN, 'Paragraph beginning “Fat is feminizing” → Ben’s adulthood',
      'Lean in adulthood.', stage='Adult narrative, after the childhood period.', spoiler=True,
      note='Secondary literary essay describes the later change. Do not replace the childhood feature; the later-stage description is spoiler-protected.')
tables['physical_feature'].append(dict(assertion_id='assertion:pp:physical:ben-hanscom:adult', category='build'))
stand_revision = 'version:novel:stand:revised'
person('randall-flagg', 'Randall Flagg', 'supernatural', 'stand', FLAGG,
       'Printed p. 75 / PDF p. 8, section 4 → The Stand; source edition identified on printed p. 69',
       'First roadside introduction in the novel as discussed in the article’s 1990 text reference.',
       [('height', 'Tall.'), ('clothing', 'Faded jeans, a denim jacket and pointed cowboy boots.')],
       version=stand_revision,
       note='Secondary scholarly reading, citing a 1990 NEL text and novel p. 226. The page has not been checked in that edition directly. Earlier text and screen costumes are not asserted.')
person('jake-chambers', 'Jake Chambers', 'human', 'dark-tower-the-gunslinger', TOWER,
       'JAKE CHAMBERS', 'Childhood companion in The Gunslinger; exact textual revision unverified.',
       [('hair', 'Blond hair.'), ('eyes', 'Blue eyes.')])
person('eldred-jonas', 'Eldred Jonas', 'human', 'dark-tower-wizard-and-glass', TOWER,
       'BIG COFFIN HUNTERS → Jonas, Wizard and Glass', 'The Hambry narrative in Wizard and Glass.',
       [('hair', 'White hair.')])
person('susannah-dean', 'Susannah Dean', 'human', 'dark-tower-the-drawing-of-the-three', TOWER,
       'SUSANNAH DEAN → legs and formation of the identity', 'By the formation of the Susannah identity in The Drawing of the Three.',
       [('other-visible', 'Both legs end above the knees.')], spoiler=True,
       note='Literary guide explicitly connects the prior injury to this identity. The feature and identity-stage description are protected; no earlier uninjured-stage claim is made.')
person('little-sisters-of-eluria', 'Little Sisters of Eluria', 'collective',
       'https://stephenking.com/works/short/little-sisters-of-eluria.html', TOWER,
       'LITTLE SISTERS OF ELURIA', 'Their hospital-order presentation in The Little Sisters of Eluria.',
       [('clothing', 'Religious habits bearing a red rose emblem.')],
       note='A collective identity, counted separately from individual human characters. The literary short story is named explicitly; no individual sister’s face or comic artwork is imported.')
person('charlie-mcgee', 'Charlie McGee', 'human', 'firestarter', official('firestarter'),
       'From the Flap → description of the child pursued by The Shop', 'Childhood pursuit described by the novel’s public jacket reference.',
       [('hair', 'Hair worn in pigtails.')])
person('necromancer', 'Necromancer', 'animal', 'firestarter', official('firestarter'),
       'Characters → Necromancer', 'The horse Charlie rides on The Shop’s grounds.',
       [('species', 'A horse.'), ('other-visible', 'Black coat.')])
for slug, name, number in [('atropos', 'Atropos', 3), ('clotho', 'Clotho', 1), ('lachesis', 'Lachesis', 2)]:
    person(slug, name, 'supernatural', 'insomnia', official('insomnia'),
           f'Characters → {name}, identified as bald doctor #{number}',
           'The figure’s bald-doctor presentation; exact chapter placement unverified.',
           [('hair', 'Bald head.')], spoiler=True,
           note='One limited visible feature, not a complete portrait. The identity and presentation belong to the novel’s revelations and are spoiler-protected.')
person('homer-gamache', 'Homer Gamache', 'human', 'needful-things', official('needful-things'),
       'Characters → Gamache, Homer', 'The artificial arm mentioned in the novel’s indexed incident; exact prior appearance unverified.',
       [('other-visible', 'Has an artificial arm.')], spoiler=True,
       note='The source supports the visible prosthesis but describes it through a plot event. The incident is omitted from the trait; the record remains protected. No identity merge with a same-named person in The Dark Half.')
person('george-frobisher', 'Dr. George Frobisher', 'human',
       'https://stephenking.com/works/short/thin-scenery.html', FROBISHER,
       'Public opening stage direction, Ploughshares issue 133, Summer 2017',
       'Opening stage direction.', [('hair', 'White hair combed back.')],
       note='Only the public opening of the published dramatic text was checked. No inferred costume beyond that visible preview and no claim to full-text verification.')
person('arnie-cunningham', 'Arnie Cunningham', 'human', 'christine', CHRISTINE,
       'Excerpt → chapter 1, First Views; glasses at first sighting, complexion and eye description later in the same scene',
       'Opening car-purchase scene, before later changes.',
       [('clothing', 'Steel-rimmed glasses.'), ('skin', 'A blemished complexion.'), ('eyes', 'Gray eyes.')])
person('roland-lebay', 'Roland D. LeBay', 'human', 'christine', CHRISTINE,
       'Excerpt → chapter 1, First Views; seller’s entrance and self-identification',
       'His first meeting with Arnie and Dennis.',
       [('hair', 'Sparse, long, untidy hair.'), ('skin', 'Psoriasis visible on his exposed scalp.'),
        ('clothing', 'A back brace worn without a shirt.')])
person('leland-gaunt', 'Leland Gaunt', 'supernatural', 'needful-things', GAUNT,
       'PDF p. 10 / manuscript p. 9 → paragraph beginning “The shop proprietor”',
       'Initial shopkeeper presentation; subsequent forms are not inferred.',
       [('height', 'Tall.'), ('other-visible', 'Long hands.'), ('face', 'A kindly-looking face.')],
       note='Scholarly secondary account of the novel; not a direct edition check. Changing eye colours are not collapsed into one permanent eye colour.')
person('tom-billingsley', 'Tom Billingsley', 'human', 'regulators', official('regulators'),
       'Characters → Billingsley, Tom (Old Doc); Einstein, Albert',
       'White-haired presentation in The Regulators; exact scene placement unverified.',
       [('hair', 'White hair.')],
       note='The character’s own index row spells Billingsley; the Einstein cross-reference spells Billingsly while explicitly describing Tom’s hair. This within-page spelling variation is noted, not a cross-novel identity merge with Desperation.')

# Community-only physical claims stay pending even with a verified work appearance.
person('nick-andros', 'Nick Andros', 'human', 'stand', NICK,
       'Novel characters → Nick Andros; comparison of 1978 and 1990 injury sequences',
       'After the Shoyo assault in the 1990 revised text; not the original 1978 sequence.',
       [('clothing', 'Wears an eye patch after the eye injury.')], version=stand_revision,
       spoiler=True, pending=True, appearance_url=official('stand-the-complete-uncut-edition'),
       appearance_locator='Characters → Andros, Nick',
       note='The version-specific physical claim is a community lead only. Verify the 1990 textual sequence independently; no transfer to the original version is accepted.')
person('dud-rogers', 'Dud Rogers', 'human', 'salems-lot', DUD,
       'History → Salem’s Lot; novel encounter with Dud Rogers',
       'Initial novel description; subsequent events and screen presentations excluded.',
       [('build', 'A visibly hunched back.')], pending=True,
       appearance_url=official('salems-lot'), appearance_locator='Characters → Rogers, Dud',
       note='Only the novel-history subsection supplies this physical lead. The source’s adaptation sections and actors are excluded; independent literary confirmation remains open.')

place('duma-key', 'Duma Key', 'fictional', 'duma-key', official('duma-key'),
      'From the Flap → Edgar’s rented house and coast',
      'A sparsely developed stretch of the Florida coast, with a Gulf-facing beach where shells move with the tide.',
      'Edgar’s arrival and early coastal retreat.')
place('cold-mountain-penitentiary', 'Cold Mountain Penitentiary', 'fictional', green, official(green),
      'Synopsis; From the Flap → prison and death-row facility',
      'A prison whose death-row unit is known as the Green Mile; the prison narrative takes place in the 1930s.',
      'The 1930s prison narrative.',
      note='A limited institutional setting description. No state, real prison architecture, filming location or green floor material inferred.')
place('derry', 'Derry', 'fictional', 'it', official('it'),
      'Synopsis; From the Flap → city and underground drains',
      'A fictional Maine city with sewers and drains beneath its streets, connecting the childhood and adult settings.',
      'The 1958 and 1985 setting described by the novel reference.',
      note='City-level orientation only. Bangor as a source of inspiration does not make Derry a real city or establish a street map.')
place('needful-things-shop', 'Needful Things', 'fictional', 'needful-things', official('needful-things'),
      'Synopsis; Inspiration → small-town curio shop',
      'A curio shop in Castle Rock, selling a mixture of small collectable objects and unusual items.',
      'The shop’s opening week.',
      note='The shop is separate from the novel identity. Interior colours, furnishings, lighting and a floor plan are unverified.')
# The scholarly discussion additionally supports a backroom without invented décor.
evidence('assertion:pp:environment:needful-things-shop', GAUNT,
         'PDF p. 10 / manuscript p. 9 → varied merchandise and backroom',
         'Secondary corroboration of the merchandise-based environment; no inferred architectural details.')
place('castle-rock', 'Castle Rock', 'fictional', 'needful-things', official('needful-things'),
      'Synopsis; From the Flap → small Maine town and local businesses',
      'A small Maine town whose shops include Needful Things and Polly Chalmers’s sewing business.',
      'The autumn week described by Needful Things.',
      note='Town-level orientation, not a complete architectural description. No road layout or real geographical coordinates inferred.')
place('frobisher-office', 'Dr. Frobisher’s consulting office', 'fictional',
      'https://stephenking.com/works/short/thin-scenery.html', FROBISHER,
      'Public opening stage direction',
      'A psychiatrist’s consulting room with comfortable, costly-looking furnishings.',
      'Opening stage direction.',
      note='Editorial place label, not an asserted proper name. Only the public opening was checked; no colours or individual pieces of furniture inferred.')
place('libertyville', 'Libertyville', 'fictional', 'christine', official('christine'),
      'From the Flap → setting and Libertyville streets',
      'A middle-class Pittsburgh suburb, with residential streets and roads forming the novel’s local setting.',
      'The novel’s 1978 suburban setting.',
      note='Fictional community, distinct from real towns with this name and from film locations.')
place('jerusalems-lot', 'Jerusalem’s Lot', 'fictional', 'salems-lot', official('salems-lot'),
      'Synopsis; From the Flap → town description',
      'A small New England town of white timber-sided homes, leafy streets and church spires.',
      'The summer setting, before later changes to the town.',
      note='The town in the novel, not an automatic merge with the earlier historical setting of the short story Jerusalem’s Lot. Architectural details of film sets excluded.')
salem_version = 'version:novel:salems-lot:de-heyne-2020'
salem_edition = 'edition:salems-lot:heyne-9783453441088'
tables['work_version'].append(dict(id=salem_version, work_id=work('salems-lot'),
    label='German text in Heyne’s Brennen muss Salem publisher preview, 2020; not collated against the English original', version_kind='translation'))
tables['edition'].append(dict(id=salem_edition, version_id=salem_version,
    isbn='9783453441088', publisher='Heyne', publication_year=2020))
salem_publication = 'assertion:pp:publication:heyne-salem-preview'
claim(salem_publication, work('salems-lot'), 'publication', work('salems-lot'),
      SALEM, 'Publisher preview cover, publication panel and German text',
      'Brennen muss Salem, Heyne, ISBN 9783453441088, 2020 German publication preview.',
      version=salem_version,
      note='Metadata of this publisher preview only; translator identity and collation against English text remain unverified.',
      edition=salem_edition)
tables['work_version'][-1]['assertion_id'] = salem_publication
tables['edition'][-1]['assertion_id'] = salem_publication
place('marsten-house', 'Marsten House', 'fictional', 'salems-lot', SALEM,
      'Brennen muss Salem, printed pp. 29–30 / PDF pp. 25–26, Ben’s return to the house',
      'A large house facing the town from a hill, with boarded windows, a sagging roof and an overgrown approach.',
      'Ben’s first return in the main narrative.', version=salem_version, edition=salem_edition,
      note='English factual paraphrase of the named German publisher excerpt. Evidence is limited to this translated text; no English wording, universal edition match or film façade is asserted.')
place('poplar-street', 'Poplar Street', 'fictional', 'regulators', official('regulators'),
      'Synopsis; From the Flap → ordinary summer afternoon',
      'A residential street in Wentworth, Ohio, with family homes, lawns and a corner convenience store.',
      'The ordinary summer afternoon before the street’s transformation.',
      note='Initial environment only. Later transformed buildings are excluded; Desperation’s settings are not merged with it.')
place('mohaine-desert', 'Mohaine Desert', 'fictional', 'dark-tower-the-gunslinger', TOWER,
      'JAKE CHAMBERS → Way Station in the Mohaine Desert',
      'A desert region containing the Way Station where Roland encounters Jake.',
      'The Gunslinger journey; exact textual revision unverified.',
      note='Limited geographical orientation. The guide names the desert and station; terrain colours, distances and a map are not established.')
place('way-station', 'Way Station', 'fictional', 'dark-tower-the-gunslinger', TOWER,
      'JAKE CHAMBERS → first meeting in the Way Station',
      'A way station within the Mohaine Desert, used as the setting of Roland’s encounter with Jake.',
      'The Gunslinger first meeting; exact textual revision unverified.',
      note='A location inside the separately catalogued desert, not a second region. Only desert surroundings are established; station construction and furnishings remain unverified.')
place('boston', 'Boston', 'real', 'cell', official('cell'),
      'From the Flap → October 1, Clayton on Boylston Street; Synopsis',
      'The real city used as Cell’s opening urban setting, including Clayton’s walk along Boylston Street.',
      'Opening city sequence, before the journey north.',
      note='Real geographical identity, fictional events. This is a literary setting description, not current travel information, a filming location or a claim that the events occurred.')
place('ewen-high-school', 'Ewen High School', 'fictional', 'carrie', CARRIE,
      'Excerpt → opening school locker room and shared showers',
      'A high school whose opening locker-room scene includes shared showers, tiled surfaces and a whirlpool in a corner.',
      'Opening school scene, before the prom.',
      note='Only the opening publisher excerpt is described. The name is not the name of a film school or a real school being used as its counterpart.')
place('shop-firestarter-facility', 'The Shop’s facility', 'fictional', 'firestarter', official('firestarter'),
      'Characters → Necromancer; ?, Henry; ?, Duane; ?, Josie',
      'A facility with a front desk and outdoor grounds where horses are walked and Charlie rides.',
      'The Shop facility described in the novel’s character index.',
      note='Editorial label for the physical facility, distinct from the agency as an organisation. Only the indexed front desk and horse grounds are described; no address or architectural plan inferred.')
place('the-barrens', 'The Barrens', 'fictional', 'it', BARRENS,
      'Plot → 1957–1958, Ben’s escape into the Barrens',
      'An undeveloped marshy area used by the children as a meeting place.',
      'The childhood narrative.', pending=True, appearance_url=official('it'),
      appearance_locator='From the Flap → Ben’s escape into the Barrens',
      note='Community environmental lead; the official jacket reference establishes the named location, but not its marshy character. Do not infer real Bangor terrain.')

batch = dict(schemaVersion=1, reviewedOn=DAY,
    scope='First literary people/place expansion. Short original factual paraphrases; source and story-stage boundaries retained. Community-only descriptions remain pending. No legacy catalogue or screen-image import.',
    reviewNotes=[
        'Single-feature records are limited descriptions, not complete portraits.',
        'Physical injuries and later body changes retain stage and spoiler flags.',
        'Collectives, animals and object characters are reported separately from humans.',
        'Parent regions and places within them are distinct catalogue identities, not extra towns.',
        'Nick Andros, Dud Rogers and the Barrens environment remain research leads.',
        'Bibliography intake decisions, written work identities and collection links are unaffected.',
    ], tables=tables)
target = ROOT / 'reviewed/people-places-01.json'
target.write_text(json.dumps(batch, ensure_ascii=False, indent=2) + '\n')
print(str(target))
print({name: len(rows) for name, rows in tables.items()})
