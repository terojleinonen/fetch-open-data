"""Collect factual work-page headers for bibliography review, never story prose."""
import concurrent.futures
import argparse
import datetime
import hashlib
import json
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TYPES = {'Novel', 'Bachman Novel', 'Novella', 'Story Collection', 'Nonfiction', 'Unpublished'}
OBSERVED_ON = None


class Headers(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ''
        self.fields = {}
        self.capture = None
        self.label = None
        self.buffer = ''
        self.collection_depth = 0
        self.contents = []
        self.member = None

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        classes = attrs.get('class', '').split()
        if tag == 'div':
            if self.collection_depth:
                self.collection_depth += 1
            elif attrs.get('id') == 'characters':
                self.collection_depth = 1
        if self.collection_depth and tag == 'a' and attrs.get('href', '').startswith('/works/'):
            self.member = {'url': 'https://stephenking.com' + attrs['href'], 'title': ''}
        if tag == 'h1':
            self.capture = 'title'
            self.buffer = ''
        if tag == 'p' and ('synposis-header' in classes or 'synopsis-header' in classes):
            self.capture = 'label'
            self.buffer = ''
        elif tag == 'p' and 'synopsis-content' in classes:
            self.capture = 'value'
            self.buffer = ''

    def handle_data(self, data):
        if self.capture:
            self.buffer += data
        if self.member:
            self.member['title'] += data

    def handle_endtag(self, tag):
        if tag == 'div' and self.collection_depth:
            self.collection_depth -= 1
        if tag == 'a' and self.member:
            self.member['title'] = ' '.join(self.member['title'].split())
            self.contents.append(self.member)
            self.member = None
        if tag not in ('h1', 'p') or not self.capture:
            return
        value = ' '.join(self.buffer.split())
        if self.capture == 'title':
            self.title = value
        elif self.capture == 'label':
            self.label = value
        elif self.label:
            self.fields[self.label] = value
        self.capture = None


def fetch(row):
    try:
        request = urllib.request.Request(row['url'], headers={'User-Agent': 'Constant Reader bibliography source check'})
        with urllib.request.urlopen(request, timeout=30) as response:
            html = response.read()
            resolved = response.url
        parser = Headers()
        try:
            text = html.decode('utf-8')
            encoding = 'utf-8'
        except UnicodeDecodeError:
            text = html.decode('cp1252')
            encoding = 'windows-1252'
        parser.feed(text)
        if not parser.title:
            raise ValueError('No work title in source')
        return {'intakeId': row['id'], 'url': row['url'], 'resolvedUrl': resolved, 'title': parser.title, 'headerFields': parser.fields, **({'collectionContents': parser.contents} if row['type'] == 'Story Collection' else {}), 'encoding': encoding, 'htmlSha256': hashlib.sha256(html).hexdigest(), 'retrievedOn': OBSERVED_ON, 'result': 'observed'}
    except Exception as error:
        return {'intakeId': row['id'], 'url': row['url'], 'result': 'unconfirmed', 'error': str(error)}


if __name__ == '__main__':
    args = argparse.ArgumentParser()
    args.add_argument('--observed-on', required=True, type=datetime.date.fromisoformat)
    OBSERVED_ON = str(args.parse_args().observed_on)
    intake = json.loads((ROOT / 'intake/official-index.json').read_text())
    rows = [row for row in intake['records'] if row['type'] in TYPES]
    cache_path = ROOT / 'intake/work-page-headers.json'
    cache = {row['intakeId']: row for row in json.loads(cache_path.read_text())['records'] if row['result'] == 'observed' and row.get('retrievedOn') == OBSERVED_ON and ('/collection/' not in row['url'] or 'collectionContents' in row)} if cache_path.exists() else {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        records = list(pool.map(lambda row: cache.get(row['id']) or fetch(row), rows))
    report = {'retrievedOn': OBSERVED_ON, 'scope': 'Work identity/header observations only. Index and work-page dates may refer to different versions or be erroneous; first publication is not inferred.', 'records': records}
    (ROOT / 'intake/work-page-headers.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'requested': len(rows), 'observed': sum(row['result'] == 'observed' for row in records), 'unconfirmed': [row for row in records if row['result'] != 'observed']}, indent=2))
