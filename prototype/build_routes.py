import csv
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
rows = json.loads((root / 'magento/view/frontend/web/catalog.json').read_text())
links = {}
with (root / 'prototype/routes.csv').open(encoding='utf-8-sig', newline='') as stream:
    for row in csv.DictReader(stream):
        reference, path = row['reference'], row['request_path']
        if reference.startswith('#'):
            continue
        if reference in links or not re.fullmatch(r'[a-z0-9-]+(?:/[a-z0-9-]+)*', path):
            raise ValueError(f'Duplicate reference or invalid local path: {reference}, {path}')
        links[reference] = '/' + path
ids = {row[3] for row in rows}
assert len(rows) == len(ids) == len(set(links.values())) == 1604
assert links.keys() == ids, links.keys() ^ ids
(root / 'public/prototype-links.json').write_text(json.dumps(links, indent=2) + '\n')
print('Validated 1,604 exact filename matches and 1,604 distinct local page paths.')
