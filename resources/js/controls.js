// Search band, filter chips, popovers, the All filters drawer and the view switch.
// Controls only write to the shared state; sync() reflects state back into them.
import { euro, t } from './i18n.js';
import { MODES, TOGGLES, activeCount, money, reset, set, setMode, state, subscribe, toggle } from './state.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const fmtCap = (v, mode) => (mode === 'buy' ? euro(`${v / 1000}${t('k')}`) : euro(v));

export function initControls({ listings, onView }) {
  // ---------------- where: cities and areas from the data
  const where = $('#f-where');
  const areas = {};
  listings.forEach((l) => ((areas[l.city] ||= new Set()).add(l.area)));
  ['Skopje', 'Ohrid', 'Bitola'].filter((c) => areas[c]).forEach((city) => {
    const g = document.createElement('optgroup');
    g.label = city;
    g.append(new Option(t('All of {city}', { city: t(city) }), city));
    [...areas[city]].sort().forEach((a) => g.append(new Option(t(a), `${city}|${a}`)));
    where.append(g);
  });
  where.addEventListener('change', () => set({ where: where.value }));

  // ---------------- mode pills (+ mirror in the building filters)
  $$('input[name="mode"]').forEach((r) => r.addEventListener('change', () => setMode(r.value)));
  const mirror = $('[data-mode-mirror]');
  Object.entries({ long: t('Rent'), short: t('Short stay'), buy: t('Buy') }).forEach(([k, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.dataset.mode = k;
    b.addEventListener('click', () => setMode(k));
    mirror.append(b);
  });

  // ---------------- date + guests
  const date = $('#f-date');
  date.min = new Date().toISOString().slice(0, 10);
  date.addEventListener('change', () => set({ date: date.value }, { keepPage: true }));
  $$('[data-step]').forEach((b) => b.addEventListener('click', () => {
    set({ guests: Math.max(1, Math.min(8, state.guests + Number(b.dataset.step))) });
  }));

  // ---------------- price cap (search bar), range popover, building max
  const cap = $('#f-pricecap');
  cap.addEventListener('change', () => {
    const m = MODES[state.mode];
    set({ priceMin: m.min, priceMax: cap.value ? Number(cap.value) : m.max });
  });
  const fMin = $('#f-min');
  const fMax = $('#f-max');
  const onRange = (e) => {
    let lo = Number(fMin.value);
    let hi = Number(fMax.value);
    if (lo > hi) (e.target === fMin ? (lo = hi) : (hi = lo));
    set({ priceMin: lo, priceMax: hi });
  };
  fMin.addEventListener('input', onRange);
  fMax.addEventListener('input', onRange);
  const bmax = $('#f-bmax');
  bmax.addEventListener('input', () => set({ priceMin: MODES[state.mode].min, priceMax: Number(bmax.value) }));

  // ---------------- bedrooms (popover, building filters, drawer share one control)
  $$('[data-beds]').forEach((seg) => {
    [[t('Any'), null], ['1', 1], ['2', 2], ['3+', 3]].forEach(([t, v]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t;
      b.dataset.v = v ?? '';
      b.addEventListener('click', () => set({ beds: v }));
      seg.append(b);
    });
  });

  // ---------------- size
  const fSize = $('#f-size');
  fSize.addEventListener('input', () => set({ size: Number(fSize.value) }));

  // ---------------- feature toggles (chips, building extras, drawer)
  $$('[data-toggle]').forEach((b) => b.addEventListener('click', () => toggle(b.dataset.toggle)));

  // ---------------- popovers
  const closePops = () => {
    $$('.pop').forEach((p) => (p.hidden = true));
    $$('[data-pop]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  };
  $$('[data-pop]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $(`#pop-${b.dataset.pop}`);
      const open = pop.hidden;
      closePops();
      if (open) {
        pop.hidden = false;
        pop.style.left = `${Math.min(b.offsetLeft, b.parentElement.clientWidth - pop.offsetWidth)}px`;
        b.setAttribute('aria-expanded', 'true');
        pop.querySelector('input, button')?.focus();
      }
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.pop')) closePops(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePops(); });

  // ---------------- drawer
  const drawer = $('#drawer');
  $('#open-filters').addEventListener('click', () => drawer.showModal());
  $('#reset-filters').addEventListener('click', () => reset());
  drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });

  // ---------------- sort + search submit
  $('#f-sort').addEventListener('change', (e) => set({ sort: e.target.value }));
  $('#searchbar').addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.view === 'building') onView('list');
    $('#results').focus({ preventScroll: true });
    $('.toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ---------------- views
  $$('[data-view]').forEach((b) => b.addEventListener('click', () => onView(b.dataset.view)));

  subscribe(sync);
  sync();
}

function sync() {
  const m = MODES[state.mode];
  $$('input[name="mode"]').forEach((r) => (r.checked = r.value === state.mode));
  $$('[data-mode-mirror] button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
  $('#f-where').value = state.where;

  $('#dates-label').textContent = t(state.mode === 'short' ? 'Check-in' : state.mode === 'long' ? 'Move-in' : 'Viewing from');
  $('#guests-out').textContent = t(state.guests > 1 ? '{n} guests' : '{n} guest', { n: state.guests });

  // price cap select: rebuilt when mode changes
  const cap = $('#f-pricecap');
  if (cap.dataset.mode !== state.mode) {
    cap.dataset.mode = state.mode;
    cap.innerHTML = '';
    cap.append(new Option(t('Any price'), ''));
    m.caps.forEach((v) => cap.append(new Option(`${t('Up to {price}', { price: fmtCap(v, state.mode) })}${m.unit ? ` / ${t(m.unit === 'night' ? 'night' : 'mo')}` : ''}`, v)));
  }
  cap.value = state.priceMin === m.min && m.caps.includes(state.priceMax) ? String(state.priceMax) : '';

  for (const id of ['#f-min', '#f-max', '#f-bmax']) {
    const r = $(id);
    r.min = m.min;
    r.max = m.max;
    r.step = m.step;
  }
  $('#f-min').value = state.priceMin;
  $('#f-max').value = state.priceMax;
  $('#f-bmax').value = state.priceMax;
  const pct = (v) => ((v - m.min) / (m.max - m.min)) * 100;
  const fill = $('#pop-price .range__fill');
  fill.style.left = `${pct(state.priceMin)}%`;
  fill.style.right = `${100 - pct(state.priceMax)}%`;
  $('#view-building .range__fill').style.cssText = `left:0;right:${100 - pct(state.priceMax)}%`;
  const per = m.unit ? ` / ${t(m.unit === 'night' ? 'night' : 'mo')}` : '';
  const top = (v) => (v >= m.max ? `${money(v)}+` : money(v));
  $('#price-out').textContent = `${money(state.priceMin)} – ${top(state.priceMax)}${per}`;
  $('#bmax-out').textContent = `${money(m.min)} – ${top(state.priceMax)}${per}`;
  $('#bmax-label').textContent = `${t('Max price')}${per}`;

  $$('[data-beds] button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v === '' ? null : Number(b.dataset.v)) === state.beds)));
  $('#f-size').value = state.size;
  $('#size-out').textContent = state.size ? t('{n} m² or more', { n: state.size }) : t('Any size');
  $('#view-building .range').classList.toggle('is-max', state.priceMax >= m.max);
  $('#f-size').nextElementSibling.firstElementChild.style.cssText = `left:0;right:${100 - (state.size / 130) * 100}%`;

  TOGGLES.forEach((k) => $$(`[data-toggle="${k}"]`).forEach((b) => b.setAttribute('aria-pressed', String(state.toggles.has(k)))));
  $('[data-pop="price"]').classList.toggle('is-on', state.priceMin > m.min || state.priceMax < m.max);
  $('[data-pop="beds"]').classList.toggle('is-on', !!state.beds);
  const n = activeCount();
  const badge = $('#filters-n');
  badge.hidden = !n;
  badge.textContent = n;
  $('#f-sort').value = state.sort;
}

export { note as toast } from './nav.js';
