"""Reviewed short-work identities, explicit aliases and source-scoped book contents."""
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
    prior = [json.loads((ROOT / 'reviewed' / name).read_text()) for name in ['pilot.json', 'bibliography-01.json']]
    intake = json.loads((ROOT / 'intake/official-index.json').read_text())['records']
    snapshot = json.loads((ROOT / 'intake/short-work-headers.json').read_text())
    pages = {row['url']: row for row in snapshot['records'] if row['result'] == 'observed'}
    if any(row['retrievedOn'] != DATE for row in pages.values()):
        raise ValueError('New source observations require a new dated review batch')
    core_pages = json.loads((ROOT / 'intake/work-page-headers.json').read_text())['records']
    header_lookup = {row['url']: row for row in core_pages if row['result'] == 'observed'} | pages
    entities = {row['id']: row for batch in prior for row in batch['tables'].get('entity', [])}
    works = {row['id']: row for batch in prior for row in batch['tables'].get('work', [])}
    by_url = {row['value']: row['work_id'] for batch in prior for row in batch['tables'].get('work_identifier', [])}
    sources = {row['url']: row for batch in prior for row in batch['tables'].get('source_document', [])}
    contributors = {row['name']: row['id'] for batch in prior for row in batch['tables'].get('contributor', [])}
    members = {(row['collection_id'], row['member_id']): row for batch in prior for row in batch['tables'].get('collection_member', [])}
    prior_members = set(members)
    batch = {'schemaVersion': 1, 'reviewedOn': DATE, 'scope': 'Named short-text identities and explicit content links. No publication dates, physical descriptions or new screen productions are inferred. Four Creepshow segment records require a separate written-medium decision.', 'tables': {}, 'resolutions': [], 'openQuestions': []}
    tables, seen = batch['tables'], collections.defaultdict(set)

    def add(table, row):
        key = json.dumps(row, sort_keys=True, ensure_ascii=False)
        if key not in seen[table]:
            tables.setdefault(table, []).append(row)
            seen[table].add(key)
        return row

    def source(url, title=None, kind='official-reference'):
        if url not in sources:
            sources[url] = {'id': 'source:short:' + digest(url), 'url': url, 'title': title or 'Stephen King | ' + header_lookup[url]['title'], 'source_kind': kind, 'retrieved_on': DATE}
            add('source_document', sources[url])
        return sources[url]['id']

    def evidence(assertion, url, locator, note):
        add('evidence', {'assertion_id': assertion, 'source_id': source(url), 'locator': locator, 'stance': 'supports', 'checked_on': DATE, 'scope_note': note})

    def fact(subject, predicate, text, url, locator, note, obj=None):
        identity = 'assertion:short:' + digest('|'.join([subject, predicate, text, url]))
        add('assertion', {'id': identity, 'subject_id': subject, 'predicate': predicate, 'value_text': text, 'context_work_id': subject, **({'object_id': obj} if obj else {}), 'verification': 'reference-reviewed', 'spoiler': False})
        evidence(identity, url, locator, note)
        return identity

    def task(reason, detail, url, entity=None, observation=None):
        add('research_task', {'id': 'research:short:' + digest('|'.join([reason, url, entity or '', observation or ''])), **({'entity_id': entity} if entity else {}), **({'observation_id': observation} if observation else {}), 'reason': reason, 'detail': detail, 'source_id': source(url)})

    def credit(work_id, name, role, url, locator='Official work record / author credit'):
        if name not in contributors:
            contributors[name] = 'contributor:' + slug(name)
            add('contributor', {'id': contributors[name], 'name': name})
        assertion = fact(work_id, 'authorship', name + ' — ' + role, url, locator, 'Credit for this named written text only; not its adaptations, containing book or other texts.')
        add('work_contributor', {'work_id': work_id, 'contributor_id': contributors[name], 'role': role, 'credit_name': name, 'assertion_id': assertion})

    held = {
        'short/fathers-day.html', 'short/lonesome-death-of-jordy-verrill.html',
        'short/something-to-tide-you-over.html', 'short/they-re-creeping-up-on-you.html',
    }
    aliases = {'short/n.html': 'novella/n.html', 'uncollected/glass-floor.html': 'short/glass-floor.html'}
    forms = {'Short Story': 'short-story', 'Poem': 'poem', 'Essay': 'essay', 'Screenplay': 'screenplay', 'Uncollected': 'unclassified'}
    rows = [row for row in intake if row['type'] in forms]
    identity_claims = {}
    all_new = []
    thin = 'https://pshares.org/issue-article/thin-scenery/'
    source(thin, 'Thin Scenery — Ploughshares, Summer 2017', 'publisher')
    face = 'https://stephenking.com/promo/face_in_the_crowd/index.html'
    source(face, 'A Face in the Crowd — official release announcement')
    creepshow = BASE + 'movie/creepshow.html'
    source(creepshow, 'Stephen King | Creepshow — original screenplay and five segments')

    # Identity matching is URL-based except the two explicit reviewed aliases above.
    for row in rows:
        path = row['url'].removeprefix(BASE)
        page = pages.get(row['url'])
        if not page or page['title'] != row['title']:
            raise ValueError('Missing/mismatched title: ' + row['url'])
        if path in held or path in aliases:
            continue
        if row['url'] in by_url:
            raise ValueError('Unexpected previously mapped short text')
        form = 'play' if path == 'short/thin-scenery.html' else 'teleplay' if path == 'screenplay/sorry-right-number.html' else forms[row['type']]
        base = Path(urlparse(row['url']).path).stem
        work_id = 'work:' + form + ':' + base
        release = page['headerFields'].get('Released', '')
        dated = re.findall(r'\b(?:19|20)\d{2}\b', release)
        state = 'published' if dated and int(dated[-1]) <= 2026 else 'unverified'
        if path in {'short/glass-floor.html','short/in-the-tall-grass.html','short/dinahs-hat.html','short/thin-scenery.html','short/a-face-in-the-crowd.html'}:
            state = 'published'  # Explicit prose/publisher announcements read in this review; never the misleading Unreleased label.
        entities[work_id] = add('entity', {'id': work_id, 'kind': 'work', 'label': page['title'], 'slug': slug(base) + '-' + form})
        works[work_id] = add('work', {'id': work_id, 'form': form, 'publication_state': state})
        by_url[row['url']] = work_id
        add('work_identifier', {'namespace': 'stephenking-work-url', 'value': row['url'], 'work_id': work_id})
        identity_claims[work_id] = fact(work_id, 'work-identity', page['title'], row['url'], 'Work heading; official named written-work record', 'Named text identity only. Form initially follows the official classification, except the explicitly reviewed play and teleplay. A containing volume, later edition and publication year are separate decisions.')
        coauthor = page['headerFields'].get('Written With')
        if coauthor and coauthor not in {'Joe Hill', "Stewart O'Nan"}:
            raise ValueError('Unreviewed author credit: ' + coauthor)
        credit(work_id, 'Stephen King', 'coauthor' if coauthor else 'author', row['url'])
        if coauthor:
            credit(work_id, coauthor, 'coauthor', row['url'], 'Written With')
        if path == 'short/thin-scenery.html':
            evidence(identity_claims[work_id], thin, 'Title, byline and publicly visible opening stage directions', 'The classification as a play is editorial, based on the dramatic format of the publisher’s excerpt. No full text or additional character features are inferred.')
        if path == 'short/a-face-in-the-crowd.html':
            evidence(identity_claims[work_id], face, 'Release announcement — now available as an original e-book', 'Written work and release existence only. The audiobook is another format; it is not a second written work.')
        publication_overrides = {
            'short/glass-floor.html': (row['url'], 'Synopsis — professional sale and subsequent reprints'),
            'short/in-the-tall-grass.html': (row['url'], 'Publication note — Esquire print serialization'),
            'short/dinahs-hat.html': (row['url'], 'Publication note — The Atlantic'),
            'short/thin-scenery.html': (thin, 'Publisher title, byline and issue identification'),
            'short/a-face-in-the-crowd.html': (face, 'Official announcement — now available'),
        }
        if path in publication_overrides:
            publication_url, locator = publication_overrides[path]
            fact(work_id, 'publication', 'Published written text; first-publication date remains a separate review', publication_url, locator, 'Release existence only. The misleading Unreleased header is not treated as proof of nonpublication, and no first-publication date is assigned here.')
        all_new.append(work_id)

    for row in rows:
        path = row['url'].removeprefix(BASE)
        if path in held:
            reason = 'Official short-work row overlaps a named Creepshow screen segment. Establish its written/comic/script form and relationship to the complete screenplay before adding an independent prose work.'
            batch['openQuestions'].append({'intakeId': row['id'], 'url': row['url'], 'supportingSourceUrls': [row['url'], creepshow], 'decision': 'needs-research', 'reason': reason})
            task('written-medium', reason, row['url'], observation=row['id'])
            continue
        if path in aliases:
            work_id = by_url[BASE + aliases[path]]
            by_url[row['url']] = work_id
            add('work_identifier', {'namespace': 'stephenking-work-url', 'value': row['url'], 'work_id': work_id})
            note = 'Explicit alias review: N/N. share the Just After Sunset work; The Glass Floor uncollected rows describe a later appearance of the same named story. Classification, punctuation and reprint rows do not create another work.'
            assertion = fact(work_id, 'work-identity', entities[work_id]['label'], row['url'], 'Work heading; matching named story and publication context', note)
            if entities[work_id]['label'] != row['title']:
                add('name_variant', {'entity_id': work_id, 'name': row['title'], 'context_work_id': work_id, 'note': 'Explicitly reviewed punctuation variant of N.'})
            if path == 'uncollected/glass-floor.html':
                task('publication-context', 'The date field contains September 2121, 1990. Preserve it as a source observation; distinguish the 1967 first appearance from the later Weird Tales reprint before recording dates.', row['url'], work_id)
        else:
            work_id = by_url[row['url']]
            assertion = identity_claims[work_id]
            note = 'Named written text identified from its own official source page. First-publication dates and adaptation identities remain separate.'
        batch['resolutions'].append({'observation_id': row['id'], 'relation': 'work-identity', 'work_id': work_id, 'assertion_id': assertion, 'reviewed_on': DATE, 'note': note})

    # Two specifically named introductory essays observed in the previous batch.
    bachman = by_url[BASE + 'novel/bachman-books.html']
    introductions = []
    roadwork_publisher = 'https://www.simonandschuster.com/books/Roadwork/Stephen-King/9781501141331'
    source(roadwork_publisher, 'Roadwork — Simon & Schuster, introduction credit', 'publisher')
    for title in ['Why I Was Bachman', 'The Importance of Being Bachman']:
        work_id = 'work:essay:' + slug(title)
        entities[work_id] = add('entity', {'id': work_id, 'kind': 'work', 'label': title, 'slug': slug(title) + '-essay'})
        works[work_id] = add('work', {'id': work_id, 'form': 'essay', 'publication_state': 'published'})
        url = BASE + 'novel/bachman-books.html'
        fact(work_id, 'work-identity', title, url, 'Synopsis — named essay / image caption — new introduction', 'Named introductory text in at least one described printing. These two introductions are not asserted to occur in the same edition.')
        credit(work_id, 'Stephen King', 'author', roadwork_publisher if title.startswith('The Importance') else url, 'Introduction author credit / official omnibus entry')
        introductions.append((work_id, title, url))
        all_new.append(work_id)

    def member(parent, child, url, locator, note):
        pair = (parent, child)
        if pair in members:
            evidence(members[pair]['assertion_id'], url, locator, note)
            return
        assertion = fact(parent, 'collection-member', entities[child]['label'], url, locator, note, child)
        members[pair] = add('collection_member', {'collection_id': parent, 'member_id': child, 'assertion_id': assertion, 'scope_note': note})

    unresolved_contents = []
    for page in core_pages:
        if '/collection/' not in page['url']:
            continue
        parent = by_url[page['url']]
        for child in page.get('collectionContents', []):
            if child['url'] in by_url:
                member(parent, by_url[child['url']], page['url'], 'In This Collection — ' + child['title'], 'Explicit source-listed content. Edition/text-version scope and printed reading order are unverified; the alphabetical web table is not reading order.')
            else:
                unresolved_contents.append({'collectionId': parent, **child})
    for work_id, title, url in introductions:
        member(bachman, work_id, url, 'Synopsis / named introduction image caption', 'Present in at least one source-described printing. The source lists an essay in the synopsis and names a new introduction in a printing caption. Co-occurrence, replacement and exact editions remain unverified.')

    external_containers = []
    for url, page in pages.items():
        if url not in by_url:
            continue
        child = by_url[url]
        for parent in page['availableIn']:
            if parent['url'] in by_url:
                parent_id = by_url[parent['url']]
                member(parent_id, child, url, 'Available In — ' + parent['title'], 'Explicit named container link only. This can be a nonfiction book or a particular illustrated edition, not just a story collection. It does not establish all-edition membership or first publication.')
            else:
                external_containers.append({'workId': child, 'sourceUrl': url, **parent})

    # A known, published container supports release existence, not a first date.
    for work in tables.get('work', []):
        if work['publication_state'] == 'unverified' and any(pair[1] == work['id'] for pair in members):
            work['publication_state'] = 'published'
    for work in tables.get('work', []):
        if work['publication_state'] == 'unverified':
            url = next(url for url, identity in by_url.items() if identity == work['id'])
            task('publication-state', 'The work exists as a named record, but release existence and written publication context need a source beyond the ambiguous Unreleased label. It is not marked unpublished.', url, work['id'])
    # Carry forward the NEW catalogue's first-batch questions into its database.
    # This is not an import of the legacy catalogue or its 625-task queue.
    for group in prior[1]['openQuestions']:
        if group['reason'].startswith('Index and page years'):
            for question in group['records']:
                detail = 'First-batch context review: index says ' + question['indexDate'] + '; work page says ' + question['workPageDate'] + '. Distinguish first publication, edition, manuscript and broadcast context; no date is selected automatically.'
                task('publication-context', detail, question['url'], by_url.get(question['url']), question['intakeId'])
    batch['containerObservations'] = external_containers
    batch['remainingCollectionContents'] = unresolved_contents
    batch['summary'] = {'sourcePagesObserved': len(pages), 'intakeRowsReviewed': len(rows), 'mappedRows': len(batch['resolutions']), 'needsResearchRows': len(held), 'newWrittenWorkIdentities': len(all_new), 'writtenWorkIdentitiesTotal': len(works), 'newContentLinks': len(members) - len(prior_members), 'contentLinksTotal': len(members), 'remainingOriginalCollectionLinks': len(unresolved_contents), 'externalContainerObservations': len(external_containers), 'researchTasks': len(tables.get('research_task', [])), 'newForms': dict(collections.Counter(row['form'] for row in tables['work'])), 'newPublicationStates': dict(collections.Counter(row['publication_state'] for row in tables['work'])), 'newlyVerifiedFirstPublicationDates': 0}
    (ROOT / 'reviewed/bibliography-02-shorts.json').write_text(json.dumps(batch, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(batch['summary'], indent=2))


if __name__ == '__main__':
    main()
