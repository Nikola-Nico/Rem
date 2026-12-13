// List view: 4-column cards, sort, pagination, saved hearts.
import { url } from './routes.js';
import { t } from './i18n.js';
import { MODES, PAGE_SIZE, bedsText, esc, matchListing, priceText, set, sortListings, state } from './state.js';

const $ = (s) => document.querySelector(s);
const ONE = { short: t('short stay'), long: t('home to rent'), buy: t('home for sale') };
const TAG = { short: t('Short stay'), long: t('Long-term'), buy: t('For sale') };
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';

let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem('rem:saved') || '[]')); } catch { /* storage blocked */ }
const persist = () => { try { localStorage.setItem('rem:saved', JSON.stringify([...saved])); } catch { /* ignore */ } };

export function filtered(listings) {
  return sortListings(listings.filter(matchListing));
}

export function countText(n, city) {
  const m = MODES[state.mode];
  const place = city && !state.where ? t(city) : state.where ? state.where.split('|').reverse().map((p) => t(p)).join(', ') : t('Skopje, Ohrid and Bitola');
  return t('<strong>{n}</strong> {what} in {place}', { n, what: n === 1 ? ONE[state.mode] : m.noun, place: esc(place) });
}

export function renderList(listings, { onTour }) {
  const all = filtered(listings);
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  if (state.page > pages) state.page = pages;
  const items = all.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);

  const ul = $('#cards');
  ul.innerHTML = items.map((l, i) => card(l, i)).join('');
  $('#list-empty').hidden = all.length > 0;

  ul.querySelectorAll('.card').forEach((li) => {
    const l = listings.find((x) => x.id === li.dataset.id);
    const img = li.querySelector('.card__media img');
    li.querySelectorAll('.card__dots button').forEach((d, k) => d.addEventListener('click', () => {
      img.src = l.images[k];
      li.querySelectorAll('.card__dots button').forEach((x, j) => x.setAttribute('aria-current', String(j === k)));
    }));
    li.querySelector('.card__heart').addEventListener('click', (e) => {
      const b = e.currentTarget;
      saved.has(l.id) ? saved.delete(l.id) : saved.add(l.id);
      persist();
      b.setAttribute('aria-pressed', String(saved.has(l.id)));
    });
    li.querySelector('.card__tour')?.addEventListener('click', () => onTour(l));
  });

  renderPager(pages);
  return all.length;
}

// [MISSING: each listing's real Airbnb URL — set `airbnbUrl` in listings.json; until then this opens Airbnb search for the listing's city]
const airbnbUrl = (l) => l.airbnbUrl || `https://www.airbnb.com/s/${encodeURIComponent(`${l.city}, North Macedonia`)}/homes`;
const AIRBNB_ICO = '<svg class="abnb" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-1.2 0-2 .9-2.8 2.6C7.6 9 5 14.3 4.5 15.6 3.6 18 5.2 20.5 7.6 20.5c1.6 0 3-1 4.4-2.6 1.4 1.6 2.8 2.6 4.4 2.6 2.4 0 4-2.5 3.1-4.9-.5-1.3-3.1-6.6-4.7-10C14 3.9 13.2 3 12 3zm0 13.6c-1.3-1.6-2.2-3.2-2.2-4.4 0-1.3.9-2.1 2.2-2.1s2.2.8 2.2 2.1c0 1.2-.9 2.8-2.2 4.4z"/></svg>';

export function card(l, i) {
  const tag = l.tour3d ? `<span class="card__tag card__tag--3d">${t('3D tour')}</span>` : `<span class="card__tag">${TAG[l.mode]}</span>`;
  const dots = l.images.slice(0, 4).map((_, k) => `<button type="button" aria-label="${t('Photo {n} of {total}', { n: k + 1, total: Math.min(4, l.images.length) })}" aria-current="${k === 0}"></button>`).join('');
  const feats = l.features.length ? l.features.join(' · ') : t('Unfurnished');
  const meta = [l.area === l.city ? t(l.city) : `${t(l.area)}, ${t(l.city)}`, bedsText(l.bedrooms), `${l.size} m²`];
  if (l.mode === 'short') meta.push(t('{n} guests', { n: l.guests }));
  const [amount, per] = priceText(l.price, l.mode).split(' / ');
  return `<li class="card" data-id="${esc(l.id)}" style="animation-delay:${Math.min(i, 8) * 40}ms">
    <div class="card__media">
      <img src="${esc(l.images[0])}" alt="${esc(l.alt || l.title)}" width="400" height="300" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async">
      ${tag}
      <button type="button" class="card__heart" aria-label="${t('Save {title}', { title: esc(l.title) })}" aria-pressed="${saved.has(l.id)}">${HEART}</button>
      <div class="card__dots">${dots}</div>
      ${l.tour3d ? `<button type="button" class="card__tour">${t('▶ Step inside')}</button>` : ''}
    </div>
    <div class="card__body">
      <div class="card__row">
        <h3 class="card__t"><a href="${url(`/apartments/${l.id}`)}">${esc(l.title)}</a></h3>
        <span class="card__rating" aria-label="${t('Rated {r} from {n} reviews', { r: l.rating, n: l.reviews })}">★ ${l.rating.toFixed(1)} <span style="color:var(--ink-40)">(${l.reviews})</span></span>
      </div>
      <p class="card__m">${meta.map(esc).join(' · ')}</p>
      <p class="card__f">${esc(feats)}</p>
      <div class="card__foot"><p class="card__p"><strong>${amount}</strong>${per ? ` / ${t(per)}` : ''}</p><a class="card__abnb" href="${esc(airbnbUrl(l))}" target="_blank" rel="noopener" aria-label="${t('View {title} on Airbnb (opens in a new tab)', { title: esc(l.title) })}">${AIRBNB_ICO}Airbnb ↗</a></div>
    </div>
  </li>`;
}

function renderPager(pages) {
  const nav = $('#pager');
  if (pages <= 1) { nav.innerHTML = ''; return; }
  const p = state.page;
  const nums = new Set([1, pages, p - 1, p, p + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...nums].sort((a, b) => a - b);
  let html = `<button type="button" data-p="${p - 1}" ${p === 1 ? 'disabled' : ''}>${t('← Previous')}</button>`;
  sorted.forEach((n, i) => {
    if (i && n - sorted[i - 1] > 1) html += '<span aria-hidden="true">…</span>';
    html += `<button type="button" data-p="${n}" ${n === p ? 'aria-current="page"' : ''} aria-label="${t('Page {n}', { n })}">${n}</button>`;
  });
  html += `<button type="button" data-p="${p + 1}" ${p === pages ? 'disabled' : ''}>${t('Next →')}</button>`;
  nav.innerHTML = html;
  nav.querySelectorAll('button[data-p]').forEach((b) => b.addEventListener('click', () => {
    set({ page: Number(b.dataset.p) });
    document.querySelector('.toolbar').scrollIntoView({ behavior: 'smooth' });
  }));
}
