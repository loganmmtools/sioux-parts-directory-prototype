// No install required. Use Node 20+ from the repository root.
const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  os = require('node:os'),
  path = require('node:path'),
  vm = require('node:vm');
const web = '../magento/view/frontend/web/';
const adapter = require(web + 'js/catalog-adapter.js'),
  publish = require('./publish.cjs');
const tuples = require(web + 'catalog.json'),
  links = require('../public/prototype-links.json');
const source = fs.readFileSync(require.resolve(web + 'js/directory.js'), 'utf8');
async function check(dir) {
  const count = tuples.length;
  const records = adapter.adapt(tuples, links);
  publish(tuples, links, count, dir);
  const read = () => fs.readFileSync(path.join(dir, 'current.json'), 'utf8');
  const first = read();
  for (const [rows, paths] of [
    [tuples.slice(1), links],
    [[null, ...tuples.slice(1)], links],
    [[tuples[1], ...tuples.slice(1)], links],
    ...['', '//example.org', '/../other', 'https://external.invalid', links[tuples[1][3]]].map(
      (x) => [tuples, { ...links, [tuples[0][3]]: x }],
    ),
  ]) {
    assert.throws(() => publish(rows, paths, count, dir));
    assert.equal(read(), first);
  }
  publish(tuples, { ...links, [tuples[0][3]]: '/changed' }, count, dir);
  assert.equal(fs.readFileSync(path.join(dir, 'previous.json'), 'utf8'), first);
  global.fetch = async (file) => ({
    ok: true,
    json: () => JSON.parse(fs.readFileSync(file, 'utf8')),
  });
  const config = { releaseBase: dir + path.sep };
  assert.equal((await adapter.load(config))[0].url, '/changed');
  fs.writeFileSync(path.join(dir, 'current.json'), '{');
  const warn = console.warn;
  let warnings = 0;
  try {
    console.warn = () => warnings++;
    assert.deepEqual(await adapter.load(config), records);
    publish(tuples, links, count, dir);
    assert.equal(fs.readFileSync(path.join(dir, 'previous.json'), 'utf8'), first);
    assert.equal(warnings, 2);
  } finally {
    console.warn = warn;
  }
  // Expose the real private matcher in the isolated test instance only.
  let init, search;
  function define(deps, make) {
    assert.equal(deps[0], './catalog-adapter');
    init = make(adapter);
  }
  define.amd = true;
  const stub = {
    dataset: {},
    querySelector: () => stub,
    querySelectorAll: () => [],
    addEventListener() {},
    before() {},
    removeAttribute() {},
    setAttribute() {},
  };
  const sandbox = {
    history: {},
    define,
    URLSearchParams,
    location: { search: '' },
    document: { createElement: () => stub },
    window: { addEventListener() {}, matchMedia: () => ({ matches: false }) },
    expose: (fn) => (search = fn),
  };
  assert(source.includes('let beforeSearch'));
  vm.runInNewContext(
    source.replace('let beforeSearch', 'expose(searchGroups); let beforeSearch'),
    sandbox,
  );
  await init({ ...config, type: 'Drill', sub: 'Pistol Grip Drill' }, stub);
  assert.equal(stub.dataset.ready, 'true');
  const find = (q) => search(q).flatMap((pair) => pair[1]);
  for (const r of records) assert.equal(find(r.label)[0]?.url, r.url, r.label);
  for (const [q, n, firstLabel] of [
    ['1971HP B', 2, '1971HP — Serial B'],
    ['1412R-D', 2, '1412R — Serial D'],
    ['1412R A', 2],
    ['1464 B100', 2, '1464 — Serial B100 and up'],
    ['DR-1412', 1],
    ['S', 0],
    ['Sioux', 0],
  ]) {
    const hits = find(q);
    assert.equal(hits.length, n, q);
    if (firstLabel) assert.equal(hits[0].label, firstLabel);
  }
  console.log(
    'Verified ' +
      count +
      ' identities, search order, AMD startup, publication guard and previous release recovery.',
  );
}
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sioux-'));
check(dir).finally(() => fs.rmSync(dir, { recursive: true, force: true }));
