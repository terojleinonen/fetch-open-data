"""Extract factual index fields only. Every observation remains pending review."""
import argparse
import collections
import datetime
import hashlib
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
INDEX_URL = 'https://stephenking.com/works/all/index.html'


class IndexParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows = []
        self.row = None
        self.field = None

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        classes = attrs.get('class', '').split()
        if tag == 'a' and 'work' in classes and 'row' in classes:
            self.row = {'url': urljoin(INDEX_URL, attrs['href']), 'date': attrs.get('data-date')}
        if self.row is not None and tag == 'div':
            for name in ('title', 'type', 'date'):
                if 'works-' + name in classes:
                    self.field = name + 'Text' if name == 'date' else name
                    self.row[self.field] = ''

    def handle_data(self, value):
        if self.row is not None and self.field:
            self.row[self.field] += value

    def handle_endtag(self, tag):
        if tag == 'div':
            self.field = None
        if tag == 'a' and self.row is not None:
            if all(self.row.get(name) for name in ('title', 'type', 'dateText')):
                self.rows.append({key: value.strip() if isinstance(value, str) else value for key, value in self.row.items()})
            self.row = None


def triage(row):
    if row['type'] in ('Movie', 'Television'):
        return 'screen-candidate'
    if row['type'] in ('Audiobook', 'Limited Edition') or any(word in row['title'].lower() for word in ('illustrated edition', 'gift edition', 'limited edition')):
        return 'edition-or-audio-review'
    if row['type'] in ('Anthology', 'Other Project'):
        return 'container-or-other-review'
    return 'literary-candidate'


def main():
    args = argparse.ArgumentParser()
    args.add_argument('--from-html', required=True)
    args.add_argument('--observed-on', required=True, type=datetime.date.fromisoformat)
    values = args.parse_args()
    html = Path(values.from_html).read_bytes()
    parser = IndexParser()
    parser.feed(html.decode('utf-8'))
    if len(parser.rows) < 500:
        raise ValueError('Incomplete official index; existing intake is not overwritten')
    seen = collections.Counter()
    records = []
    for row in parser.rows:
        key = json.dumps(row, sort_keys=True, ensure_ascii=False)
        occurrence = seen[key]
        seen[key] += 1
        records.append({'id': 'intake:' + hashlib.sha256((key + '|' + str(occurrence)).encode()).hexdigest()[:24], **row, 'triage': triage(row), 'decision': 'pending'})
    document = {'schemaVersion': 1, 'source': {'id': 'source:official-all-works', 'url': INDEX_URL, 'title': 'Stephen King | Comprehensive List of Works', 'retrievedOn': str(values.observed_on), 'sourceKind': 'official-reference', 'htmlSha256': hashlib.sha256(html).hexdigest()}, 'policy': 'Observed index fields only. Dates, author contribution and work identity are unverified. Triage does not map, exclude, merge or publish any row. The official index is a starting inventory, not a claim of complete bibliography coverage.', 'records': records}
    target = ROOT / 'intake/official-index.json'
    target.parent.mkdir(exist_ok=True)
    target.write_text(json.dumps(document, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'observations': len(records), 'types': dict(collections.Counter(row['type'] for row in records)), 'triage': dict(collections.Counter(row['triage'] for row in records)), 'allPending': all(row['decision'] == 'pending' for row in records)}, indent=2))


if __name__ == '__main__':
    main()
