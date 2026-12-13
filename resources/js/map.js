// Map view: a calm, schematic map per city (not to scale) with price pins.
// [VERIFY: swap for a real map provider (e.g. MapLibre + own tiles) when listings have coordinates]
import { bedsText, esc, priceShort, priceText, set, state } from './state.js';
import { filtered } from './list.js';
import { euro, t } from './i18n.js';

const $ = (s) => document.querySelector(s);

// Area anchors in a 1000 × 700 box.
const CITIES = {
  Skopje: {
    areas: { 'Karpoš': [235, 290], 'Debar Maalo': [370, 320], Centar: [505, 395], 'Old Bazaar': [585, 290], Aerodrom: [745, 480], 'Kisela Voda': [520, 560], Vodno: [300, 585] },
    svg: `
      <path d="M-20 600 C120 520 220 640 380 610 C470 590 420 690 300 720 L-20 720Z" fill="#e1e5dc"/>
      <path d="M40 650 C140 600 230 660 340 640" class="contour"/><path d="M80 690 C170 650 240 690 320 680" class="contour"/>
      <path d="M-20 360 C140 330 260 370 380 360 C480 352 520 335 620 340 C760 348 860 300 1020 310" class="river"/>
      <path d="M0 250 L1000 230 M0 470 L1000 440 M460 0 L520 700 M690 0 L640 700 M250 0 L210 700" class="road"/>
      <path d="M120 180 C320 140 640 150 880 190" class="road road--ring"/>`,
    river: 'Vardar'
  },
  Ohrid: {
    areas: { 'Old Town': [360, 410], Lakeside: [545, 505], Centar: [585, 330] },
    svg: `
      <path d="M-20 420 C120 430 230 470 300 520 C380 580 520 560 640 600 C760 640 900 600 1020 610 L1020 720 L-20 720Z" class="lake"/>
      <path d="M260 380 C300 330 360 320 410 350" class="contour"/><path d="M230 410 C290 300 380 290 450 340" class="contour"/>
      <path d="M0 300 L1000 260 M560 0 L600 560 M780 0 L760 620" class="road"/>`,
    river: null,
    water: 'Lake Ohrid'
  },
  Bitola: {
    areas: { Centar: [520, 370], 'Širok Sokak': [425, 300] },
    svg: `
      <path d="M-20 430 C200 400 380 450 560 420 C720 395 860 450 1020 430" class="river"/>
      <path d="M380 0 L470 700 M0 330 L1000 300 M700 0 L650 700" class="road"/>
      <path d="M410 300 L560 250" class="road road--walk"/>`,
    river: 'Dragor'
  }
};

let selected = null;

export function initMap({ onOpen }) {
  document.querySelectorAll('[data-city]').forEach((b) => b.addEventListener('click', () => set({ city: b.dataset.city }, { keepPage: true })));
  initMap.onOpen = onOpen;
}

export function renderMap(listings) {
  // follow the "Where" filter if it names a city
  const fromWhere = state.where.split('|')[0];
  const city = CITIES[fromWhere] ? fromWhere : state.city;
  const def = CITIES[city];
  document.querySelectorAll('[data-city]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.city === city)));

  const svg = $('#map-svg');
  svg.setAttribute('aria-label', t('Schematic map of {city} with property prices', { city: t(city) }));
  svg.innerHTML = `
    <style>
      .river{fill:none;stroke:#b9c7d3;stroke-width:16;stroke-linecap:round}
      .lake{fill:#c9d5df}
      .road{fill:none;stroke:#fbfaf6;stroke-width:7}
      .road--ring{stroke-width:5;stroke-dasharray:1 0}
      .road--walk{stroke:#e9dcc0;stroke-width:9}
      .contour{fill:none;stroke:#cdd3c6;stroke-width:1.5}
      .area{font:600 13px Montserrat,sans-serif;letter-spacing:.16em;text-transform:uppercase;fill:#8b93a0}
      .water{font:italic 400 22px 'Cormorant Garamond',serif;fill:#7f93a6}
    </style>
    <rect width="1000" height="700" fill="#eef0ec"/>
    ${def.svg}
    ${Object.entries(def.areas).map(([a, [x, y]]) => `<text class="area" x="${x}" y="${y + 44}" text-anchor="middle">${esc(t(a))}</text>`).join('')}
    ${def.river ? `<text class="water" x="880" y="${city === 'Skopje' ? 296 : 418}" text-anchor="middle">${t(def.river)}</text>` : ''}
    ${def.water ? `<text class="water" x="200" y="620" text-anchor="middle">${t(def.water)}</text>` : ''}`;

  const items = filtered(listings).filter((l) => l.city === city);
  const pins = $('#map-pins');
  const groups = {};
  items.forEach((l) => (groups[l.area] ||= []).push(l));
  pins.innerHTML = '';
  Object.entries(groups).forEach(([area, ls]) => {
    const [ax, ay] = def.areas[area] || [500, 350];
    const MAX = 6;
    ls.slice(0, MAX).forEach((l, i) => {
      // golden-angle spiral around the area anchor keeps pins apart
      const r = i === 0 ? 0 : 34 + 22 * Math.sqrt(i);
      const a = i * 2.39996;
      const x = ax + Math.cos(a) * r * 1.7;
      const y = ay + Math.sin(a) * r;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `pin${l.tour3d ? ' pin--3d' : ''}${l.id === selected ? ' is-on' : ''}`;
      b.style.left = `${x / 10}%`;
      b.style.top = `${y / 7}%`;
      b.dataset.id = l.id;
      b.textContent = l.mode === 'short' ? euro(l.price) : priceShort(l.price, l.mode);
      b.setAttribute('aria-label', `${l.title}, ${priceText(l.price, l.mode)}`);
      b.addEventListener('click', () => select(l.id, true));
      pins.append(b);
    });
    if (ls.length > MAX) {
      // cluster pin: narrows the search to this area
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pin pin--more';
      b.style.left = `${ax / 10}%`;
      b.style.top = `${(ay + 96) / 7}%`;
      b.textContent = t('+{n} in {area}', { n: ls.length - MAX, area: t(area) });
      b.addEventListener('click', () => set({ where: `${city}|${area}` }));
      pins.append(b);
    }
  });
  const ul = $('#map-list');
  ul.innerHTML = items.length ? items.map((l) => `
    <li class="mrow${l.id === selected ? ' is-on' : ''}" data-id="${esc(l.id)}" tabindex="0">
      <img src="${esc(l.images[0])}" alt="" width="96" height="72" loading="lazy">
      <div>
        <h4>${esc(l.title)}</h4>
        <p>${esc(t(l.area))} · ${bedsText(l.bedrooms)} · ${l.size} m² · ★ ${l.rating.toFixed(1)}</p>
        <strong>${priceText(l.price, l.mode)}</strong>${l.tour3d ? ` <span class="label" style="display:inline;color:var(--gold-lo)">· ${t('3D tour')}</span>` : ''}
      </div>
    </li>`).join('') : `<li class="empty">${t('No matching properties in {city} for these filters.', { city: esc(t(city)) })}</li>`;
  ul.querySelectorAll('.mrow').forEach((li) => {
    const go = () => {
      const l = items.find((x) => x.id === li.dataset.id);
      if (selected === l.id) initMap.onOpen?.(l);
      else select(l.id, false);
    };
    li.addEventListener('click', go);
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    li.addEventListener('mouseenter', () => pins.querySelector(`[data-id="${CSS.escape(li.dataset.id)}"]`)?.classList.add('is-on'));
    li.addEventListener('mouseleave', () => li.dataset.id !== selected && pins.querySelector(`[data-id="${CSS.escape(li.dataset.id)}"]`)?.classList.remove('is-on'));
  });
  return items.length;
}

function select(id, scroll) {
  selected = id;
  document.querySelectorAll('.pin, .mrow').forEach((el) => el.classList.toggle('is-on', el.dataset.id === id));
  if (scroll) document.querySelector(`.mrow[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
