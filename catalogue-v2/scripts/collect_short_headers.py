"""Read short-work identity/header fields and explicit container links only."""
import argparse
import concurrent.futures
import datetime
import hashlib
import json
import urllib.request
from pathlib import Path
from collect_work_headers import Headers

ROOT = Path(__file__).resolve().parents[1]
TYPES = {'Short Story', 'Poem', 'Essay', 'Uncollected', 'Screenplay'}


class ShortHeaders(Headers):
    def __init__(self):
        super().__init__()
        self.available_depth = 0
        self.available = []
        self.available_link = None

    def handle_starttag(self, tag, attributes):
        super().handle_starttag(tag, attributes)
        attrs = dict(attributes)
        if tag == 'div':
            if self.available_depth:
                self.available_depth += 1
            elif attrs.get('id') == 'appears_in':
                self.available_depth = 1
        if self.available_depth and tag == 'a' and attrs.get('href', '').startswith('/works/'):
            self.available_link = {'url': 'https://stephenking.com' + attrs['href'], 'title': ''}

    def handle_data(self, data):
        super().handle_data(data)
        if self.available_link:
            self.available_link['title'] += data

    def handle_endtag(self, tag):
        super().handle_endtag(tag)
        if tag == 'div' and self.available_depth:
            self.available_depth -= 1
        if tag == 'a' and self.available_link:
            self.available_link['title'] = ' '.join(self.available_link['title'].split())
            self.available.append(self.available_link)
            self.available_link = None


def fetch(url, date):
    try:
        request = urllib.request.Request(url, headers={'User-Agent': 'Constant Reader bibliography source check'})
        with urllib.request.urlopen(request, timeout=30) as response:
            html, resolved = response.read(), response.url
        try:
            text, encoding = html.decode('utf-8'), 'utf-8'
        except UnicodeDecodeError:
            text, encoding = html.decode('cp1252'), 'windows-1252'
        parser = ShortHeaders()
        parser.feed(text)
        if not parser.title:
            raise ValueError('No work title')
        return {'url': url, 'resolvedUrl': resolved, 'title': parser.title, 'headerFields': parser.fields, 'availableIn': parser.available, 'htmlSha256': hashlib.sha256(html).hexdigest(), 'encoding': encoding, 'retrievedOn': date, 'result': 'observed'}
    except Exception as error:
        return {'url': url, 'result': 'unconfirmed', 'error': str(error)}


if __name__ == '__main__':
    arguments = argparse.ArgumentParser()
    arguments.add_argument('--observed-on', required=True, type=datetime.date.fromisoformat)
    date = str(arguments.parse_args().observed_on)
    intake = json.loads((ROOT / 'intake/official-index.json').read_text())
    rows = [row for row in intake['records'] if row['type'] in TYPES]
    urls = sorted({row['url'] for row in rows})
    path = ROOT / 'intake/short-work-headers.json'
    cache = {row['url']: row for row in json.loads(path.read_text())['records'] if row.get('retrievedOn') == date and row['result'] == 'observed'} if path.exists() else {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        records = list(pool.map(lambda url: cache.get(url) or fetch(url, date), urls))
    path.write_text(json.dumps({'retrievedOn': date, 'scope': 'Factual title/header observations and explicit Available In links only; no copied synopsis, character text or automatic publication-date verification.', 'records': records}, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'intakeRows': len(rows), 'uniqueUrls': len(urls), 'observed': sum(row['result'] == 'observed' for row in records), 'unconfirmed': [row for row in records if row['result'] != 'observed']}, indent=2))
