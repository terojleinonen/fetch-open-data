"""Materialize the explicitly reviewed first bibliography batch. No legacy input."""
import collections
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
DATE = '2026-11-14'
BASE = 'https://stephenking.com/works/'


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()[:24]


def slug(value):
    return re.sub(r'[^a-z0-9]+', '-', value.lower()).strip('-')


def main():
    intake = json.loads((ROOT / 'intake/official-index.json').read_text())
    headers = json.loads((ROOT / 'intake/work-page-headers.json').read_text())
    pages = {row['url']: row for row in headers['records'] if row['result'] == 'observed'}
    if any(page['retrievedOn'] != DATE for page in pages.values()):
        raise ValueError('This dated decision set requires its reviewed source snapshot. New source observations need a new review batch.')
    pilot = json.loads((ROOT / 'reviewed/pilot.json').read_text())['tables']
    existing = {row['value']: row['work_id'] for row in pilot['work_identifier']}
    sources = {row['url']: row for row in pilot['source_document']}
    existing_identity = {row['subject_id']: row['id'] for row in pilot['assertion'] if row['predicate'] == 'work-identity'}
    batch = {'schemaVersion': 1, 'reviewedOn': DATE, 'scope': 'Work identities and explicit bibliography relationships only. Source date fields are observations, not newly verified first-publication dates. No old data directory is read.', 'tables': {}, 'resolutions': [], 'openQuestions': []}
    tables = batch['tables']
    def add(table, row):
        tables.setdefault(table, []).append(row)
        return row
    def source(url, title=None, kind='official-reference'):
        if url in sources:
            return sources[url]['id']
        title = title or 'Stephen King | ' + pages[url]['title']
        record = {'id': 'source:bibliography:' + digest(url), 'url': url, 'title': title, 'source_kind': kind, 'retrieved_on': DATE}
        sources[url] = record
        add('source_document', record)
        return record['id']
    def fact(subject, predicate, text, url, locator, note, obj=None):
        identity = 'assertion:bibliography:' + digest('|'.join([subject, predicate, text, url]))
        add('assertion', {'id': identity, 'subject_id': subject, 'predicate': predicate, 'value_text': text, **({'object_id': obj} if obj else {}), 'context_work_id': subject, 'verification': 'reference-reviewed', 'spoiler': False})
        add('evidence', {'assertion_id': identity, 'source_id': source(url), 'locator': locator, 'stance': 'supports', 'checked_on': DATE, 'scope_note': note})
        return identity

    exceptions = {
        'novel/salems-lot-illustrated-edition.html': ('edition', 'novel/salems-lot.html', 'Illustrated edition; additional material remains attached to this edition, not a second novel.'),
        'novel/joyland-illustrated-edition.html': ('edition', 'novel/joyland.html', 'Illustrated edition of the same novel, not a new novel identity.'),
        'novel/stand-the-complete-uncut-edition.html': ('text-version', 'novel/stand.html', 'Expanded/reworked text of The Stand. Version-specific characters and details must not leak into the original text.'),
        'novel/dark-tower-the-gunslinger-(revised).html': ('text-version', 'novel/dark-tower-the-gunslinger.html', 'Revised text of The Gunslinger; retained as a separate version of one work.'),
    }
    parts = ['the-two-dead-girls', 'the-mouse-on-the-mile', 'coffeys-hands', 'the-bad-death-of-eduard-delacroix', 'night-journey', 'coffey-on-the-mile']
    for part in parts:
        exceptions['novel/green-mile-' + part + '.html'] = ('serial-part', 'novel/green-mile-the-complete-serial-novel.html', 'One of six publication instalments of The Green Mile; not an additional independent novel.')
    unresolved = {
        'unpublished/cats-eye.html': 'The source lists an unpublished item but describes the released film. Establish the written script identity and print-publication status before treating this as a literary work.',
        'unpublished/chinga.html': 'The source describes a co-written television episode. Keep the written script and the broadcast episode distinct; print-publication status and the script identity require their own evidence.',
    }
    batch['reviewedExceptions'] = {**{key: {'relation': value[0], 'targetUrl': BASE + value[1], 'reason': value[2]} for key, value in exceptions.items()}, **{key: {'relation': 'needs-research', 'reason': value} for key, value in unresolved.items()}}
    types = {'Novel': 'novel', 'Bachman Novel': 'novel', 'Novella': 'novella', 'Story Collection': 'collection', 'Nonfiction': 'nonfiction', 'Unpublished': 'unclassified'}
    canonical = {}
    rows = [row for row in intake['records'] if row['type'] in types]
    for row in rows:
        path = row['url'].removeprefix(BASE)
        if path in exceptions:
            continue
        if path in unresolved:
            batch['openQuestions'].append({'intakeId': row['id'], 'url': row['url'], 'reason': unresolved[path], 'decision': 'needs-research'})
            continue
        page = pages.get(row['url'])
        if not page or page['title'] != row['title']:
            raise ValueError('Missing/mismatched source title: ' + row['url'])
        form = 'collection' if path == 'novel/bachman-books.html' else types[row['type']]
        if path == 'unpublished/aftermath.html':
            form = 'novella'
        if path == 'unpublished/cannibals.html':
            form = 'novel'
        base = Path(urlparse(row['url']).path).stem
        work_id = existing.get(row['url']) or 'work:' + form + ':' + base
        label = 'The Green Mile' if base == 'green-mile-the-complete-serial-novel' else page['title']
        canonical[row['url']] = {'id': work_id, 'form': form, 'row': row, 'label': label}
        if row['url'] not in existing:
            add('entity', {'id': work_id, 'kind': 'work', 'label': label, 'slug': slug(base) + '-' + form})
            add('work', {'id': work_id, 'form': form, 'publication_state': 'unpublished' if row['type'] == 'Unpublished' else 'published'})
            add('work_identifier', {'namespace': 'stephenking-work-url', 'value': row['url'], 'work_id': work_id})
        source(row['url'])
        if label != page['title']:
            add('name_variant', {'entity_id': work_id, 'name': page['title'], 'context_work_id': work_id, 'note': 'Official collected-edition label; canonical work title is shortened to The Green Mile.'})
        assertion = existing_identity.get(work_id) or fact(work_id, 'work-identity', label, row['url'], 'Work heading; official work record', 'Identity of this named work only. Form follows the official catalogue except the explicitly reviewed omnibus/manuscript cases. First publication, textual collation and edition details are outside this decision.')
        batch['resolutions'].append({'observation_id': row['id'], 'relation': 'work-identity', 'work_id': work_id, 'assertion_id': assertion, 'reviewed_on': DATE, 'note': 'Named literary work identified from its matching official work page; publication dates remain a separate review.'})

    versions = {}
    def version(target, suffix='base', kind='unverified', label='Text associated with this work; textual collation remains unreviewed', assertion=None):
        key = target['id'] + ':' + suffix
        if key not in versions:
            versions[key] = 'version:' + key.removeprefix('work:')
            add('work_version', {'id': versions[key], 'work_id': target['id'], 'label': label, 'version_kind': kind, **({'assertion_id': assertion} if assertion else {})})
        return versions[key]

    for row in rows:
        path = row['url'].removeprefix(BASE)
        if path not in exceptions:
            continue
        if pages.get(row['url'], {}).get('title') != row['title']:
            raise ValueError('Exception source not observed: ' + path)
        relation, target_path, note = exceptions[path]
        target = canonical[BASE + target_path]
        add('work_identifier', {'namespace': 'stephenking-work-url', 'value': row['url'], 'work_id': target['id']})
        add('name_variant', {'entity_id': target['id'], 'name': row['title'], 'context_work_id': target['id'], 'note': note})
        assertion = fact(target['id'], 'publication', row['title'], row['url'], 'Work heading; edition/revision or serial-publication note', note + ' Index dates are not used as the work’s first-publication date.')
        resolution = {'observation_id': row['id'], 'relation': relation, 'work_id': target['id'], 'assertion_id': assertion, 'reviewed_on': DATE, 'note': note}
        if relation == 'text-version':
            version(target, 'original', 'original', 'Original text; separate from the later revised text')
            resolution['version_id'] = version(target, 'revised', 'revision', row['title'], assertion)
        elif relation == 'edition':
            resolution['version_id'] = version(target)
            resolution['edition_id'] = 'edition:' + digest(row['url'])
            add('edition', {'id': resolution['edition_id'], 'version_id': resolution['version_id'], 'binding': 'Illustrated edition', 'assertion_id': assertion})
        else:
            resolution['version_id'] = version(target, 'serial-text', 'original', 'Text of the six-part serial novel')
            resolution['part_id'] = 'part:green-mile:' + str(parts.index(path.removeprefix('novel/green-mile-').removesuffix('.html')) + 1)
            add('publication_part', {'id': resolution['part_id'], 'version_id': resolution['version_id'], 'ordinal': int(resolution['part_id'].split(':')[-1]), 'title': row['title'], 'assertion_id': assertion})
        batch['resolutions'].append(resolution)

    # Authorship is not inferred by splitting the sometimes misleading Written With field.
    people = {}
    def credit(target, name, role, url, locator, display=None):
        if name not in people:
            people[name] = 'contributor:' + slug(name)
            add('contributor', {'id': people[name], 'name': name})
        assertion = fact(target['id'], 'authorship', (display or name) + ' — ' + role, url, locator, 'Book-level contribution credit only; this does not claim exclusive authorship or transfer credits to related books.')
        add('work_contributor', {'work_id': target['id'], 'contributor_id': people[name], 'role': role, 'credit_name': display or name, 'assertion_id': assertion})
    coauthors = {
        'novel/black-house.html': 'Peter Straub', 'novel/talisman.html': 'Peter Straub',
        'novel/sleeping-beauties.html': 'Owen King', 'novel/gwendys-final-task.html': 'Richard Chizmar',
        'novella/gwendys-button-box.html': 'Richard Chizmar', 'novel/other-worlds-than-these.html': 'Peter Straub',
        'nonfiction/faithful.html': "Stewart O'Nan",
    }
    publisher_gwendy = 'https://www.cemeterydance.com/gwendys-button-box-stephen-king-richard-chizmar.html'
    publisher_worlds = 'https://www.simonandschuster.com/books/Other-Worlds-Than-These/Stephen-King/The-Talisman-Trilogy/9781668233092'
    source(publisher_gwendy, "Gwendy's Button Box — Cemetery Dance Publications", 'publisher')
    source(publisher_worlds, 'Other Worlds Than These — Simon & Schuster', 'publisher')
    faq = 'https://stephenking.com/faq/'
    source(faq, 'Stephen King | Frequently Asked Questions', 'official-reference')
    for url, target in canonical.items():
        path = url.removeprefix(BASE)
        byline = 'Richard Bachman' if target['row']['type'] == 'Bachman Novel' and path != 'novel/bachman-books.html' else 'Stephen King'
        role = 'contributor' if 'mid-life-confidential' in path else 'coauthor' if path in coauthors else 'author'
        credit_url = publisher_gwendy if path == 'novella/gwendys-button-box.html' else publisher_worlds if path == 'novel/other-worlds-than-these.html' else url
        credit(target, 'Stephen King', role, credit_url, 'Author credit on the official work record / publisher byline', byline)
        if byline == 'Richard Bachman':
            assertion = tables['work_contributor'][-1]['assertion_id']
            add('evidence', {'assertion_id': assertion, 'source_id': source(faq), 'locator': 'FAQ — Why did you write books as Richard Bachman?', 'stance': 'supports', 'checked_on': DATE, 'scope_note': 'Pseudonym identity only. Work identity is supported separately by its official catalogue record.'})
        if path in coauthors:
            credit(target, coauthors[path], 'coauthor', credit_url, 'Written With / publisher author byline')
        if path == 'nonfiction/nightmares-in-the-sky.html':
            credit(target, 'f-stop Fitzgerald', 'photographer', url, 'Synopsis — photographs by Fitzgerald, text by King')
        if 'mid-life-confidential' in path:
            for name in ['Dave Barry','Tad Bartimus','Roy Blount, Jr.','Michael Dorris','Robert Fulghum','Kathi Kamen Goldmark','Matt Groening','Tabitha King','Barbara Kingsolver','Al Kooper','Greil Marcus','Dave Marsh','Ridley Pearson','Joel Selvin','Amy Tan']:
                credit(target, name, 'contributor', url, 'Synopsis — Chapters are written by')
            credit(target, 'Tabitha King', 'photographer', url, 'Synopsis — photographs by Tabitha King')

    # The official web tables are usually alphabetical, so no reading-order ordinal is inferred.
    unresolved_contents = []
    for url, target in canonical.items():
        if target['form'] != 'collection':
            continue
        page = pages[url]
        members = page.get('collectionContents', [])
        if url == BASE + 'novel/bachman-books.html':
            members = [{'url': BASE + 'novel/' + name + '.html', 'title': pages[BASE + 'novel/' + name + '.html']['title']} for name in ['rage','long-walk','roadwork','running-man']]
        for member in members:
            if member['url'] not in canonical:
                unresolved_contents.append({'collectionId': target['id'], **member, 'reason': 'Named content link observed; independent work identity will be reviewed in the short-work batch.'})
                continue
            child = canonical[member['url']]
            assertion = fact(target['id'], 'collection-member', child['label'], url, 'In This Collection' if '/collection/' in url else 'Synopsis — omnibus contents', 'Collection membership only. Website table order is not asserted to be the printed reading order.', child['id'])
            add('collection_member', {'collection_id': target['id'], 'member_id': child['id'], 'assertion_id': assertion})
    batch['openQuestions'].append({'reason': 'Remaining collection content identities', 'records': unresolved_contents})
    batch['openQuestions'].append({'reason': 'Named essays/introduction within The Bachman Books still need separate identity review', 'sourceUrl': BASE + 'novel/bachman-books.html', 'titles': ['Why I Was Bachman', 'The Importance of Being Bachman']})
    date_questions = []
    for row in rows:
        page = pages[row['url']]
        observed = page.get('headerFields', {}).get('Released') or page.get('headerFields', {}).get('Year', '')
        left = re.findall(r'\b(?:19|20)\d{2}\b', row['dateText'])
        right = re.findall(r'\b(?:19|20)\d{2}\b', observed)
        if left and right and left[-1] != right[-1]:
            date_questions.append({'intakeId': row['id'], 'title': row['title'], 'indexDate': row['dateText'], 'workPageDate': observed, 'url': row['url'], 'status': 'needs-context-review'})
    batch['openQuestions'].append({'reason': 'Index and page years differ; distinguish first publication, edition and manuscript/broadcast context before deciding', 'records': date_questions})
    batch['summary'] = {'observationsReviewed': len(rows), 'mapped': len(batch['resolutions']), 'needsResearch': len(unresolved), 'canonicalWorksIncludingPilot': len(canonical), 'relations': dict(collections.Counter(row['relation'] for row in batch['resolutions'])), 'forms': dict(collections.Counter(target['form'] for target in canonical.values())), 'collectionLinks': len(tables.get('collection_member', [])), 'remainingCollectionContentLinks': len(unresolved_contents), 'dateContextQuestions': len(date_questions), 'newlyVerifiedFirstPublicationDates': 0}
    (ROOT / 'reviewed/bibliography-01.json').write_text(json.dumps(batch, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(batch['summary'], indent=2))


if __name__ == '__main__':
    main()
