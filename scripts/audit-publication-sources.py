"""Check the live availability of cited editorial URLs, not their factual accuracy."""
import concurrent.futures
import datetime
import json
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
records = json.loads((ROOT / 'data/book-editorial.json').read_text())['records']
urls = sorted({source['url'] for record in records.values()
               for section in ('publication', 'synopsis')
               for source in record[section]['sources']})

def check(url):
    try:
        request = urllib.request.Request(url, method='HEAD', headers={'User-Agent': 'Constant Reader bibliography link review'})
        try:
            response = urllib.request.urlopen(request, timeout=15)
        except urllib.error.HTTPError as error:
            if error.code not in (405, 501):
                raise
            response = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Constant Reader bibliography link review'}), timeout=15)
        with response:
            return {'url': url, 'status': response.status, 'resolvedUrl': response.url, 'result': 'reachable'}
    except urllib.error.HTTPError as error:
        return {'url': url, 'status': error.code, 'result': 'restricted' if error.code in (401, 403, 429) else 'http-error'}
    except Exception as error:
        return {'url': url, 'result': 'unconfirmed', 'error': str(error)}

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    results = list(pool.map(check, urls))
report = {'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
          'scope': 'Live HTTP availability of unique publication and synopsis source URLs. Reachability does not verify facts or grant copying rights.',
          'total': len(results), 'reachable': sum(item['result'] == 'reachable' for item in results),
          'results': results}
(ROOT / 'artifacts/publication-source-links.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({key: report[key] for key in ('total', 'reachable')}))
for result in results:
    if result['result'] != 'reachable':
        print(json.dumps(result))
