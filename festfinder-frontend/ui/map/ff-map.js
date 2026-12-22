/*
 * FeestFinder's map loader (FFMap.load): MapLibre, its stylesheet and the PMTiles protocol,
 * once per page, for the Kính đêm map (festfinder-web/src/kd/map/kd-map.ts). It is loaded only
 * when someone opens a map, and everything it needs starts at once rather than one file after the
 * other: MapLibre's two modules and its worker, the protocol, and the archives' first bytes.
 */
(function () {
  const FFMap = (window.FFMap = {});
  let lib = null;
  let loading = null;

  const loadScript = (src) => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('failed to load ' + src));
    document.head.appendChild(s);
  });

  /** A module on its way before the one that imports it has arrived. */
  const ahead = (src) => {
    const link = document.createElement('link');
    link.rel = 'modulepreload';
    link.href = src;
    document.head.appendChild(link);
  };

  /** The archives a style names, each one's header and directory read while MapLibre is still arriving (it asks for them only once it runs). */
  const openArchives = (protocol, style) => {
    for (const source of Object.values((style && style.sources) || {})) {
      const url = String(source.url || '');
      if (!url.startsWith('pmtiles://')) continue;
      const archive = new window.pmtiles.PMTiles(url.slice('pmtiles://'.length));
      protocol.add(archive);
      // MapLibre asks again if this fails, and says so if that fails too.
      archive.getHeader().catch(() => {});
    }
  };

  /** MapLibre, its stylesheet and the PMTiles protocol, once per page. `style`: the style on its way (its promise), whose archives are opened early. */
  FFMap.load = function (asset, style) {
    if (lib) return Promise.resolve(lib);
    if (loading) return loading;
    const at = asset || ((u) => u);
    loading = (async () => {
      // Before the map is made: without it the map's hidden lines (how to zoom with two fingers) would flash on the page.
      let styled = Promise.resolve();
      if (!document.querySelector('link[data-ff-map]')) {
        const link = document.createElement('link');
        styled = new Promise((resolve) => { link.onload = link.onerror = () => resolve(); });
        link.rel = 'stylesheet';
        link.href = at('/ui/vendor/maplibre/maplibre-gl.css');
        link.setAttribute('data-ff-map', '');
        document.head.appendChild(link);
      }
      const worker = new URL(at('/ui/vendor/maplibre/maplibre-gl-worker.mjs'), location.href).href;
      ahead(at('/ui/vendor/maplibre/maplibre-gl-shared.mjs'));
      // Into the browser's cache, where the worker finds it.
      fetch(worker).catch(() => {});
      // Side by side: the PMTiles protocol is small, MapLibre is not.
      const [m, protocol] = await Promise.all([
        import(at('/ui/vendor/maplibre/maplibre-gl.mjs')),
        (window.pmtiles ? Promise.resolve() : loadScript(at('/ui/vendor/maplibre/pmtiles.js'))).then(() => {
          const p = new window.pmtiles.Protocol();
          Promise.resolve(style).then((s) => openArchives(p, s)).catch(() => {});
          return p;
        }),
        styled,
      ]);
      m.setWorkerUrl(worker);
      m.addProtocol('pmtiles', protocol.tile);
      lib = m;
      return m;
    })();
    loading.catch(() => { loading = null; });
    return loading;
  };
})();
