let mapCounter = 0;
let sdkPromise = null;

const DEFAULTS = {
  sdkUrl: 'https://apis.mappls.com/advancedmaps/api/{token}/map_sdk?v=3.0',
  style: 'sublime-grey',
  center: [20.5937, 78.9629],
  emptyZoom: 4,
  zoom: 14,
  maxZoom: 18,
  fitMaxZoom: 14,
  fitPadding: 40,
  scrollwheel: false,
  hitSlop: 12,
  lazy: true,
  rootMargin: '200px',
  icons: {},
  getToken: null,
  renderPopup: null,
  onSelect: null,
  onError: null,
  popupOffset: [28, -85],
};

// ------------------------- Helpers for data ---------------------------------

const INDIA_BOUNDS = {
  latMin: 6, latMax: 37, lngMin: 67, lngMax: 99,
};

const SRC = 'vida-map-pins';
const PIXEL_RATIO = 1;

function addImage(map, name, url) {
  return new Promise((resolve, reject) => {
    if (!url || map.hasImage(name)) {
      resolve();
      return;
    }

    const img = new Image();
    img.onload = () => {
      map.addImage(name, img, { pixelRatio: PIXEL_RATIO });
      resolve();
    };
    img.onerror = () => reject(new Error(`Map failed to load: ${url}`));
    img.src = url;
  });
}

const inIndia = (lat, lng) => lat >= INDIA_BOUNDS.latMin
  && lat <= INDIA_BOUNDS.latMax
  && lng >= INDIA_BOUNDS.lngMin
  && lng <= INDIA_BOUNDS.lngMax;

export function normaliseCoordinates(latitude, longitude) {
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (inIndia(lat, lng)) return { lat, lng };
  if (inIndia(lng, lat)) return { lat: lng, lng: lat };

  return null;
}

export function decodeEntities(str = '') {
  const el = document.createElement('textarea');
  el.innerHTML = String(str ?? '');
  return el.value;
}

// ------------------- SDK Loading ------------------------
function injectSdk(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    script.onload = () => {
      if (window.mappls) resolve(window.mappls);
      else reject(new Error('Mappls SDK loaded but window.mappls is missing'));
    };
    script.onerror = () => reject(new Error('Mappls SDK failed to load'));
    document.head.append(script);
  });
}

async function getTokenWithRetry(getToken) {
  if (typeof getToken !== 'function') throw new Error('buildMap: getToken is required');
  try {
    return await getToken();
  } catch (error) {
    return getToken(); // One retry
  }
}

function loadSdk({ getToken, sdkUrl }) {
  if (window.mappls && window.mappls.map) return Promise.resolve(window.mappls);
  if (!sdkPromise) {
    sdkPromise = (async () => {
      const token = await getTokenWithRetry(getToken);
      if (!token) throw new Error('buildMap: empty Mappls token');
      return injectSdk(sdkUrl.replace('{token}', encodeURIComponent(token)));
    })().catch((e) => {
      sdkPromise = null;
      throw e;
    });
  }

  return sdkPromise;
}

function buildDefaultPopup(marker) {
  const root = document.createElement('div');
  root.className = 'vida-map-popup';

  const add = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    root.append(el);
    return el;
  };

  if (marker.title) add('p', 'vida-map-popup-title', marker.title);
  if (marker.address) add('p', 'vida-map-popup-text', marker.address);
  if (marker.href && /^(https?:\/\/|\/(?!\/))/i.test(marker.href)) {
    const link = add('a', 'vida-map-popup-link', marker.linkLabel || 'View Details');
    link.href = marker.href;
  }

  return root;
}

export default function buildMap(container, options = {}) {
  const opts = { ...DEFAULTS, ...options, icons: { ...DEFAULTS.icons, ...options.icons } };

  if (!container.id) {
    mapCounter += 1;
    container.id = `vida-map-${mapCounter}`;
  }
  container.classList.add('vida-map');

  let map = false;
  let loaded = false;
  let destroyed = false;
  let started = false;
  let observer = null;
  let popupEl = null;
  let popupMarker = null;
  let markers = [];
  let selectedId = null;

  const fail = (err) => {
    if (typeof opts.onError === 'function') opts.onError(err);
  };

  // --------------------- layers ----------------------------

  function toFeature(marker) {
    const picked = String(marker.id) === selectedId;
    const hasSelectedIcon = Boolean(opts.icons.selected);
    const baseIcon = opts.icons[marker.icon] ? `pin-${marker.icon}` : 'pin-default';
    return {
      type: 'Feature',
      properties: {
        markerId: String(marker.id),
        icon: picked && hasSelectedIcon ? 'pin-selected' : baseIcon,
        scale: picked && !hasSelectedIcon ? 1.3 : 1,
        z: picked ? 1 : 0,
      },
      geometry: {
        type: 'Point',
        coordinates: [marker.lng, marker.lat],
      },
    };
  }

  function insets() {
    const p = typeof opts.fitPadding === 'function' ? opts.fitPadding() : opts.fitPadding;
    if (p && typeof p === 'object') return p;
    const n = p ?? 40;
    return {
      top: n, bottom: n, left: n, right: n,
    };
  }

  function fitAll() {
    const padding = insets();
    const lngs = markers.map((m) => m.lng);
    const lats = markers.map((m) => m.lat);
    const bounds = [
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
    ];
    map.fitBounds(bounds, { maxZoom: opts.fitMaxZoom, padding });
  }

  function render(fit) {
    if (!loaded) return;
    map.getSource(SRC)?.setData({
      type: 'FeatureCollection',
      features: markers.map(toFeature),
    });

    if (fit && markers.length) fitAll();
  }

  // -------------------------- popup + selection ------------------------------

  function closePopup() {
    if (popupEl) {
      popupEl.remove();
      popupEl = null;
      popupMarker = null;
    }
  }

  function placePopup() {
    if (!popupEl) return;

    const pt = map.project([popupMarker.lng, popupMarker.lat]);
    const [dx, dy] = opts.popupOffset;
    const w = popupEl.offsetWidth;
    const room = container.clientWidth - insets().right - pt.x - dx;
    let x = room >= w ? pt.x + dx : pt.x - w - dx;
    x = Math.min(Math.max(x, 8), container.clientWidth - w - 8);
    const y = Math.min(Math.max(pt.y + dy, 8), container.clientHeight - popupEl.offsetHeight - 8);

    popupEl.style.transform = `translate(${x}px, ${y}px)`;
  }

  function showPopup(marker) {
    closePopup();
    const content = typeof opts.renderPopup === 'function'
      ? opts.renderPopup(marker)
      : buildDefaultPopup(marker);

    if (!content) return;

    popupMarker = marker;
    popupEl = document.createElement('div');
    popupEl.className = 'vida-map-popup-wrap';
    popupEl.append(content);
    container.append(popupEl);
    placePopup();
  }

  function select(id, source) {
    const marker = markers.find((m) => String(m.id) === String(id));
    if (!marker) return;
    if (!loaded) return;

    selectedId = String(marker.id);
    render(false);
    showPopup(marker);
    if (source !== 'map') {
      try {
        map.easeTo({ center: [marker.lng, marker.lat] });
      } catch (e) {
        // map is not ready
      }
    }

    if (typeof opts.onSelect === 'function') opts.onSelect(marker, { source });
  }

  function hitTest(point) {
    if (!loaded || !point) return null;

    const pad = opts.hitSlop;
    const hits = map.queryRenderedFeatures(
      [[point.x - pad, point.y - pad], [point.x + pad, point.y + pad]],
      { layers: [SRC] },
    );

    return hits.length ? hits[0].properties.markerId : null;
  }

  function onMapClick(event) {
    let id = null;

    try {
      id = hitTest(event.point);
    } catch (e) {
      id = null;
    }

    if (id === null) {
      closePopup();
      if (selectedId !== null) {
        selectedId = null;
        render(false);
      }
      return;
    }

    select(id, 'map');
  }

  function onMapMove(event) {
    let over = false;
    try {
      over = hitTest(event.point) !== null;
    } catch (e) {
      over = false;
    }
    map.getCanvas().style.cursor = over ? 'pointer' : '';
  }

  async function init() {
    if (started || destroyed) return;

    started = true;

    try {
      const mappls = await loadSdk(opts);
      if (destroyed) return;

      const first = markers[0];
      map = mappls.Map(container.id, {
        center: first ? [first.lat, first.lng] : opts.center,
        zoom: first ? opts.zoom : opts.emptyZoom,
        maxZoom: opts.maxZoom,
        traffic: false,
        clickableIcons: false,
        fullscreenControl: false,
        scrollwheel: opts.scrollwheel,
      });

      if (opts.style && typeof mappls.setStyle === 'function') mappls.setStyle(opts.style);

      map.on('load', async () => {
        try {
          await Promise.all([
            Object.entries(opts.icons).map(
              ([key, url]) => addImage(
                map,
                `pin-${key}`,
                url,
              ),
            ),
          ]);

          if (destroyed) return;

          map.addSource(SRC, {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: [],
            },
          });

          map.addLayer({
            id: SRC,
            type: 'symbol',
            source: SRC,
            layout: {
              'icon-image': ['get', 'icon'],
              'icon-anchor': 'bottom',
              'icon-allow-overlap': true,
              'icon-size': ['get', 'scale'],
              'symbol-sort-key': ['get', 'z'],
            },
          });

          loaded = true;
          render(true);
          if (typeof opts.onReady === 'function') opts.onReady();
        } catch (e) {
          fail(e);
        }
      });
      map.on('click', onMapClick);
      map.on('move', placePopup);
      map.on('mousemove', onMapMove);
      map.on('error', (e) => { if (!loaded) fail(e && e.error ? e.error : e); });
    } catch (e) {
      started = false;
      fail(e);
    }
  }

  if (opts.lazy && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        init();
      }
    }, { rootMargin: opts.rootMargin });
    observer.observe(container);
  } else {
    init();
  }

  // -------------------------------- controller -------------------------------------

  return {
    setMarkers(items = []) {
      markers = items.map((item) => {
        const coords = normaliseCoordinates(item.lat, item.lng);

        return coords ? { ...item, ...coords } : null;
      }).filter(Boolean);

      selectedId = null;
      closePopup();
      render(true);

      return markers.length;
    },

    selectMarker(id) {
      select(id, 'api');
    },

    clearSelection() {
      selectedId = null;
      closePopup();
      render(false);
    },

    destroy() {
      destroyed = true;
      if (observer) observer.disconnect();
      closePopup();
      if (map) map.remove();
      map = null;
      loaded = false;
      markers = [];
    },
  };
}
