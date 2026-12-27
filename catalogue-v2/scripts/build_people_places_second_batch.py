"""Reproduce the manually checked second literary-description batch (2026-11-14).

Public publisher excerpts supply facts, not licensed prose for redistribution.
This file neither scrapes sources nor reads the old website catalogue.
"""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DAY = '2026-11-14'
TABLES = {key: [] for key in ['entity', 'character', 'place', 'source_document',
                            'assertion', 'evidence', 'physical_feature', 'name_variant']}
sources, works, existing = {}, {}, {}
for filename in ['pilot.json', 'bibliography-01.json', 'bibliography-02-shorts.json', 'people-places-01.json']:
    data = json.loads((ROOT / 'reviewed' / filename).read_text())['tables']
    sources.update({row['url']: row['id'] for row in data.get('source_document', [])})
    works.update({row['value']: row['work_id'] for row in data.get('work_identifier', [])})
    existing.update({row['id']: row for row in data.get('entity', [])})


def novel(slug):
    return 'https://stephenking.com/works/novel/' + slug + '.html'


def wid(book):
    return works[book if book.startswith('https:') else novel(book)]


def source(url, title, kind='publisher', attribution=None):
    if url in sources:
        return
    sid = 'source:people-places-02:' + hashlib.sha256(url.encode()).hexdigest()[:20]
    row = dict(id=sid, url=url, title=title, source_kind=kind, retrieved_on=DAY)
    if attribution:
        row['attribution'] = attribution
    row['license_notice'] = 'All rights reserved by the source. Short original factual paraphrases only; no excerpt text or images redistributed.'
    TABLES['source_document'].append(row)
    sources[url] = sid


NOTE = 'Manually checked public literary excerpt; reference-reviewed, not a complete novel collation or named-edition/page verification. Visible details belong to the specified scene. No screen appearance inferred.'


def claim(identifier, subject, predicate, book, url, locator, stage, text=None,
          category=None, spoiler=False, note=NOTE):
    row = dict(id='assertion:pp02:' + identifier, subject_id=subject,
               predicate=predicate, context_work_id=wid(book), story_stage=stage,
               verification='reference-reviewed', spoiler=spoiler)
    if text:
        row['value_text'] = text
    if predicate in ['appearance', 'place-appearance']:
        row['object_id'] = wid(book)
    TABLES['assertion'].append(row)
    TABLES['evidence'].append(dict(assertion_id=row['id'], source_id=sources[url],
        locator=locator, stance='supports', checked_on=DAY, scope_note=note))
    if category:
        TABLES['physical_feature'].append(dict(assertion_id=row['id'], category=category))


def character(slug, label, book, url, locator, stage, features, aliases=(), note=NOTE):
    subject = 'character:' + slug
    assert subject not in existing, 'Review an existing identity instead of duplicating it'
    TABLES['entity'].append(dict(id=subject, kind='character', label=label, slug=slug))
    TABLES['character'].append(dict(id=subject, character_kind='human'))
    claim('appearance:' + slug, subject, 'appearance', book, url, locator, stage, note=note)
    for i, (category, text) in enumerate(features, 1):
        claim(f'physical:{slug}:{i}', subject, 'physical-feature', book, url, locator,
              stage, text, category, note=note)
    for alias in aliases:
        TABLES['name_variant'].append(dict(entity_id=subject, name=alias,
            context_work_id=wid(book), note='Explicit name used for this person in the cited literary excerpt: ' + locator))


def environment(slug, label, book, url, locator, stage, text, existing_place=False, note=NOTE):
    subject = 'place:' + slug
    assert (subject in existing) == existing_place
    if not existing_place:
        TABLES['entity'].append(dict(id=subject, kind='place', label=label, slug=slug))
        TABLES['place'].append(dict(id=subject, place_kind='fictional'))
    claim('setting:' + slug, subject, 'place-appearance', book, url, locator, stage, note=note)
    claim('environment:' + slug, subject, 'environment-description', book, url, locator,
          stage, text, note=note)


BILLY = 'https://www.simonandschuster.com/books/Billy-Summers/Stephen-King/9781982173616'
INSTITUTE = 'https://www.simonandschuster.com/books/The-Institute/Stephen-King/9781982110567'
SHINING = 'https://www.penguinrandomhouseretail.com/book/?isbn=9780345806789'
FINDERS = 'https://stephenking.com/promo/finders-keepers/finders_keepers_excerpt.pdf'
PET = 'https://parents.simonandschuster.com/9780743412285'
SALEM = 'https://penguinrandomhouselibrary.com/book/?isbn=9780385528221'
REVIVAL = 'https://www.scribd.com/doc/243138064/Revival-A-Novel-By-Stephen-King'
REVIVAL_PROMO = 'https://stephenking.com/promo/revival/'
MERCEDES = 'https://stephenking.com/promo/mr_mercedes/mr-mercedes-excerpt.html'
MERCEDES_PUBLISHER = 'https://www.simonandschuster.com/books/Mr-Mercedes/Stephen-King/The-Bill-Hodges-Trilogy/9781476754451'
APT = 'https://parents.simonandschuster.com/9781982115449'
APT_WORK = 'https://stephenking.com/works/novella/apt-pupil.html'
JOYLAND = 'https://stephenking.com/promo/joyland/excerpt.html'
HARRY = novel('11-22-63')
for url, title in [
    (BILLY, 'Billy Summers — Simon & Schuster, chapter 1 excerpt'),
    (INSTITUTE, 'The Institute — Simon & Schuster, The Night Knocker excerpt'),
    (SHINING, 'The Shining — Penguin Random House, chapter 1 excerpt'),
    (PET, 'Pet Sematary — Simon & Schuster, chapter 1 excerpt'),
    (SALEM, 'Salem’s Lot — Penguin Random House Library Marketing, chapters 1–2 excerpt'),
    (APT, 'Apt Pupil — Simon & Schuster, opening excerpt'),
]:
    source(url, title)
source(FINDERS, 'Finders Keepers — official chapter 1 excerpt, printed pp. 3–14', 'official-reference')
source(REVIVAL, 'Revival — Simon and Schuster public excerpt on Scribd',
       attribution='Uploaded by Simon and Schuster; linked as Launch Excerpt by the official StephenKing.com Revival promotion.')
source(REVIVAL_PROMO, 'Revival — official promotion identifying the publisher excerpt', 'official-reference')
source(MERCEDES, 'Mr. Mercedes — official extended excerpt, sections 13–19', 'official-reference')
source(MERCEDES_PUBLISHER, 'Mr. Mercedes — Simon & Schuster, novel synopsis')
source(JOYLAND, 'Joyland — official opening excerpt', 'official-reference')
# HARRY already has a source in the bibliography batch.
assert HARRY in sources

character('frank-macintosh', 'Frank Macintosh', 'billy-summers', BILLY,
    'Excerpt, chapter 1, section 1 → arrival in the hotel lobby',
    'Opening hotel meeting.',
    [('height', 'Tall.'), ('hair', 'Black pompadour with a small bald patch at the back.'),
     ('clothing', 'Wears a suit.')], aliases=['Frankie Elvis', 'Solar Elvis'])
character('paulie-logan', 'Paulie Logan', 'billy-summers', BILLY,
    'Excerpt, chapter 1, section 1 → second visitor, identified as Paulie Logan',
    'Opening hotel meeting.',
    [('height', 'Short.'), ('clothing', 'Glasses and a suit.')])
character('nick-majarian', 'Nick Majarian', 'billy-summers', BILLY,
    'Excerpt, chapter 1, section 2 → Nick in the house hallway',
    'First house meeting.',
    [('build', 'Heavy-set, with a prominent belly.'), ('hair', 'Thinning hair combed flat.'),
     ('face', 'Round, tanned face.'), ('clothing', 'An expensive suit.')])
character('tim-jamieson', 'Tim Jamieson', 'institute', INSTITUTE,
    'Excerpt, The Night Knocker, sections 1, 3 and 5 → plane, librarian’s observation, arrival in DuPray',
    'Opening journey and arrival in DuPray.',
    [('height', 'A little over 5 feet 10 inches tall.'), ('build', 'Muscular rather than large.'),
     ('clothing', 'Glasses, work boots, dusty jeans and a blue work shirt.')])
character('tag-faraday', 'Tag Faraday', 'institute', INSTITUTE,
    'Excerpt, The Night Knocker, section 5 → red-haired deputy introduces himself',
    'Tim’s first visit to the sheriff’s office.',
    [('build', 'Lanky.'), ('hair', 'Red hair.')])
character('john-ashworth', 'John Ashworth', 'institute', INSTITUTE,
    'Excerpt, The Night Knocker, section 6 → Sheriff Ashworth’s entrance',
    'First interview with Tim.',
    [('build', 'A large belly.'), ('hair', 'Abundant white hair.'), ('face', 'Heavy jowls.'),
     ('clothing', 'Uniform shirt and a ruby pinkie ring.')], aliases=['Sheriff John'])
character('norbert-hollister', 'Norbert Hollister', 'institute', INSTITUTE,
    'Excerpt, The Night Knocker, sections 7 and 11 → motel owner, later identified by full name',
    'Tim’s first night at the motel.',
    [('build', 'Very thin.'), ('hair', 'A Beatles-style haircut.'),
     ('clothing', 'Paisley waistcoat, short khaki trousers, white socks and old trainers.')],
    note=NOTE + ' The later naming confirms the motel proprietor’s identity. The animal comparison for his face is not converted into an anatomical claim.')
character('wendy-gullickson', 'Wendy Gullickson', 'institute', INSTITUTE,
    'Excerpt, The Night Knocker, section 9 → deputy’s briefing and flushed cheeks',
    'Tim’s initial job briefing.',
    [('hair', 'Blond hair in a tight bun.'), ('skin', 'Very fair complexion.')])
character('annie-ledoux', 'Annie Ledoux', 'institute', INSTITUTE,
    'Excerpt, The Night Knocker, section 12 → Annie’s appearance, hands and smile',
    'Tim’s early visits to Annie in DuPray.',
    [('build', 'Extremely thin.'), ('other-visible', 'Fingers visibly twisted by arthritis.'),
     ('face', 'Few teeth remaining.')], aliases=['Orphan Annie'],
    note=NOTE + ' Separate identity from Annie Wilkes. Uncertain age estimates and assumptions about mental health are excluded.')
character('corbett-denton', 'Corbett Denton', 'institute', INSTITUTE,
    'Excerpt, The Night Knocker, section 12 → the barber on his shop’s stoop',
    'Tim’s early night rounds.',
    [('build', 'Overweight.'), ('hair', 'Balding.')], aliases=['Drummer'])
character('stuart-ullman', 'Stuart Ullman', 'shining', SHINING,
    'Excerpt, chapter 1 → opening description and interview at the desk',
    'Jack’s job interview.',
    [('height', '5 feet 5 inches tall.'), ('build', 'Plump.'), ('hair', 'Balding, with a precise parting.'),
     ('clothing', 'Dark suit, gray tie and a flower in the lapel.')])
character('john-rothstein', 'John Rothstein', 'finders-keepers', FINDERS,
    'Chapter 1, 1978; printed p. 5 / PDF p. 3, and printed p. 12 / PDF p. 10',
    'The 1978 home-invasion scene.',
    [('hair', 'Only white tufts remain above his ears.'), ('clothing', 'Loose blue pyjamas.'),
     ('other-visible', 'Arthritic, knotted fingers.')])
character('morris-bellamy', 'Morris Bellamy', 'finders-keepers', FINDERS,
    'Chapter 1, 1978; printed pp. 10–12 / PDF pp. 8–10 → Morrie removes his mask; full name at end of excerpt',
    'The 1978 intrusion, after he removes the balaclava.',
    [('hair', 'Red hair.'), ('eyes', 'Green-gray eyes.'), ('skin', 'Very pale skin.'),
     ('face', 'Conspicuously red lips.'), ('clothing', 'A checked jacket.')], aliases=['Morrie'],
    note=NOTE + ' These are the young man’s 1978 features. Do not transfer them to his later post-prison appearance.')
character('eileen-creed', 'Eileen Creed', 'pet-sematary', PET,
    'Chapter 1 → Ellie in the rear-view mirror as the family reaches the house',
    'The family’s arrival in Ludlow.',
    [('hair', 'Dark blond hair.'), ('eyes', 'Brown eyes.')], aliases=['Ellie'])
character('susan-norton', 'Susan Norton', 'salems-lot', SALEM,
    'Chapter 2, Susan (I) → first park meeting and introduction',
    'First park meeting with Ben.',
    [('hair', 'Light blond hair.'), ('clothing', 'A silk scarf tied over her hair.')])
character('charles-jacobs', 'Charles Jacobs', 'revival', REVIVAL,
    'Chapter I, section 3 → first meeting with Jamie and self-introduction',
    'Jamie’s childhood, October 1962.',
    [('clothing', 'Black clerical jacket and shirt with a clerical collar, blue jeans and worn loafers.')],
    note=NOTE + ' A limited clothing-only description. Later facial ageing, hair and body are not established by this excerpt.')
TABLES['evidence'].append(dict(assertion_id='assertion:pp02:appearance:charles-jacobs',
    source_id=sources[REVIVAL_PROMO], locator='Synopsis names Charles Jacobs; Excerpts Now Available → Launch Excerpt',
    stance='supports', checked_on=DAY,
    scope_note='Official promotion corroborates literary identity and the publisher-uploaded excerpt’s provenance; it does not independently verify the clothing.'))
character('jamie-morton', 'Jamie Morton', 'revival', REVIVAL,
    'Chapter I, section 2 → birthday clothing remembered by the narrator',
    'First school year following his sixth birthday.',
    [('clothing', 'A brown sweater with yellow stripes.')],
    note=NOTE + ' One particular childhood garment, not a claim about habitual clothing or adult appearance. Narrator’s age is context, not a counted physical trait.')
character('bill-hodges', 'Bill Hodges', 'mr-mercedes', MERCEDES,
    'Section 18 → the retired investigator sitting in DeMasio’s',
    'Retirement-period restaurant scene, distinct from the earlier interview flashback.',
    [('build', 'Overweight.')],
    note=NOTE + ' One limited build description. Nothing about later novels or screen casting is inferred.')
TABLES['evidence'].append(dict(assertion_id='assertion:pp02:appearance:bill-hodges',
    source_id=sources[MERCEDES_PUBLISHER], locator='About the Book → ex-cop Bill Hodges',
    stance='supports', checked_on=DAY,
    scope_note='The publisher synopsis supplies the full name and retired investigator identity. The extended excerpt supplies the visible build.'))
for book in ['finders-keepers', 'end-of-watch']:
    assert novel(book) in sources
    claim('appearance:bill-hodges:' + book, 'character:bill-hodges', 'appearance', book,
          novel(book), 'Synopsis → Bill Hodges named in the investigation',
          'The novel’s investigation narrative; a narrower scene has not been checked.',
          note='Official public novel reference confirms this recurring character. No Mr. Mercedes physical features are carried into this work.')
character('olivia-trelawney', 'Olivia Trelawney', 'mr-mercedes', MERCEDES,
    'Sections 16–17 → the detectives recall questioning her at her mother’s apartment',
    'Interview flashback immediately after the car attack.',
    [('eyes', 'Bloodshot eyes with reddened rims during this interview.'),
     ('clothing', 'A dress with a boat neckline.')],
    note=NOTE + ' The eye redness is a temporary scene observation, not an iris colour or permanent condition.')
character('harry-dunning', 'Harry Dunning', '11-22-63', HARRY,
    'Synopsis → Harry’s essay and the visible effect of his old leg injury',
    'Adult Harry in the opening GED-class account, before intervention in the past.',
    [('other-visible', 'An uneven gait following an old leg injury.')],
    note='Official novel synopsis; reference-reviewed rather than edition/page verified. This is the opening timeline’s adult gait, not a universal claim across altered timelines.')
character('todd-bowden', 'Todd Bowden', APT_WORK, APT,
    'Section 1 → opening physical description on the bicycle',
    'Opening 1974 childhood description.',
    [('height', '5 feet 8 inches tall.'), ('build', 'Weighs 140 pounds.'),
     ('hair', 'Golden-blond hair.'), ('eyes', 'Blue eyes.'),
     ('skin', 'Light tan, without visible acne.'), ('face', 'Even, white teeth.')],
    note=NOTE + ' Physical description belongs to the novella, not the entire Different Seasons collection. Moral labels in the narration are excluded.')
character('kurt-dussander', 'Kurt Dussander', APT_WORK, APT,
    'Section 1 → answering the door, before changing into street clothes',
    'Opening 1974 morning visit at home.',
    [('hair', 'Long white hair with yellowing areas and unshaven stubble.'),
     ('face', 'Wrinkled, pouchy face, still puffy from sleep.'),
     ('eyes', 'Deep-set, bloodshot eyes.'), ('clothing', 'A faded bathrobe and slippers.'),
     ('other-visible', 'Arthritic fingers with long, yellowed nails.')], aliases=['Arthur Denker'],
    note=NOTE + ' Scene observations are not an actor likeness or historical biography. Later, neatly dressed street presentation is kept separate.')

environment('midwood', 'Midwood', 'billy-summers', BILLY,
    'Chapter 1, section 2 → journey from downtown; section 3 → neighbourhood named',
    'Opening drive to the house meeting.',
    'A residential district with small, mostly single-storey houses and modest lawns; some homes need repairs.',
    note=NOTE + ' No real Midwood neighbourhood, city coordinates or state is equated with this fictional district.')
environment('dupray', 'DuPray', 'institute', INSTITUTE,
    'The Night Knocker, sections 5, 9 and 12 → Main Street, depot and edge of town',
    'Tim’s first weeks in town.',
    'A small South Carolina town with a short business street, a rail depot and warehouses beside wooded, boggy ground.')
environment('creed-family-house', 'The Creed family’s house', 'pet-sematary', PET,
    'Chapter 1 → the house and property seen on arrival',
    'The family’s first arrival.',
    'A white colonial house with a long shed, broad lawn and a field leading back to woodland.',
    note=NOTE + ' Editorial label for the novel’s house. No real address, film house or floor plan from an adaptation is used.')
environment('pet-sematary', 'Pet Sematary', 'pet-sematary', PET,
    'About the Book → the children’s burial ground in the woods',
    'Public premise of the novel.',
    'A makeshift woodland cemetery where generations of local children have buried pets.',
    note='Publisher’s novel synopsis. This is the pet cemetery, not the separate burial ground beyond it; no later supernatural claims or screen layout inferred.')
environment('heaven-beach', 'Heaven Beach', 'joyland', JOYLAND,
    'Opening paragraphs → autumn walk along the shore and seasonal homes',
    'Autumn 1973.',
    'A North Carolina shore with pale sand, seagrass and summer houses, largely quiet after the holiday season.',
    note=NOTE + ' Describes the fictional story setting. No real beach, tourist route or filming location is identified.')
environment('shoplaw-accommodations', 'Mrs. Shoplaw’s Beachside Accommodations', 'joyland', JOYLAND,
    'Opening paragraphs → Devin’s departure from his second-floor apartment',
    'Autumn 1973.',
    'Lodgings in Heaven’s Bay, where Devin’s second-floor apartment is reached by outside stairs.',
    note=NOTE + ' No architectural details beyond the stated upper-floor accommodation and outside access are inferred.')
environment('harlow', 'Harlow', 'revival', REVIVAL,
    'Chapter I, sections 2–3 → childhood roads and Methodist Road',
    'Jamie’s childhood in 1962.',
    'A rural town with mostly dirt roads in the childhood account, including Methodist Road near the Morton home.',
    note=NOTE + ' The road surfaces are limited to the 1962 memory, not asserted for the town in later decades.')
environment('harlow-parsonage', 'Harlow Methodist parsonage', 'revival', REVIVAL,
    'Chapter I, section 5 → walk to the parsonage and neighbouring church',
    'Jamie’s first childhood visit.',
    'A white house with black shutters and a dirt driveway, standing near the Methodist church.',
    note=NOTE + ' Editorial location label. Peaceable Lake in this excerpt is a tabletop model in the garage, not a geographical lake being catalogued here.')
environment('marsten-house', 'Marsten House', 'salems-lot', SALEM,
    'Chapter 1, Ben (I), section 2 → exterior on Ben’s return',
    'Ben’s first return in the main narrative.',
    'An expansive hilltop house with boarded windows, weathered gray walls, roof damage and an overgrown path.',
    existing_place=True,
    note=NOTE + ' New English excerpt evidence alongside the earlier German-scoped description. No text-version collation or correspondence across every edition is asserted.')
environment('overlook-hotel', 'Overlook Hotel', 'shining', SHINING,
    'Chapter 1 → Ullman explains the floor plans during the interview',
    'Caretaker job interview, before the winter closure.',
    'The lobby has a central reception desk; the wings contain dining, lounge and banquet spaces, while unwanted furnishings are stored in the attic.',
    existing_place=True,
    note=NOTE + ' Details stated in the literary interview, not the architecture of a real hotel or film set.')

assert len(TABLES['character']) == 22
assert len(TABLES['place']) == 8
batch = dict(schemaVersion=1, reviewedOn=DAY,
    scope='Second manually reviewed literary-description batch; 22 new human characters, eight new fictional places and new English evidence for two existing places. No legacy data or screen imagery imported.',
    summary=dict(newCharacters=22, newPlaces=8, existingPlacesEnriched=2, additionalLiteraryAppearances=2,
                 startingReadyCharacters=26, startingReadyPlaces=17),
    reviewNotes=[
        'Limited clothing-only entries remain limited; no complete-portrait claim.',
        'Temporary eye redness is not iris colour. A jacket photograph does not establish Ben Mears’s iris colour.',
        'Novel clothes, skin and hair are not taken from adaptation actors or illustrations.',
        'Morris Bellamy’s 1978 appearance is not assigned to the later post-prison phase.',
        'Apt Pupil characters link to the novella; no new work is created for a standalone edition.',
        'Scribd excerpt is publisher-uploaded and linked by the author’s official promotion; unrelated user uploads are not accepted by association.',
        'Earlier community-only leads remain pending.',
    ], tables=TABLES)
(ROOT / 'reviewed/people-places-02.json').write_text(json.dumps(batch, ensure_ascii=False, indent=2) + '\n')
print({key: len(value) for key, value in TABLES.items()})
