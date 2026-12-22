(function (create) {
  if (typeof define === 'function' && define.amd) define([], create);
  else if (typeof module === 'object' && module.exports) module.exports = create();
  else globalThis.SiouxCatalog = create();
})(function () {
  function adapt(tuples, links = {}) {
    const ids = new Set();
    return tuples.map(tuple => {
      if (!Array.isArray(tuple) || tuple.length !== 5 || !tuple.every(v => typeof v === 'string')) throw Error('Invalid catalog tuple');
      const [label, type, sub, id, prefix] = tuple;
      if (!id || ids.has(id)) throw Error('Missing or repeated diagram filename');
      ids.add(id);
      const split = label.indexOf(' — ');
      const model = split === -1 ? label : label.slice(0, split);
      const serial = split === -1 ? '' : label.slice(split + 3);
      let url = '';
      if (Object.hasOwn(links, id) && typeof links[id] === 'string' && links[id].trim()) {
        try {
          const candidate = new URL(links[id], document.baseURI);
          if (['https:', 'http:'].includes(candidate.protocol)) url = candidate.href;
        } catch { /* Do not navigate when Magento has not provided a valid page URL. */ }
      }
      return {label, model, serial, type, sub, prefix, id, url};
    });
  }
  function counts(rows, key) {
    const groups = new Map();
    for (const row of rows) groups.set(row[key], (groups.get(row[key]) || 0) + 1);
    return [...groups].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0], 'en', {numeric:true}));
  }
  async function load(config, fallbackUrl) {
    let tuples = config.tuples;
    if (tuples === undefined) {
      const response = await fetch(config.catalogUrl || fallbackUrl);
      if (!response.ok) throw Error('Catalog unavailable');
      tuples = await response.json();
    }
    return adapt(tuples, config.links);
  }
  return {adapt, counts, load};
});
