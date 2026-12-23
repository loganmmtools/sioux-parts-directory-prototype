(function (create) {
  if (typeof define === 'function' && define.amd) define([], create);
  else if (typeof module === 'object' && module.exports) module.exports = create();
  else globalThis.SiouxCatalog = create();
})(function () {
  // Validate the entire release before rendering. Never mix two editions.
  function adapt(tuples, links = {}) {
    if (
      !Array.isArray(tuples) ||
      !tuples.length ||
      !links ||
      Object.keys(links).length !== tuples.length
    )
      throw Error('Incomplete catalog or URL map');
    const ids = new Set(),
      labels = new Set(),
      paths = new Set();
    return tuples.map((tuple, index) => {
      if (
        !Array.isArray(tuple) ||
        tuple.length !== 5 ||
        !tuple.every((v) => typeof v === 'string' && v.trim() && v === v.trim())
      )
        throw Error('Invalid row ' + (index + 1));
      const [label, type, sub, id, prefix] = tuple;
      const path = links[id];
      if (
        ids.has(id) ||
        labels.has(label) ||
        !Object.hasOwn(links, id) ||
        typeof path !== 'string' ||
        !/^\/[a-z0-9_./~-]+$/i.test(path) ||
        path.includes('//') ||
        /(^|\/)\.{1,2}(\/|$)/.test(path) ||
        path === '/' ||
        paths.has(path.replace(/\/$/, ''))
      )
        throw Error('Duplicate identity or invalid storefront path at ' + id);
      ids.add(id);
      labels.add(label);
      paths.add(path.replace(/\/$/, ''));
      const [model, serial = '', ...extra] = label.split(' — ');
      if (!model.trim() || extra.length || (serial && !/^Serial .+/.test(serial)))
        throw Error('Invalid model label at ' + id);
      return { label, model, serial, type, sub, prefix, id, url: path };
    });
  }
  function counts(rows, key) {
    const groups = new Map();
    for (const row of rows) groups.set(row[key], (groups.get(row[key]) || 0) + 1);
    return [...groups].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en', { numeric: true }),
    );
  }
  async function read(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw Error('Catalog HTTP ' + response.status);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function load(config, fallbackUrl) {
    if (!config.releaseBase)
      return adapt(config.tuples ?? (await read(config.catalogUrl || fallbackUrl)), config.links);
    // The previous release belongs to this store only. Never use prototype links as fallback.
    for (const name of ['current', 'previous']) {
      try {
        const release = await read(config.releaseBase + name + '.json');
        if (release.version !== 1 || release.count !== release.tuples.length)
          throw Error('Invalid catalog version or count');
        return adapt(release.tuples, release.links);
      } catch (error) {
        console.warn('Sioux directory rejected ' + name, error);
        if (name === 'previous') throw error;
      }
    }
  }
  return { adapt, counts, load };
});
