// Run once per store view in a serialized deployment job on a local filesystem.
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { adapt } = require('../magento/view/frontend/web/js/catalog-adapter.js');
function publish(tuples, links, count, dir) {
  if (!Number.isSafeInteger(count) || count < 1 || tuples.length !== count)
    throw Error('Count differs from approved manifest');
  adapt(tuples, links);
  const payload = JSON.stringify({ version: 1, count, tuples, links });
  fs.mkdirSync(dir, { recursive: true });
  const current = path.join(dir, 'current.json'),
    previous = path.join(dir, 'previous.json');
  function write(target, body) {
    const tmp = target + '.' + randomUUID();
    try {
      fs.writeFileSync(tmp, body, { flag: 'wx', mode: 0o644 });
      fs.renameSync(tmp, target);
    } finally {
      fs.rmSync(tmp, { force: true });
    }
  }
  if (fs.existsSync(current)) {
    const raw = fs.readFileSync(current, 'utf8');
    if (raw === payload) return;
    let valid = false;
    try {
      const prior = JSON.parse(raw);
      adapt(prior.tuples, prior.links);
      valid = prior.version === 1 && prior.count === prior.tuples.length;
    } catch {
      console.warn('Invalid current snapshot. Preserving previous.');
    }
    if (valid) write(previous, raw);
  }
  write(current, payload);
}
module.exports = publish;
if (require.main === module) {
  const [catalog, paths, approved, dir] = process.argv.slice(2);
  if (!dir) throw Error('Expected catalog, URL map, approved count, target folder');
  const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
  publish(read(catalog), read(paths), Number(approved), dir);
}
