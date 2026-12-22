/**
 * The Kính đêm map: MapLibre on the self-hosted PMTiles basemap (GET /map/style.json),
 * with events as glass pills (the family marker and a mono price, the chosen one in paper)
 * and clusters as hairline circles with a count, and place names as mono labels (.kd-area): on
 * a bare board, with no basemap configured, they are all there is to see where things are.
 * Like ui/map/ff-map.js it never fetches
 * events itself: the screen asks /events/map when the view opens and on "search this area",
 * then hands the result to setEvents(). Moving the map only says that it moved.
 *
 * MapLibre and the PMTiles protocol come from /ui/vendor/maplibre, loaded once by FFMap.load,
 * side by side with the style; warmKdMap() starts both early (on the way to a map), so the map
 * opening is mostly the tiles. The map can be zoomed out to the whole world.
 */
import { FF } from '@/runtime/ff';
import type { Family } from '../genre';

/** An event on the map; `approx` when only its city is known, so its pin sits near the city's centre. */
export interface Pin {
  id: string; lat: number | null; lng: number | null; family: Family; label: string; title?: string; approx?: boolean;
  /** A night under way: its stamp (web/list/stamp.tsx stampOf) leads the pin, bouncing. */
  live?: { src: string | null; logo: boolean; mono: string; tilt: string };
}

/**
 * Pins that share a point only because their city's centre stands for them, laid out on a small
 * spiral around it (a few hundred metres apart), so each can be seen and tapped once zoomed in.
 */
function spread(items: Pin[]): Pin[] {
  const seen = new Map<string, number>();
  return items.map((p) => {
    if (!p.approx || p.lat == null || p.lng == null) return p;
    const key = `${p.lat},${p.lng}`;
    const i = seen.get(key) ?? 0;
    seen.set(key, i + 1);
    if (!i) return p;
    const r = 0.0025 * Math.sqrt(i), a = i * 2.39996;
    return { ...p, lat: p.lat + r * Math.sin(a), lng: p.lng + r * Math.cos(a) };
  });
}
export type Box = [number, number, number, number];

/** The stamp of a night under way (kd.css .kd-cstamp, as web/list/stamp.tsx draws it), in a bouncing box. */
function liveStamp(s: NonNullable<Pin['live']>): HTMLElement {
  const hop = document.createElement('span');
  hop.className = 'kd-bounce';
  hop.setAttribute('aria-hidden', 'true');
  const tile = document.createElement('span');
  tile.className = 'kd-cstamp';
  tile.style.setProperty('--tilt', s.tilt);
  if (s.src) {
    const img = document.createElement('img');
    img.className = s.logo ? 'kd-cstamp-logo' : 'kd-stamp-img';
    img.src = s.src;
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    tile.append(img);
  } else {
    const b = document.createElement('b');
    b.className = 'kd-stamp-mono';
    b.dataset.t = s.mono;
    tile.append(b);
  }
  hop.append(tile);
  return hop;
}

export interface KdMapOptions {
  bounds?: Box;
  /** The closest zoom fitting `bounds` may reach (one pin, or a few on one street). */
  fitMaxZoom?: number;
  /** The room a fit leaves at the edges (40px). */
  fitPadding?: number | { top: number; right: number; bottom: number; left: number };
  center?: [number, number];
  zoom?: number;
  interactive?: boolean;
  /** The accessible name of a pin: its title by default. */
  pinLabel?: (p: Pin) => string;
  onSelect?: (id: string | null) => void;
  /** A cluster that never splits (its nights share one place, a club's coming nights): their ids. */
  onSelectMany?: (ids: string[]) => void;
  onMove?: () => void;
  zoomLabels?: { in: string; out: string };
  /** Place names, [lng, lat]: shown zoomed out, and at every zoom on a bare board. */
  places?: { name: string; at: [number, number] }[];
  /** A page that scrolls past the map: one finger and the wheel scroll the page; these lines say how to move the map. */
  cooperative?: { windows: string; mac: string; mobile: string };
}

export interface KdMap {
  ready: Promise<void>;
  setEvents(items: Pin[]): void;
  select(id: string | null): void;
  setMe(at: { lat: number; lng: number } | null): void;
  bounds(): Box;
  /** `maxZoom`: the closest this fit may reach (else `fitMaxZoom`). */
  fit(box: Box, animate?: boolean, maxZoom?: number): void;
  flyTo(at: { lat: number; lng: number }, zoom?: number): void;
  zoom(by: number): void;
  resize(): void;
  destroy(): void;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;

const STYLE = '/map/style.json';

async function maplibre(): Promise<any> {
  const FFMap = await FF.loadMap(kdStyle());
  return FFMap.load(FF.asset);
}

/** The style, once per page; its address if it cannot be read now (MapLibre then tries itself). */
function kdStyle(): Promise<object | string> {
  return FF.once('kd:map-style', () => fetch(STYLE).then((r) => (r.ok ? r.json() : STYLE), () => STYLE));
}

/** Starts loading MapLibre and the style, for a map about to open (a hover on "Bản đồ"). */
export function warmKdMap(): void {
  Promise.all([maplibre(), kdStyle()]).catch(() => { /* the map retries when it opens */ });
}

export async function createKdMap(el: HTMLElement, opts: KdMapOptions): Promise<KdMap> {
  const [m, style] = await Promise.all([maplibre(), kdStyle()]);
  const map = new m.Map({
    container: el,
    style,
    ...(opts.bounds ? { bounds: opts.bounds, fitBoundsOptions: { padding: opts.fitPadding ?? 40, maxZoom: opts.fitMaxZoom ?? 17 } } : { center: opts.center, zoom: opts.zoom ?? 13 }),
    ...(opts.cooperative ? {
      cooperativeGestures: true,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': opts.cooperative.windows,
        'CooperativeGesturesHandler.MacHelpText': opts.cooperative.mac,
        'CooperativeGesturesHandler.MobileHelpText': opts.cooperative.mobile,
      },
    } : {}),
    attributionControl: { compact: true },
    dragRotate: false,
    pitchWithRotate: false,
    renderWorldCopies: false,
    interactive: opts.interactive !== false,
    maxZoom: 17,
    // The whole world fits a phone at zoom 0.
    minZoom: 0,
    // A phone's 3x screen draws a third of the pixels at 2x and looks the same; smoother panning.
    pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    // The archives never change under a URL (a new build gets a new folder).
    refreshExpiredTiles: false,
  });
  map.touchZoomRotate?.disableRotation();
  map.keyboard?.disableRotation();

  let items: Pin[] = [];
  let selected: string | null = null;
  const pins = new Map<string, { marker: any; button: HTMLButtonElement; live: boolean }>();
  const counts = new Map<number, any>();
  let me: any = null;
  // Under the point, so a cluster on the city centre keeps its count readable.
  const places = (opts.places ?? []).map((p) => {
    const node = document.createElement('span');
    node.className = 'kd-area';
    node.setAttribute('aria-hidden', 'true');
    node.textContent = p.name;
    return new m.Marker({ element: node, anchor: 'top', offset: [0, 20] }).setLngLat(p.at).addTo(map);
  });
  let bare = true;
  // The listed cities' names between the world view (where they would pile up on each other) and
  // the street names; on a bare board, always.
  const syncPlaces = () => {
    const z = map.getZoom();
    const show = bare || (z >= 3 && z < 7);
    for (const p of places) p.getElement().style.display = show ? '' : 'none';
  };

  const geo = () => ({
    type: 'FeatureCollection',
    features: items.filter((x) => x.lat != null && x.lng != null).map((x) => ({
      type: 'Feature', geometry: { type: 'Point', coordinates: [x.lng, x.lat] }, properties: { id: x.id },
    })),
  });

  const ready = new Promise<void>((resolve) => map.on('load', () => resolve()));
  map.on('load', () => {
    // No source in the style: the basemap is not configured, so the names stay at every zoom.
    bare = Object.keys(map.getStyle().sources ?? {}).length === 0;
    syncPlaces();
    map.addSource('kd-events', { type: 'geojson', data: geo(), cluster: true, clusterRadius: 52, clusterMaxZoom: 14 });
    map.addLayer({
      id: 'kd-clusters', type: 'circle', source: 'kd-events', filter: ['has', 'point_count'],
      paint: {
        'circle-color': 'rgba(15,16,17,0.72)', 'circle-stroke-color': 'rgba(255,255,255,0.22)', 'circle-stroke-width': 1,
        'circle-radius': ['step', ['get', 'point_count'], 17, 10, 21, 50, 27, 200, 33],
      },
    });
    // Invisible: tells which single events are on screen, so their pills can be placed.
    map.addLayer({
      id: 'kd-points', type: 'circle', source: 'kd-events', filter: ['!', ['has', 'point_count']],
      paint: { 'circle-radius': 6, 'circle-opacity': 0 },
    });
    sync();
  });

  const pinFor = (p: Pin) => {
    let pin = pins.get(p.id);
    // A night that starts or ends while the map is open gets its pin drawn again.
    if (pin && pin.live !== !!p.live) { pin.marker.remove(); pins.delete(p.id); pin = undefined; }
    if (!pin) {
      const wrap = document.createElement('div');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `kd-ppin kd-g-${p.family}${p.approx ? ' kd-ppin-approx' : ''}${p.live ? ' kd-ppin-live' : ''}`;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', opts.pinLabel ? opts.pinLabel(p) : p.title || p.label);
      const mk = document.createElement('span');
      mk.className = 'kd-mk';
      mk.setAttribute('aria-hidden', 'true');
      button.append(p.live ? liveStamp(p.live) : mk, document.createTextNode(p.label));
      button.addEventListener('click', (e) => { e.stopPropagation(); opts.onSelect?.(p.id); });
      wrap.append(button);
      const marker = new m.Marker({ element: wrap }).setLngLat([p.lng, p.lat]).addTo(map);
      pin = { marker, button, live: !!p.live };
      pins.set(p.id, pin);
    }
    pin.button.setAttribute('aria-pressed', String(p.id === selected));
    pin.marker.getElement().style.zIndex = p.id === selected ? '3' : '1';
    return pin;
  };

  /** Pills for the single events on screen; counts on the clusters. */
  const sync = () => {
    if (!map.getSource('kd-events')) return;
    const byId = new Map(items.map((x) => [x.id, x]));
    const shown = new Set<string>();
    for (const f of map.queryRenderedFeatures({ layers: ['kd-points'] })) {
      const p = byId.get(f.properties.id);
      if (!p || shown.has(p.id)) continue;
      shown.add(p.id);
      pinFor(p);
    }
    // The chosen event, and a night under way, keep their pill even inside a cluster.
    if (selected && byId.has(selected)) { shown.add(selected); pinFor(byId.get(selected)!); }
    for (const p of items) if (p.live && !shown.has(p.id) && p.lat != null && p.lng != null) { shown.add(p.id); pinFor(p); }
    for (const [id, pin] of pins) if (!shown.has(id)) { pin.marker.remove(); pins.delete(id); }
    const seen = new Set<number>();
    for (const f of map.queryRenderedFeatures({ layers: ['kd-clusters'] })) {
      const id = f.properties.cluster_id;
      if (seen.has(id)) continue;
      seen.add(id);
      let c = counts.get(id);
      if (!c) {
        const node = document.createElement('span');
        node.className = 'kd-mb kd-num pointer-events-none';
        c = new m.Marker({ element: node }).setLngLat(f.geometry.coordinates).addTo(map);
        counts.set(id, c);
      }
      c.getElement().textContent = f.properties.point_count_abbreviated;
      c.setLngLat(f.geometry.coordinates);
    }
    for (const [id, c] of counts) if (!seen.has(id)) { c.remove(); counts.delete(id); }
  };
  let timer: ReturnType<typeof setTimeout> | null = null;
  map.on('render', () => { if (timer) clearTimeout(timer); timer = setTimeout(sync, 80); });

  map.on('click', 'kd-clusters', async (e: any) => {
    const f = e.features?.[0];
    if (!f) return;
    e.preventDefault();
    const src = map.getSource('kd-events'), id = f.properties.cluster_id;
    // Nights at one place never split, at any zoom: list them instead.
    const leaves: { geometry: { coordinates: [number, number] }; properties: { id: string } }[] = opts.onSelectMany ? await src.getClusterLeaves(id, 100, 0) : [];
    const [x, y] = leaves[0]?.geometry.coordinates ?? [];
    if (leaves.length && leaves.every((l) => Math.abs(l.geometry.coordinates[0] - x) < 1e-4 && Math.abs(l.geometry.coordinates[1] - y) < 1e-4)) {
      opts.onSelectMany!(leaves.map((l) => l.properties.id));
      return;
    }
    const zoom = await src.getClusterExpansionZoom(id);
    map.easeTo({ center: f.geometry.coordinates, zoom: Math.min(zoom, 16) });
  });
  map.on('click', (e: any) => { if (!e.defaultPrevented) opts.onSelect?.(null); });
  map.on('zoomend', syncPlaces);
  map.on('mouseenter', 'kd-clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'kd-clusters', () => { map.getCanvas().style.cursor = ''; });
  // Only the visitor's own moves count; fitting to a city or a cluster does not.
  map.on('moveend', (e: any) => { if (e.originalEvent) opts.onMove?.(); });

  return {
    ready,
    setEvents(next) {
      items = spread(next);
      const src = map.getSource('kd-events');
      if (src) src.setData(geo());
      for (const [id, pin] of pins) if (!next.some((x) => x.id === id)) { pin.marker.remove(); pins.delete(id); }
    },
    select(id) {
      selected = id;
      for (const [pid, pin] of pins) {
        pin.button.setAttribute('aria-pressed', String(pid === id));
        pin.marker.getElement().style.zIndex = pid === id ? '3' : '1';
      }
      sync();
      const p = items.find((x) => x.id === id);
      if (p && p.lat != null && p.lng != null && !map.getBounds().contains([p.lng, p.lat])) map.easeTo({ center: [p.lng, p.lat] });
    },
    setMe(at) {
      if (me) { me.remove(); me = null; }
      if (!at) return;
      const node = document.createElement('span');
      node.className = 'kd-me';
      node.setAttribute('role', 'img');
      me = new m.Marker({ element: node }).setLngLat([at.lng, at.lat]).addTo(map);
    },
    bounds() {
      const b = map.getBounds();
      return [r3(Math.max(-180, b.getWest())), r3(Math.max(-85, b.getSouth())), r3(Math.min(180, b.getEast())), r3(Math.min(85, b.getNorth()))];
    },
    fit(box, animate, maxZoom) { map.fitBounds(box, { padding: opts.fitPadding ?? 40, maxZoom: maxZoom ?? opts.fitMaxZoom ?? 17, animate: animate !== false, duration: 600 }); },
    flyTo(at, zoom) { map.easeTo({ center: [at.lng, at.lat], zoom: zoom ?? Math.max(map.getZoom(), 13) }); },
    zoom(by) { map.easeTo({ zoom: map.getZoom() + by }); },
    resize() { map.resize(); },
    destroy() {
      if (timer) clearTimeout(timer);
      pins.forEach((p) => p.marker.remove());
      counts.forEach((c) => c.remove());
      places.forEach((p) => p.remove());
      me?.remove();
      map.remove();
    },
  };
}
