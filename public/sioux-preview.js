// Preview fixture only. Magento uses RequireJS and store-specific releases.
(async () => {
  const root = document.querySelector('.sioux');
  try {
    const [, , response] = await Promise.all([
      import('/directory/catalog-adapter.js'),
      import('/directory/directory.js'),
      fetch('/prototype-links.json'),
    ]);
    if (!response.ok) throw Error('Preview links unavailable');
    await globalThis.SiouxDirectory(
      { links: await response.json() },
      root,
      globalThis.SiouxCatalog,
      '/directory/catalog.json',
    );
  } catch (error) {
    console.error(error);
    root.querySelector('.panel').textContent =
      'The preview could not be loaded. Reload to try again.';
  }
})();
