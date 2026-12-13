// REM · Find a property: entry point.
// Loads listings, units and buildings, wires one shared filter state to the
// List, Map and Building views, and opens the 3D tour on demand.
import { prefersReducedMotion } from './env.js';
import { set, state, subscribe } from './state.js';
import { initControls, toast } from './controls.js';
import { localize, t } from './i18n.js';
import { countText, renderList } from './list.js';
import { initMap, renderMap } from './map.js';
import { createBuildingView } from './building.js';
import { createTour } from './tour.js';
import { initNav } from './nav.js';

const $ = (s) => document.querySelector(s);
const reducedMotion = prefersReducedMotion();
const VIEWS = ['list', 'map', 'building'];
const EYEBROW = { list: t('Find a property'), map: t('Find a property · Map'), building: t('Find a property · Building view') };

async function getJSON(url) {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const json = await res.json();
  return json.data ?? json; // Laravel resources wrap in { data }
}

async function boot() {
  initNav();
  const root = document.body.dataset;
  const [l, u, b] = await Promise.all([
    getJSON(root.listingsEndpoint || '/data/listings.json'),
    getJSON(root.unitsEndpoint || '/data/units.json'),
    getJSON(root.buildingsEndpoint || '/data/buildings.json')
  ]);
  const listings = localize(l.listings ?? l);
  const units = u.units ?? u;
  const buildings = b.buildings ?? b;
  const unitsByKey = new Map(units.map((x) => [`${x.building}:${x.id}`, x]));

  let building;
  const tour = createTour({
    reducedMotion,
    onClosed: () => building?.restore()
  });

  const tourApi = {
    open: (unit, listing, opts) => tour.open(unit, listing, opts),
    view: (v) => showView(v),
    isOpen: () => tour.isOpen()
  };
  const openListingTour = (listing) => {
    const unit = unitsByKey.get(`${listing.building}:${listing.unit}`);
    if (unit) tour.open(unit, listing);
    else toast(t('This home has no 3D tour yet.'));
  };

  initControls({ listings, onView: (v) => showView(v) });
  initMap({ onOpen: (l) => (l.tour3d ? openListingTour(l) : toast(t('This home has no 3D tour yet. Its page is coming next.'))) });
  building = createBuildingView({ buildings, units, listings, reducedMotion, onTour: tourApi });

  function showView(v, { push = true } = {}) {
    if (!VIEWS.includes(v)) v = 'list';
    set({ view: v }, { keepPage: true });
    if (push && location.hash !== `#${v}`) history.replaceState(null, '', `#${v}`);
  }

  function render(s, patch = {}) {
    VIEWS.forEach((v) => {
      $(`#view-${v}`).hidden = v !== s.view;
      $(`#tab-${v}`).setAttribute('aria-selected', String(v === s.view));
      $(`#tab-${v}`).tabIndex = v === s.view ? 0 : -1;
    });
    $('#view-eyebrow').textContent = EYEBROW[s.view];
    $('.sort').hidden = s.view === 'building';
    let n;
    if (s.view === 'map') n = renderMap(listings);
    else n = renderList(listings, { onTour: openListingTour });
    if (s.view === 'building') {
      const b = buildings.find((x) => x.id === s.building);
      $('#results-count').innerHTML = `<strong>${t('Building {id}', { id: b.id })}</strong> · ${b.area === b.city ? t(b.city) : `${t(b.area)}, ${t(b.city)}`} · ${t('{n} floors', { n: b.floors })}`;
      if ('view' in patch) building.show();
    } else {
      $('#results-count').innerHTML = countText(n, s.view === 'map' ? s.city : null);
    }
    if ('page' in patch && Object.keys(patch).length === 1) $('#results').focus({ preventScroll: true });
  }

  subscribe(render);
  // keyboard arrows on the view tabs
  $('.views').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const i = VIEWS.indexOf(state.view) + (e.key === 'ArrowRight' ? 1 : -1);
    showView(VIEWS[(i + VIEWS.length) % VIEWS.length]);
    $(`#tab-${state.view}`).focus();
  });
  window.addEventListener('hashchange', () => showView(location.hash.slice(1), { push: false }));

  const start = location.hash.slice(1);
  showView(VIEWS.includes(start) ? start : 'list', { push: false });
  render(state, {});
  window.REM = Object.assign(window.REM || {}, { state, set, tour });
}

boot().catch((e) => {
  console.error('[REM] could not start', e);
  $('#results-count').textContent = t('Listings could not be loaded. Please refresh, or call +389 70 886 624.');
});
