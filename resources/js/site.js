// REM · shared script for Home, For owners, Services, service pages,
// Investors, About, Book a call and Thank you.
import { initNav } from './nav.js';
import { url } from './routes.js';
import { LOCALE, formatEuro, localize, t } from './i18n.js';
import { bedsText, esc, priceText } from './state.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = (n) => formatEuro(n);

// Sample average rates for the estimate. [VERIFY with REM's real portfolio data]
const RATES = {
  Skopje: { night: 55, month: 550 },
  Ohrid: { night: 65, month: 450 },
  Bitola: { night: 40, month: 350 }
};


// "← Back" goes back in history when the visitor came from this site
function initBack() {
  // the Back bar sticks under the header
  const hdr = document.querySelector('.header');
  const setH = () => hdr && document.documentElement.style.setProperty('--hdr', hdr.offsetHeight + 'px');
  setH(); addEventListener('resize', setH);
  $$('[data-back]').forEach((a) => a.addEventListener('click', (e) => {
    if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) {
      e.preventDefault();
      history.back();
    }
  }));
}

// ---------------------------------------------------------------- data
let dataP;
const data = () => (dataP ||= Promise.all(['listings', 'units', 'buildings'].map((n) =>
  fetch(`/data/${n}.json`).then((r) => r.json()))));

// ---------------------------------------------------------------- home: listings preview
async function initMiniListings() {
  const box = $('#home-listings');
  try {
    const listings = localize((await data())[0].listings);
    // two cards only, each with a different photo
    const pick = [];
    for (const l of [...listings].sort((a, b) => b.rating - a.rating)) {
      if (pick.length === 2) break;
      if (!pick.some((x) => x.images[0] === l.images[0])) pick.push(l);
    }
    box.innerHTML = pick.map((l) => `<a class="mini" href="${url(`/apartments/${l.id}`)}">
      <img src="${esc(l.images[0])}" alt="${esc(l.alt || l.title)}" loading="lazy" width="400" height="250">
      <div><b>${esc(l.title)}</b><span>${esc(t(l.city))} · ${bedsText(l.bedrooms)} · ${l.size} m² · ★ ${l.rating.toFixed(1)}</span><strong>${priceText(l.price, l.mode)}</strong></div></a>`).join('');
  } catch (e) {
    console.error('[REM] listings preview', e);
    box.innerHTML = `<p class="muted">${t('Listings are loading slowly.')} <a href="${url('/find-a-property')}">${t('See all properties')}</a></p>`;
  }
}


// ---------------------------------------------------------------- calculators
function initCalc(form) {
  const get = (k) => form.querySelector(`[data-c="${k}"]`);
  const out = (k) => form.querySelector(`[data-o="${k}"]`);
  let mode = 'short';
  form.querySelectorAll('[data-c-mode]').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.cMode;
    form.querySelectorAll('[data-c-mode]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    if (mode === 'long' && get('occ')) get('occ').value = 92;
    calc();
  }));
  const calc = () => {
    const occ = Number(get('occ').value) / 100;
    out('occ').textContent = `${Math.round(occ * 100)}%`;
    if (form.dataset.calc === 'mini') {
      out('month').textContent = eur(Number(get('rate').value || 0) * 30 * occ * 0.7);
      return;
    }
    const r = RATES[get('city').value];
    // short: owner keeps 70% of bookings; long: rent minus the €50 management fee
    const month = mode === 'short' ? r.night * 30 * occ * 0.7 : r.month * occ - 50;
    const cost = Number(get('buy').value || 0) + Number(get('furnish').value || 0);
    out('month').textContent = eur(month);
    out('yield').textContent = cost ? `${((month * 12 / cost) * 100).toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %` : '— %';
    out('payback').textContent = cost && month > 0 ? t('{n} years', { n: (cost / (month * 12)).toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }) : t('— years');
  };
  form.addEventListener('input', calc);
  calc();
}

// ---------------------------------------------------------------- book a call
function initInquiry() {
  const form = $('#inquiry');
  const q = new URLSearchParams(location.search);
  const role = { owner: 'owner', seeker: 'seeker', investor: 'investor' }[q.get('i')];
  if (role) form.querySelector(`[name="role"][value="${role}"]`).checked = true;
  // Show only the fields that fit the person: owner, seeker or investor.
  const MSG = { owner: t('Anything about the property we should know'), seeker: t('Dates, area, anything that matters to you'), investor: t('Your goals, questions about returns or projects') };
  const applyRole = () => {
    const r = form.querySelector('[name="role"]:checked')?.value || 'owner';
    form.querySelectorAll('.form__role').forEach((box) => {
      const on = box.dataset.for === r;
      box.hidden = !on;
      box.querySelectorAll('input, select, textarea').forEach((el) => { el.disabled = !on; });
    });
    form.querySelector('[name="message"]').placeholder = MSG[r];
  };
  const LOOK = { short: [t('Budget (€ per night)'), t('Check-in date'), t('e.g. 55')], long: [t('Budget (€ per month)'), t('Move-in date'), t('e.g. 600')], buy: [t('Budget (€ total)'), t('Viewing from'), t('e.g. 120000')] };
  const applyLook = () => {
    const k = form.querySelector('[name="looking"]:checked')?.value || 'long';
    form.querySelector('[data-budget-label]').textContent = LOOK[k][0];
    form.querySelector('[data-date-label]').textContent = LOOK[k][1];
    form.querySelector('[name="budget"]').placeholder = LOOK[k][2];
  };
  form.querySelectorAll('[name="role"]').forEach((el) => el.addEventListener('change', applyRole));
  form.querySelectorAll('[name="looking"]').forEach((el) => el.addEventListener('change', applyLook));
  if (!form.querySelector('[name="looking"]:checked')) form.querySelector('[name="looking"][value="long"]').checked = true;
  applyRole();
  applyLook();
  const svc = q.get('service');
  if (svc) { const c = form.querySelector(`[name="services[]"][value="${CSS.escape(svc)}"]`); if (c) c.checked = true; }
  const about = q.get('about');
  if (about) {
    form.querySelector('[name="about"]').value = about;
    form.querySelector('[name="message"]').value = `${t('About:')} ${about}${q.get('plan') ? ` (${t('plan:')} ${q.get('plan')})` : ''}\n`;
  } else if (q.get('plan')) {
    form.querySelector('[name="message"]').value = `${t('Cleaning subscription: {plan} plan', { plan: t(q.get('plan')) })}\n`;
  }
  const err = $('#form-err');
  form.addEventListener('submit', (e) => {
    const bad = [...form.querySelectorAll('[required]:not(:disabled)')].filter((el) => (el.type === 'checkbox' ? !el.checked : !el.value.trim() || (el.type === 'email' && !el.checkValidity())));
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('is-bad'));
    bad.forEach((el) => el.closest('.field')?.classList.add('is-bad'));
    if (bad.length) {
      e.preventDefault();
      err.hidden = false;
      err.textContent = bad.some((el) => el.name === 'consent') && bad.length === 1
        ? t('Please tick the box so we can contact you.')
        : t('Please add your name, a valid email and tick the consent box.');
      bad[0].focus();
      return;
    }
    // Static preview has no server: go straight to the thank-you page.
    if (document.body.dataset.preview !== undefined) {
      e.preventDefault();
      location.href = url('/thank-you');
    }
  });
}

// ---------------------------------------------------------------- boot (last, after every const above exists)
initNav();
initBack();
if ($('#home-listings')) initMiniListings();
$$('[data-calc]').forEach(initCalc);
if ($('#inquiry')) initInquiry();
