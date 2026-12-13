// One filter state shared by the List, Map and Building views.
// Every control writes here; every view re-renders from here.
import { euro, formatEuro, t, tn } from './i18n.js';

export const MODES = {
  short: { label: t('Short stay'), noun: t('short stays'), unit: 'night', min: 0, max: 200, step: 5, caps: [50, 75, 100, 150] },
  long: { label: t('Rent long-term'), noun: t('homes to rent'), unit: 'month', min: 0, max: 1500, step: 25, caps: [400, 600, 800, 1000] },
  buy: { label: t('Buy'), noun: t('homes for sale'), unit: null, min: 0, max: 300000, step: 5000, caps: [100000, 150000, 200000, 250000] }
};

export const TOGGLES = ['furnished', 'petFriendly', 'parking', 'balcony', 'selfCheckin', 'tour3d'];
export const PAGE_SIZE = 12;

const listeners = new Set();

export const state = {
  mode: 'long',
  where: '',
  date: '',
  guests: 1,
  priceMin: 0,
  priceMax: MODES.long.max,
  beds: null, // 1, 2 or 3 (= 3+)
  size: 0,
  toggles: new Set(),
  sort: 'recommended',
  view: 'list',
  page: 1,
  building: 'A',
  floor: null,
  city: 'Skopje'
};

/** Merge a patch and notify. Any filter change sends the list back to page 1. */
export function set(patch, { keepPage = false } = {}) {
  Object.assign(state, patch);
  if (!keepPage && !('page' in patch)) state.page = 1;
  listeners.forEach((fn) => fn(state, patch));
}

export function toggle(key) {
  if (state.toggles.has(key)) state.toggles.delete(key);
  else state.toggles.add(key);
  set({ toggles: state.toggles });
}

export function setMode(mode) {
  const m = MODES[mode];
  set({ mode, priceMin: m.min, priceMax: m.max });
}

export function reset() {
  const m = MODES[state.mode];
  state.toggles.clear();
  set({ where: '', guests: 1, priceMin: m.min, priceMax: m.max, beds: null, size: 0, toggles: state.toggles });
}

export const subscribe = (fn) => (listeners.add(fn), () => listeners.delete(fn));

/** How many filters differ from the defaults (shown on "All filters"). */
export function activeCount() {
  const m = MODES[state.mode];
  return state.toggles.size + (state.beds ? 1 : 0) + (state.size ? 1 : 0) +
    (state.priceMin > m.min || state.priceMax < m.max ? 1 : 0) + (state.where ? 1 : 0);
}

// ---------------------------------------------------------------- matching
const bedsOk = (n) => !state.beds || (state.beds === 3 ? n >= 3 : n === state.beds);

/** Listing filter (list + map views). */
export function matchListing(l) {
  if (l.mode !== state.mode) return false;
  if (state.where) {
    const [city, area] = state.where.split('|');
    if (l.city !== city || (area && l.area !== area)) return false;
  }
  if (state.mode === 'short' && l.guests < state.guests) return false;
  if (l.price < state.priceMin || l.price > state.priceMax) return false;
  if (!bedsOk(l.bedrooms)) return false;
  if (state.size && l.size < state.size) return false;
  for (const k of state.toggles) if (!l[k]) return false;
  return true;
}

/** Unit filter (building view). A unit "matches" when it is free and passes every filter. */
export function matchUnit(u) {
  if (u.status !== 'available') return false;
  if (u.mode !== state.mode) return false;
  if (u.price < state.priceMin || u.price > state.priceMax) return false;
  if (!bedsOk(u.bedrooms)) return false;
  if (state.size && u.size < state.size) return false;
  for (const k of state.toggles) if (k !== 'tour3d' && !u[k]) return false;
  return true;
}

export function sortListings(arr) {
  const by = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
    newest: (a, b) => (b.listedAt || '').localeCompare(a.listedAt || ''),
    // recommended: 3D tour first, then rating weighted by review count
    recommended: (a, b) => (b.tour3d - a.tour3d) || (b.rating * Math.log1p(b.reviews) - a.rating * Math.log1p(a.reviews))
  }[state.sort];
  return [...arr].sort(by);
}

// ---------------------------------------------------------------- formatting
export const money = (n) => formatEuro(n);
export function priceText(price, mode) {
  if (mode === 'short') return `${money(price)} / ${t('night')}`;
  if (mode === 'long') return `${money(price)} / ${t('month')}`;
  return money(price);
}
export const priceShort = (price, mode) =>
  mode === 'buy' ? euro(`${Math.round(price / 1000)}${t('k')}`) : mode === 'long' ? `${euro(price)}/${t('mo')}` : `${euro(price)}/${t('night')}`;
export const bedsText = (n) => (n === 0 ? t('Studio') : tn(n, '{n} bed', '{n} beds'));
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
