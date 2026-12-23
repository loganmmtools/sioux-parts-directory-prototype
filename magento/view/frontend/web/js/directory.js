(function (init) {
  if (typeof define === 'function' && define.amd) {
    // Magento injects a store-specific release location and the category context.
    define(['./catalog-adapter'], (adapter) => (config, root) => init(config, root, adapter));
  } else {
    globalThis.SiouxDirectory = init;
  }
})(async function (config, root, adapter, catalogUrl) {
  'use strict';
  if (root.dataset.ready) return;
  const $ = (s) => root.querySelector(s),
    input = $('input'),
    menu = $('.menu'),
    panel = $('.panel');
  const paths = {
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 .8-2 1-2 3m0 3h.01"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    shield: '<path d="M12 2c3 2 6 3 9 3v7c0 5-4 8-9 10-5-2-9-5-9-10V5c3 0 6-1 9-3zM8 12l3 3 5-6"/>',
    store: '<path d="M3 10l2-6h14l2 6M3 10q2 5 5 0 4 5 8 0 3 5 5 0M5 13v7h14v-7M9 20v-6h5v6"/>',
    handshake:
      '<path d="m2 8 4-4 4 1 3-1 3 1 5 4-3 5-4-4-3 2c-2 1-4-1-2-3l4-4m-11 4 5 7 5 4c1 1 3 0 2-2m-4-3 5 4c1 1 3-1 2-2l-4-4m4 4c2 1 3-1 2-2l-4-4"/>',
    filter: '<path d="M3 6h18M3 12h13M3 18h8"/>',
    book: '<path d="M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 5v15"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  };
  const icon = (k) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k]}</svg>`;
  root.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  let rows;
  try {
    rows = await adapter.load(config, catalogUrl);
  } catch {
    $('[data-total]').textContent = 'Catalog unavailable';
    $('.search-band').hidden = true;
    $('.faq [data-guide]').hidden = true;
    $('.menu').hidden = true;

    panel.textContent = 'The catalog could not be loaded. Reload to try again.';
    return;
  }
  const types = adapter.counts(rows, 'type'),
    categories = ['Tool Type', 'Tool Subtype', 'Model Prefix'],
    keys = ['type', 'sub', 'prefix'];
  const plural = (type) =>
    type.endsWith('Wrench') ? type + 'es' : type === 'Shear' ? 'Shears' : type + 's';
  $('[data-total]').textContent = rows.length.toLocaleString('en-US') + ' diagrams';
  const guide = `<h2>Finding your Sioux model number</h2><p class="intro">Look for the identification plate on the body or handle of your tool.</p><figure class="drawing" aria-label="Example Sioux identification plate. Model DR1412, serial D."><div class="plate"><strong>SIOUX</strong><div class="fields"><span>MODEL<b>DR1412</b></span><span>SERIAL<b>D</b></span></div></div><figcaption class="fig">For Illustration Only</figcaption></figure><p class="note"><i>${icon('info')}</i><span>Match the model and serial on your plate. Some models have no serial designation.</span></p>`;
  const helpButton = $('[data-action="help"]'),
    dialog = $('.model-help');
  dialog.querySelector('.guide-content').innerHTML = guide;
  let scrollBeforeHelp, guideOpener;
  function openGuide(event) {
    if (dialog.open) return;
    guideOpener = event.currentTarget;
    scrollBeforeHelp = [window.scrollX, window.scrollY];
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  helpButton.addEventListener('click', openGuide);
  $('.faq [data-guide]').addEventListener('click', openGuide);
  dialog.querySelector('.close-help').addEventListener('click', () => dialog.close());
  function onBackdrop(event) {
    const r = dialog.getBoundingClientRect();
    return (
      event.target === dialog &&
      (event.clientX < r.left ||
        event.clientX >= r.right ||
        event.clientY < r.top ||
        event.clientY >= r.bottom)
    );
  }
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', (event) => {
    pressedBackdrop = onBackdrop(event);
  });
  dialog.addEventListener('click', (event) => {
    if (pressedBackdrop && onBackdrop(event)) dialog.close();
    pressedBackdrop = false;
  });
  dialog.addEventListener('close', () => {
    guideOpener.focus({ preventScroll: true });
    window.scrollTo({ left: scrollBeforeHelp[0], top: scrollBeforeHelp[1], behavior: 'instant' });
  });
  const esc = (v) =>
    String(v).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  let open = null,
    more = false,
    allTypes = false; // Restore the initial Magento category on a direct visit. Clear can override it.
  function state() {
    const params = new URLSearchParams(location.search);
    if (config.type && !params.has('type') && !params.has('q')) {
      params.set('type', config.type);
      if (config.sub) params.set('sub', config.sub);
    }
    return params;
  }
  function saveView() {
    history.replaceState(
      { ...history.state, siouxView: { beforeSearch, open, more, allTypes, y: window.scrollY } },
      '',
    );
  }
  function restoreView() {
    const saved = history.state?.siouxView;
    beforeSearch = saved?.beforeSearch;
    open = saved?.open ?? null;
    more = saved?.more ?? false;
    allTypes = saved?.allTypes ?? false;
    render();
    if (saved) requestAnimationFrame(() => window.scrollTo(0, saved.y));
  }
  function go(params) {
    const u = new URL(location.href);
    for (const key of [...keys, 'q']) u.searchParams.delete(key);
    if (config.type && !params.has('type') && !params.has('q')) u.searchParams.set('type', '');
    params.forEach((v, k) => {
      if ([...keys, 'q'].includes(k)) u.searchParams.set(k, v);
    });
    if (u.href !== location.href) {
      saveView();
      history.pushState(null, '', u);
    }
    open = null;
    more = false;
    render();
  }

  // Search only the directory snapshot. Preserve full model suffixes and serial ranges.
  const normalize = (text) => text.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const models = new Set(rows.map((r) => normalize(r.model)));
  function searchGroups(query) {
    const term = query
      .trim()
      .replace(/^sioux(?:\s+|$)/i, '')
      .trim();
    const explicit = term.match(/^(.+?)\s+serial\s*[:#-]?\s*(.+)$/i);
    const key = normalize(explicit ? explicit[1] : term);
    if (key.length < 2) return [];
    // A separated suffix can also be part of a real model, e.g. 1971HP B.
    const suffix = !explicit && term.match(/^(.+?)[\s-]+([a-z]|[a-z]\d+|\d{4,})$/i);
    const base =
      !(models.has(key) && /-\w+$/.test(term)) && suffix && models.has(normalize(suffix[1]))
        ? normalize(suffix[1])
        : '';
    const serial = normalize(explicit ? explicit[2] : base ? suffix[2] : '');
    const preferred = [],
      same = [],
      partial = [],
      category = [];
    for (const r of rows) {
      const code = normalize(r.model);
      if (code === key || code === base) {
        const designation = normalize(r.serial.replace(/^Serial\s+/i, ''));
        if (
          serial &&
          code === (base || key) &&
          (designation === serial || designation === serial + 'ANDUP')
        )
          preferred.push(r);
        else same.push(r);
      } else if (!explicit && !base) {
        if (code.startsWith(key) || (key.length >= 4 && code.includes(key))) partial.push(r);
        else if (
          key.length >= 4 &&
          [r.type, plural(r.type), r.sub, plural(r.sub)].some((v) => normalize(v).includes(key))
        )
          category.push(r);
      }
    }
    const results = preferred.concat(same, partial, category);
    return results.length ? [['', results]] : [];
  }
  let beforeSearch;
  panel.removeAttribute('aria-live');
  const status = document.createElement('span');
  status.className = 'directory-status';
  status.setAttribute('role', 'status');
  panel.before(status);
  function result(r) {
    // Link validation happens before rendering, including the fallback edition.
    const serial = r.serial
      ? `<span class="serial">${esc(r.serial)}</span>`
      : '<span class="serial" hidden></span>';
    return `<a class="result" href="${esc(r.url)}">
      <span><strong>${esc(r.model)}</strong><small>${esc(r.sub)}</small></span>
      ${serial}<i>${icon('right')}</i>
    </a>`;
  }
  // Keep the first paint small. Only Show All expands the result list.
  function render() {
    const p = state(),
      q = (p.get('q') || '').trim().slice(0, 100);
    const t = q ? '' : types.find(([v]) => v === p.get('type'))?.[0] || '';
    const inType = rows.filter((r) => r.type === t);
    const pick = (opts, key) =>
      opts.length === 1 ? opts[0][0] : opts.find(([v]) => v === p.get(key))?.[0] || '';
    const subs = adapter.counts(inType, 'sub'),
      sub = pick(subs, 'sub');
    const prefixes = adapter.counts(
        inType.filter((r) => r.sub === sub),
        'prefix',
      ),
      pre = pick(prefixes, 'prefix');
    const options = [types, subs, prefixes],
      choices = [t, sub, pre];
    if (input.dataset.committed !== q) {
      input.value = q;
      input.dataset.committed = q;
    }
    const active =
      open ??
      (q && window.matchMedia('(max-width:640px)').matches
        ? -1
        : !t
          ? 0
          : !sub
            ? 1
            : !pre
              ? 2
              : -1);
    menu.innerHTML =
      categories
        .map((name, i) => {
          const disabled = i > 0 && !choices[i - 1],
            on = i === active && !disabled,
            list = options[i];
          const visible = i === 0 && !allTypes ? list.slice(0, 10) : list;
          const label = i === 0 ? plural(choices[i]) : choices[i];
          const value = choices[i] ? esc(label) : i === 2 ? 'Optional' : '';
          const items = visible
            .map(
              ([v, n]) =>
                `<button class="option" data-key="${i}" data-val="${esc(v)}">${esc(i === 0 ? plural(v) : v)}<small>${n}<span class="directory-status"> diagrams</span></small><i>${icon('right')}</i></button>`,
            )
            .join('');
          const resetPrefix =
            i === 2 && pre && list.length > 1
              ? '<button class="mini" data-action="prefix-reset">All prefixes</button>'
              : '';
          const toggle =
            i === 0 && list.length > 10
              ? `<button class="mini" data-action="types">${allTypes ? 'Show fewer' : 'Show all tool types'}</button>`
              : '';
          return `<section><button class="step" data-step="${i}" ${disabled ? 'disabled' : ''} aria-expanded="${on}"><span class="num" aria-hidden="true">${i + 1}</span><span>${name}</span>${value ? '<small>' + value + '</small>' : ''}<i>${icon(on ? 'up' : 'down')}</i></button>${on ? '<div class="opts">' + resetPrefix + items + toggle + '</div>' : ''}</section>`;
        })
        .join('') +
      (t || q
        ? '<button class="clear" data-action="clear">' +
          (q ? 'Clear search' : 'Clear selection') +
          '</button>'
        : '');
    $('.area-label').textContent = t || q ? 'MATCHING DIAGRAMS' : 'MODEL IDENTIFICATION GUIDE';
    if (!t && !q) {
      panel.innerHTML = guide;
      status.textContent = '';
      return;
    }
    const groups = q
      ? searchGroups(q)
      : [['', inType.filter((r) => (!sub || r.sub === sub) && (!pre || r.prefix === pre))]];
    const total = groups.reduce((sum, [, items]) => sum + items.length, 0);
    let remaining = more ? total : 12;
    const content = groups
      .map(([name, items]) => {
        const shown = items.slice(0, remaining);
        remaining -= shown.length;
        return shown.length
          ? (name ? '<h3 class="match-group">' + name + '</h3>' : '') + shown.map(result).join('')
          : '';
      })
      .join('');
    const summary =
      total +
      ' ' +
      (total === 1 ? 'diagram' : 'diagrams') +
      ' · ' +
      (q ? 'Search: ' + q : [...new Set(choices.filter(Boolean))].join(' / '));
    status.textContent = summary;
    panel.innerHTML =
      '<h2>Select your model</h2><p class="intro">' +
      esc(summary) +
      '</p>' +
      (content ||
        '<div class="empty"><b>No matching diagrams found.</b><p>Check the model and serial, or try the model number alone.</p></div>') +
      (total > 12
        ? '<button class="mini" data-action="more">' +
          (more ? 'Show fewer' : 'Show all models') +
          '</button>'
        : '');
  }
  function focusPanel() {
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({
      block: window.matchMedia('(max-width:640px)').matches ? 'start' : 'nearest',
    });
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const p = state();
    if (b.dataset.step !== undefined) {
      open = b.getAttribute('aria-expanded') === 'true' ? -1 : Number(b.dataset.step);
      render();
      menu.querySelector('[data-step="' + b.dataset.step + '"]').focus();
      return;
    }
    if (b.dataset.key !== undefined) {
      const i = +b.dataset.key;
      keys.slice(i).forEach((k) => p.delete(k));
      p.delete('q');
      if (i === 2 && !p.has('sub')) p.set('sub', rows.find((r) => r.type === p.get('type')).sub);
      p.set(keys[i], b.dataset.val);
      go(p);
      const next = menu.querySelector('[aria-expanded="true"]');
      if (next) {
        next.focus();
        next.scrollIntoView({ block: 'nearest' });
      } else focusPanel();
      return;
    }
    switch (b.dataset.action) {
      case 'clear': {
        const prior = p.has('q') && beforeSearch;
        go(new URLSearchParams(prior?.params || ''));
        if (prior) {
          open = prior.open;
          more = prior.more;
          allTypes = prior.allTypes;
          render();
        }
        beforeSearch = null;
        input.value = '';
        input.focus();
        break;
      }
      case 'prefix-reset':
        p.delete('prefix');
        go(p);
        open = -1;
        render();
        focusPanel();
        break;
      case 'more':
        more = !more;
        render();
        if (more) panel.querySelectorAll('.result')[12]?.focus();
        else focusPanel();
        break;
      case 'types':
        allTypes = !allTypes;
        render();
        (allTypes
          ? menu.querySelectorAll('[data-key="0"]')[10]
          : menu.querySelector('[data-action="types"]')
        ).focus();
        break;
    }
  });
  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (!val) {
      if (state().has('q')) menu.querySelector('[data-action="clear"]')?.click();
      input.focus();
      return;
    }
    if (!state().has('q')) beforeSearch = { params: state().toString(), open, more, allTypes };
    go(new URLSearchParams({ q: val }));
    focusPanel();
  });
  root.addEventListener('click', (e) => {
    if (e.target.closest('a.result')) saveView();
  });
  window.addEventListener('popstate', restoreView);
  restoreView();
  root.dataset.ready = 'true';
});
