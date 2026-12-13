// Apartment page: fills the wireframe layout from listings.json.
// Laravel passes the slug on #apt[data-listing]; the static preview uses #slug.
import { initNav, note } from './nav.js';
import { url } from './routes.js';
import { prefersReducedMotion } from './env.js';
import { bedsText, esc, priceText } from './state.js';
import { card } from './list.js';
import { LANG, localize, t, tn } from './i18n.js';
// [MISSING: each listing's real Airbnb URL — set `airbnbUrl` in listings.json; until then this opens Airbnb search for the listing's city]
const airbnbUrl = (l) => l.airbnbUrl || `https://www.airbnb.com/s/${encodeURIComponent(`${l.city}, North Macedonia`)}/homes`;
const AIRBNB_ICO = '<svg class="abnb" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-1.2 0-2 .9-2.8 2.6C7.6 9 5 14.3 4.5 15.6 3.6 18 5.2 20.5 7.6 20.5c1.6 0 3-1 4.4-2.6 1.4 1.6 2.8 2.6 4.4 2.6 2.4 0 4-2.5 3.1-4.9-.5-1.3-3.1-6.6-4.7-10C14 3.9 13.2 3 12 3zm0 13.6c-1.3-1.6-2.2-3.2-2.2-4.4 0-1.3.9-2.1 2.2-2.1s2.2.8 2.2 2.1c0 1.2-.9 2.8-2.2 4.4z"/></svg>';
import { createTour } from './tour.js';

const $ = (s) => document.querySelector(s);
initNav();

const MODE = { short: t('Short stay'), long: t('Long-term rental'), buy: t('For sale') };
const ord = (n) => LANG === 'mk' ? `${n}.` : `${n}${['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th'}`;

async function boot() {
  const [{ listings: raw }, { units }] = await Promise.all(['listings', 'units'].map((n) => fetch(`/data/${n}.json`).then((r) => r.json())));
  const listings = localize(raw);
  const slug = $('#apt').dataset.listing || decodeURIComponent(location.hash.slice(1));
  const l = listings.find((x) => x.id === slug) || listings.find((x) => x.tour3d && x.bedrooms === 2 && x.mode === 'short') || listings[0];
  const unit = l.building ? units.find((u) => u.building === l.building && u.id === l.unit) : null;
  const where = l.area === l.city ? t(l.city) : `${t(l.city)}, ${t(l.area)}`;

  document.title = `${l.title} · REM Real Estate`;
  $('#apt-title').textContent = l.title;
  $('#apt-sub').textContent = `★ ${l.rating.toFixed(1)} · ${tn(l.reviews, '{n} review', '{n} reviews')} · ${where} · ${t('Managed by REM')}`;
  $('#apt-rev-t').textContent = `★ ${l.rating.toFixed(1)} · ${tn(l.reviews, '{n} review', '{n} reviews')}`;
  $('#apt-allrev').textContent = t('Show all {n} reviews', { n: l.reviews });
  $('#apt-rating').textContent = `★ ${l.rating.toFixed(1)} · ${tn(l.reviews, '{n} review', '{n} reviews')}`;
  $('#apt-price').textContent = priceText(l.price, l.mode);
  $('#apt-loc').textContent = t('{where}. Exact address shared after booking. [VERIFY]', { where });
  $('#apt-about').textContent = `[Placeholder] ${t('{mode} in {where}', { mode: MODE[l.mode], where })}: ${bedsText(l.bedrooms).toLowerCase()}, ${l.size} m²${unit ? t(' on the {floor} floor', { floor: ord(unit.floor) }) : ''}. ${t('Professionally cleaned and looked after by the REM team.')}`;

  // gallery (listing photos + extra interiors to fill the grid)
  const pics = [...new Set([...l.images, '/assets/images/stock/bathroom.webp', '/assets/images/stock/kitchen-bright.webp', '/assets/images/stock/dining.webp'])];
  document.querySelectorAll('#apt-gallery img').forEach((img, i) => { img.src = pics[i % pics.length]; img.alt = i ? `${l.title}, photo ${i + 1}` : l.alt || l.title; });
  $('#apt-all').textContent = t('Show all {n} photos', { n: pics.length });
  $('#apt-all').addEventListener('click', () => {
    $('#apt-lightbox-grid').innerHTML = pics.map((p, i) => `<img src="${esc(p)}" alt="${esc(l.title)}, ${t('photo {n}', { n: i + 1 })}" loading="lazy">`).join('');
    $('#apt-lightbox').showModal();
  });

  // tags + key facts
  const tags = [...(l.furnished ? ['Furnished'] : []), ...(l.selfCheckin ? ['Self check-in'] : []), 'Wi-Fi', ...(l.balcony ? ['Balcony'] : []), ...(l.parking ? ['Parking'] : []), ...(l.petFriendly ? ['Pet friendly'] : []), 'Air conditioning'];
  $('#apt-tags').innerHTML = tags.map((x) => `<li>${esc(t(x))}</li>`).join('');
  const facts = [[l.bedrooms || t('Studio'), t(l.bedrooms === 1 ? 'bedroom' : 'bedrooms')], [1, t('bathroom')], [`${l.size} m²`, t('size')], [unit ? ord(unit.floor) : '—', t('floor')], [l.guests, t('guests max')]];
  $('#apt-facts').innerHTML = facts.map(([v, k]) => `<li><b>${esc(v)}</b><span>${k}</span></li>`).join('');

  // booking card by mode
  const about = `${l.title} (${priceText(l.price, l.mode)})`;
  const book = (extra = '') => url(`/book-a-call?i=seeker&about=${encodeURIComponent(about + extra)}`);
  const d1 = $('#apt-d1');
  const d2 = $('#apt-d2');
  d1.min = d2.min = new Date().toISOString().slice(0, 10);
  if (l.mode !== 'short') {
    $('#apt-d1-l').textContent = t(l.mode === 'long' ? 'Move-in' : 'Viewing from');
    d2.closest('label').hidden = true;
    d1.closest('label').style.gridColumn = '1 / -1';
    $('#apt-reserve').textContent = t(l.mode === 'long' ? 'Apply to rent' : 'Make an enquiry');
  }
  const syncBook = () => {
    const dates = d1.value ? `, ${d1.value}${d2.value && l.mode === 'short' ? ` to ${d2.value}` : ''}` : '';
    $('#apt-reserve').href = book(`${dates}, ${$('#apt-guests').value} guests`);
    $('#apt-viewing').href = book(', viewing request');
  };
  const ab = $('#apt-airbnb'); if (ab) ab.href = airbnbUrl(l);
  [d1, d2, $('#apt-guests')].forEach((el) => el.addEventListener('change', syncBook));
  syncBook();

  // save + share
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem('rem:saved') || '[]')); } catch { /* blocked */ }
  const save = $('#apt-save');
  const paint = () => { save.setAttribute('aria-pressed', String(saved.has(l.id))); save.textContent = saved.has(l.id) ? t('♥ Saved') : t('♡ Save'); };
  save.addEventListener('click', () => {
    saved.has(l.id) ? saved.delete(l.id) : saved.add(l.id);
    try { localStorage.setItem('rem:saved', JSON.stringify([...saved])); } catch { /* ignore */ }
    paint();
  });
  paint();
  $('#apt-share').addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({ title: l.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); note(t('Link copied')); }
    } catch { /* cancelled */ }
  });
  $('#apt-allrev').addEventListener('click', () => note('[MISSING: full reviews feed]'));

  // 3D tour
  const tourBtn = $('#apt-tour');
  if (unit) {
    const tour = createTour({ reducedMotion: prefersReducedMotion() });
    tourBtn.addEventListener('click', () => tour.open(unit, l));
  } else {
    tourBtn.hidden = true;
  }

  // similar places: same mode, same city first
  const sim = listings.filter((x) => x.id !== l.id && x.mode === l.mode).sort((a, b) => (b.city === l.city) - (a.city === l.city) || b.rating - a.rating).slice(0, 4);
  const ul = $('#apt-similar');
  ul.innerHTML = sim.map((x, i) => card(x, i)).join('');
  ul.querySelectorAll('.card__tour, .card__dots').forEach((el) => el.remove());
}

boot().catch((e) => console.error('[REM] apartment failed', e));
window.addEventListener('hashchange', () => location.reload());
