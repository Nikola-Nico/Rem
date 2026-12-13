// REM Invest: a standalone private portal (sent to investors after a call).
// Investment plan with a hard 100% budget and a project pick per category,
// dashboard, projects, analytics and profile privacy. Confirmed money is
// reserved, then locked by REM on the admin page until the project finishes.
// The plan is saved on the server (Laravel), where REM Admin sees it.
import { CATEGORIES, setProjects, projectById, activeProjects, projectsFor, lockedSum as sumOf } from './shared/store.js';
import { api, poll } from './shared/api.js';
import { initLux } from './shared/lux.js';
import { ask, done } from './shared/popup.js';
import { LOCALE, formatDate, formatEuro, t, tn } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = (n) => formatEuro(n);
// category names and project places come in English
const place = (p) => String(p || '').split(', ').map((x) => t(x)).join(', ');
const pct = (n) => { const v = (Math.round(n * 10) / 10).toFixed(1); return `${n > 0 ? '+' : ''}${LOCALE === 'mk-MK' ? v.replace('.', ',') : v}%`; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (n) => `/img/${n}.webp`;
const LOCK_ICO = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

// ---------------------------------------------------------------- state
// The investor's state comes from the server, in the shape:
// { id, name, capital, privacy, changeRequest, confirmedAt,
//   alloc:  { cat: { on, pct, project } }            the plan being edited
//   locked: { cat: { amount, project, status } } }   confirmed money: 'pending'
// is reserved and waiting for REM, 'locked' was locked by REM on the admin page.
// Either way it cannot be reused until the project finishes or REM releases it.
let S;
function readState(state) {
  const s = { ...state, locked: state.locked && typeof state.locked === 'object' ? state.locked : {} };
  s.alloc = { ...(state.alloc || {}) };
  for (const c of CATEGORIES) s.alloc[c.id] = { on: false, pct: 0, project: null, ...(s.alloc[c.id] || {}) };
  return s;
}
S = readState(window.REM.state);

// Edits are sent to the server a moment after the last change.
let saveTimer = null;
const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 400); };
async function flush() {
  clearTimeout(saveTimer);
  saveTimer = null;
  try {
    const r = await api('PATCH', '/invest/api/me', { name: S.name, privacy: S.privacy, alloc: S.alloc });
    setProjects(r.projects);
  } catch (e) {
    if (signedOut(e)) return;
    budgetAlert(e.message, t('Not saved.'));
    await refresh(true);
  }
}
// the session ended (signed out in another tab, or expired): back to sign in
const signedOut = (e) => { if (e.status !== 401) return false; location.assign('/invest/login'); return true; };
// Picks up what REM did on the admin page (locked the plan, finished a project).
function apply(r) { setProjects(r.projects); S = readState(r.state); paintAll(); }
async function refresh(force) {
  if (!force && saveTimer) return;
  try { apply(await api('GET', '/invest/api/me')); } catch (e) { signedOut(e); /* offline: try again on the next tick */ }
}
const editing = () => saveTimer || $('#inv-dlg').open || document.querySelector('dialog.pop[open]')
  || (document.activeElement?.matches?.('input, select') && document.activeElement.closest('#invest-app, .top'));

// Locked money is out of the plan editor; the sliders share out only the free money.
const isLocked = (id) => Boolean(S.locked[id]);
const lockedSum = () => sumOf(S);
const free = () => Math.max(0, S.capital - lockedSum());
const total = () => CATEGORIES.reduce((a, c) => a + (!isLocked(c.id) && S.alloc[c.id].on ? S.alloc[c.id].pct : 0), 0);
const roomFor = (id) => 100 - total() + (S.alloc[id].on ? S.alloc[id].pct : 0);
const amountOf = (id) => (isLocked(id) ? S.locked[id].amount : S.alloc[id].on ? (free() * S.alloc[id].pct) / 100 : 0);
const shareOf = (id) => (S.capital ? (amountOf(id) / S.capital) * 100 : 0);
const chosen = () => CATEGORIES.filter((c) => amountOf(c.id) > 0);
const projectOf = (id) => (isLocked(id) ? S.locked[id].project : S.alloc[id].project);
const anyLockedByRem = () => Object.values(S.locked).some((l) => l.status === 'locked');
function avgReturn() {
  const list = chosen();
  const w = list.reduce((a, c) => a + amountOf(c.id), 0);
  return w ? list.reduce((a, c) => a + c.ret * amountOf(c.id), 0) / w : 0;
}
// the chosen project must still be open; otherwise fall back to the first one
function ensureProject(id) {
  const list = projectsFor(id);
  if (!list.some((p) => p.id === S.alloc[id].project)) S.alloc[id].project = list[0]?.id || null;
}

// ---------------------------------------------------------------- alert
let alertTimer;
function budgetAlert(text, title = t('Budget reached.')) {
  const box = $('#inv-alert');
  $('#inv-alert-h').textContent = title;
  $('#inv-alert-t').textContent = text;
  box.hidden = false;
  box.classList.remove('is-in'); void box.offsetWidth; box.classList.add('is-in');
  clearTimeout(alertTimer);
  alertTimer = setTimeout(() => { box.hidden = true; }, 6000);
}

// Digits only: blocks letters, signs, dots and "e" as they are typed or pasted.
function digitsOnly(input, onBlocked) {
  input.addEventListener('beforeinput', (e) => {
    if (e.data && /\D/.test(e.data)) { e.preventDefault(); onBlocked?.(); }
  });
  input.addEventListener('input', () => {
    const clean = input.value.replace(/\D/g, '');
    if (clean !== input.value) { input.value = clean; onBlocked?.(); }
  });
}

// ---------------------------------------------------------------- plan
function renderCats() {
  $('#inv-cats').innerHTML = CATEGORIES.map((c) => `
          <li class="inv-cat" data-cat="${c.id}">
            <label class="inv-check"><input type="checkbox" data-c="on" aria-label="${t('Include {name}', { name: esc(t(c.name)) })}"><span aria-hidden="true"></span></label>
            <span class="inv-cat__t"><b>${esc(t(c.name))}</b><small>${t('Historical')} <em class="pos">${pct(c.ret)}</em></small></span>
            <div class="inv-cat__proj" data-c="proj">
              <label class="inv-sel"><span class="sr-only">${t('Project for {name}', { name: esc(t(c.name)) })}</span><select data-c="select"></select></label>
              <p class="inv-commit" data-c="commit" hidden></p>
            </div>
            <div class="inv-cat__ctl">
              <input type="range" min="0" max="100" step="1" data-c="range" aria-label="${t('{name} share, percent', { name: esc(t(c.name)) })}">
              <label class="inv-pct"><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" data-c="num" aria-label="${t('{name} share, type a percent (numbers only)', { name: esc(t(c.name)) })}"><span>%</span></label>
            </div>
            <b class="inv-cat__eur" data-c="eur">€0</b>
          </li>`).join('');

  $$('.inv-cat').forEach((li) => {
    const id = li.dataset.cat;
    const on = $('[data-c="on"]', li);
    const range = $('[data-c="range"]', li);
    const num = $('[data-c="num"]', li);
    const sel = $('[data-c="select"]', li);

    on.addEventListener('change', () => {
      if (isLocked(id)) { on.checked = true; return; }
      const a = S.alloc[id];
      if (on.checked) {
        if (!free()) { on.checked = false; budgetAlert(t('All of your capital is locked on projects. It comes back when a project finishes.'), t('Capital reserved.')); return; }
        const room = roomFor(id);
        if (room <= 0) { on.checked = false; budgetAlert(t('You have already shared out 100% of your free capital. Lower or untick another category first.')); return; }
        a.on = true; a.pct = Math.min(a.pct || 10, room);
        ensureProject(id);
      } else { a.on = false; }
      changed();
    });

    sel.addEventListener('change', () => { S.alloc[id].project = sel.value; changed(); });

    const setPct = (raw, typed) => {
      let v = Math.max(0, Math.min(100, Math.round(Number(raw) || 0)));
      const room = roomFor(id);
      if (v > room) {
        budgetAlert(t('This category can go up to {n}% at most, because the rest of your free capital is already allocated. Lower another category to free up budget.', { n: room }));
        v = room;
      }
      S.alloc[id].pct = v;
      changed(typed ? num : null);
      if (typed) num.value = v;
    };
    range.addEventListener('input', () => setPct(range.value, false));
    digitsOnly(num, () => budgetAlert(t('Only whole numbers from 0 to 100 can go in the percent box.'), t('Numbers only.')));
    // the slider follows the box while typing; the budget check runs on Enter or leaving the box
    num.addEventListener('input', () => {
      const v = Math.min(100, Number(num.value) || 0);
      range.value = v;
      range.style.setProperty('--fill', `${v}%`);
    });
    num.addEventListener('change', () => setPct(num.value, true));
    num.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); setPct(num.value, true); } });
  });
}

function paintPlan(skip) {
  const tot = total();
  const committed = lockedSum();
  const f = free();
  const full = tot >= 100 || !f;
  // once a plan is confirmed the whole table is locked; it opens again only for
  // money that comes back from a finished project (or after a plan change)
  const frozen = committed > 0 && !f;
  $('#inv-plan').classList.toggle('is-frozen', frozen);
  $('#inv-capital').disabled = true; // only REM sets the capital (Add funds on the admin page)
  $$('.inv-cat').forEach((li) => {
    const id = li.dataset.cat;
    const a = S.alloc[id];
    const on = $('[data-c="on"]', li);
    const range = $('[data-c="range"]', li);
    const num = $('[data-c="num"]', li);
    const sel = $('[data-c="select"]', li);
    const box = $('[data-c="commit"]', li);
    if (isLocked(id)) {
      // reserved or locked money: shown, but it cannot be moved
      const l = S.locked[id];
      const p = projectById(l.project);
      const sh = Math.round(shareOf(id));
      on.checked = true; on.disabled = true; on.title = t('Committed to a project');
      li.className = `inv-cat is-on is-locked is-${l.status}`;
      range.disabled = num.disabled = true;
      range.value = sh; if (num !== skip) num.value = sh;
      range.style.setProperty('--fill', `${sh}%`); range.style.setProperty('--cap', `${sh}%`);
      $('[data-c="eur"]', li).textContent = eur(l.amount);
      sel.parentElement.hidden = true;
      sel.disabled = true;
      box.hidden = false;
      box.innerHTML = `${LOCK_ICO}<span><b>${esc(p ? p.name : t('REM project'))}</b><small>${t(l.status === 'locked' ? 'Accepted by REM, locked until the project finishes' : 'Invest plan pending to be accepted')}</small></span>`;
      return;
    }
    li.className = 'inv-cat';
    box.hidden = true;
    sel.parentElement.hidden = false;
    if (a.on) ensureProject(id);
    const list = projectsFor(id);
    sel.innerHTML = list.length
      ? list.map((p) => `<option value="${p.id}"${p.id === a.project ? ' selected' : ''}>${esc(p.name)} · ${esc(place(p.place))} · ${t('target {pct}', { pct: pct(p.target) })}</option>`).join('')
      : `<option value="">${t('No open project right now')}</option>`;
    sel.disabled = frozen || !a.on || !list.length;
    on.checked = a.on;
    li.classList.toggle('is-on', a.on);
    // the rest of the options are blocked once the budget is used up
    const blocked = full && !a.on;
    li.classList.toggle('is-blocked', blocked);
    li.classList.toggle('is-frozen', frozen);
    on.disabled = blocked || frozen;
    on.title = frozen ? t('Your plan is locked') : blocked ? t('Budget is full') : '';
    range.disabled = num.disabled = frozen || !a.on;
    range.value = a.on ? a.pct : 0;
    if (num !== skip) num.value = a.on ? a.pct : 0;
    range.style.setProperty('--fill', `${a.on ? a.pct : 0}%`);
    range.style.setProperty('--cap', `${a.on ? roomFor(id) : 0}%`);
    $('[data-c="eur"]', li).textContent = eur(a.on ? (f * a.pct) / 100 : 0);
  });
  $('[data-inv="freehead"]').hidden = !committed;
  $('[data-inv="freehead"]').innerHTML = frozen
    ? `${LOCK_ICO}<span><b>${t('Your investment plan is locked.')}</b> ${t('{amount} is committed to the projects below.', { amount: eur(committed) })} ${t(Object.values(S.locked).some((l) => l.status === 'pending') ? 'Invest plan pending to be accepted.' : 'Accepted by REM.')}</span>`
    : `${LOCK_ICO}<span>${t('<b>{amount}</b> is committed to projects. You are sharing out your free capital of <b>{free}</b>.', { amount: eur(committed), free: eur(f) })}</span>`;
  $$('[data-inv="total"]').forEach((e) => { e.textContent = `${tot}% / 100%`; });
  $('[data-inv="totalbar"]').style.width = `${Math.min(tot, 100)}%`;
  $('#inv-total').classList.toggle('is-full', tot === 100);
  $('[data-inv="totalmsg"]').textContent = !f
    ? t(committed ? 'All of your capital is committed. It comes back when a project finishes.' : 'REM has not added capital to your account yet.')
    : tot === 100
      ? t('Ready to confirm. The other options are blocked.')
      : t('{n}% of your free capital ({amount}) is not allocated yet.', { n: 100 - tot, amount: eur((f * (100 - tot)) / 100) });
  const planned = (f * tot) / 100;
  $('[data-inv="committed"]').textContent = eur(committed);
  $('[data-inv="alloc"]').textContent = eur(planned);
  $('[data-inv="left"]').textContent = eur(f - planned);
  $('[data-inv="gain"]').textContent = eur(chosen().reduce((a, c) => a + amountOf(c.id) * c.ret / 100, 0));
  const missing = CATEGORIES.some((c) => !isLocked(c.id) && S.alloc[c.id].on && S.alloc[c.id].pct > 0 && !S.alloc[c.id].project);
  $('#inv-confirm').disabled = tot !== 100 || !f || missing;
  $('#inv-confirm').textContent = t(f ? (committed ? 'Confirm the new money' : 'Confirm the plan') : 'Plan confirmed');
  const pending = Object.values(S.locked).some((l) => l.status === 'pending');
  $('#inv-ok').hidden = !committed;
  paintChangeBar(committed);
  $('#inv-ok').textContent = S.changeRequest
    ? t('You asked REM to change your plan. REM will review it and contact you. Until then your money stays on its projects.')
    : pending
      ? t('Invest plan pending to be accepted. Your money is locked on the projects you chose until REM accepts the plan.')
      : t('✓ REM has accepted your plan. The money stays locked on its projects until they finish.');
}

function changed(skip) {
  save();
  paintPlan(skip);
  paintSummary();
}


// ---------------------------------------------------------------- dashboard + analytics
const bars = (list, all) => list.map((c) => {
  const sel = amountOf(c.id) > 0;
  return `<li class="${sel ? 'is-sel' : ''}"><span class="inv-bars__l"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${c.ico}</svg>${esc(t(all ? c.name : c.short))}${all && sel ? ` <small>${t(isLocked(c.id) ? '{n}% of your capital, committed' : '{n}% of your capital', { n: Math.round(shareOf(c.id)) })}</small>` : ''}</span><b class="pos">${pct(c.ret)}</b><span class="inv-bars__b"><i style="width:${(c.ret / 35) * 100}%"></i></span></li>`;
}).join('');

// ---------------------------------------------------------------- my results
// Everything on the dashboard and in Projects comes from this investor's own
// money: commitments (S.locked), payouts from finished projects (S.payouts)
// and their own history (S.activity), all from the server.
const fmtDate = (d) => formatDate(d);
const catOf = (id) => CATEGORIES.find((c) => c.id === id);
// one row per project the investor has money in: { project, cat, amount, status }
const myActive = () => Object.entries(S.locked)
  .map(([cat, l]) => ({ ...l, cat, p: projectById(l.project) }))
  .filter((r) => r.p)
  .sort((a, b) => b.amount - a.amount);
const myRealized = () => (S.payouts || []).map((r) => ({ ...r, p: projectById(r.project) })).filter((r) => r.p);
const expectedGain = (r) => Math.round((r.amount * (r.p.target || 0)) / 100);
function expectedReturn() {
  const rows = myActive();
  const w = rows.reduce((a, r) => a + r.amount, 0);
  return w ? rows.reduce((a, r) => a + (r.p.target || 0) * r.amount, 0) / w : 0;
}
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function paintSummary() {
  const avg = avgReturn();
  const act = myActive();
  const done = myRealized();
  const invested = lockedSum();
  const profit = done.reduce((a, r) => a + r.gain, 0);
  const paidIn = done.reduce((a, r) => a + r.amount, 0);
  const cats = new Set(act.map((r) => r.cat));
  const set = (k, v) => $$(`[data-d="${k}"]`).forEach((e) => { e.textContent = v; });

  $$('[data-inv="capital"]').forEach((e) => { e.textContent = eur(S.capital || 0); });
  $$('[data-inv="avg"]').forEach((e) => { e.textContent = pct(avg); });
  set('invested', eur(invested));
  set('free', eur(free()));
  set('expected', act.length ? pct(expectedReturn()) : '–');
  set('active', act.length);
  set('active-s', act.length ? t('{amount} in projects, {approved} approved', { amount: eur(invested), approved: eur(act.filter((r) => r.status === 'locked').reduce((a, r) => a + r.amount, 0)) }) : t('No money in projects yet'));
  set('realized', done.length);
  set('realized-s', done.length ? t('{amount} paid back to you', { amount: eur(paidIn + profit) }) : t('None finished yet'));
  set('cats', cats.size);
  set('cats-s', cats.size ? [...cats].map((c) => t(catOf(c)?.short || c)).join(', ') : t('Confirm a plan to invest'));
  set('profit', eur(profit));
  set('profit-s', paidIn ? t('{pct} on {amount} invested', { pct: pct((profit / paidIn) * 100), amount: eur(paidIn) }) : t('Profit shows when a project finishes'));
  set('open', activeProjects().length);

  // my money by category, with the expected return of the project it is in
  const max = Math.max(1, ...act.map((r) => r.p.target || 0));
  $('#dash-bars').innerHTML = act.length
    ? act.map((r) => {
      const c = catOf(r.cat);
      return `<li class="is-sel"><span class="inv-bars__l"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${c?.ico || ''}</svg>${esc(t(c?.short || r.cat))} <small>${t('{amount} in {project}', { amount: eur(r.amount), project: esc(r.p.name) })} · ${t(r.status === 'locked' ? 'approved' : 'waiting for approval')}</small></span><b class="pos">${pct(r.p.target)}</b><span class="inv-bars__b"><i style="width:${((r.p.target || 0) / max) * 100}%"></i></span></li>`;
    }).join('')
    : `<li class="muted">${t('You have no money in projects yet. Build and confirm your plan in <a href="#invest" class="link">Invest plan</a>.')}</li>`;

  $('#an-bars').innerHTML = bars(CATEGORIES, true);
  const dash = chosen();
  const top = [...dash].sort((a, b) => amountOf(b.id) - amountOf(a.id))[0];
  $('#an-mix').textContent = dash.length
    ? tn(dash.length, 'You spread {capital} over {n} category. The largest share is {top} at {share}%. Weighted by your plan, the historical average is {avg}. {committed} of it is committed to projects.', 'You spread {capital} over {n} categories. The largest share is {top} at {share}%. Weighted by your plan, the historical average is {avg}. {committed} of it is committed to projects.', { capital: eur(S.capital), top: t(top.name).toLowerCase(), share: Math.round(shareOf(top.id)), avg: pct(avg), committed: eur(lockedSum()) })
    : t('You have no categories in your plan yet.');
}

const ACT_ICO = {
  done: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  money: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>',
  ask: '<path d="M4 5h16v11H9l-5 4z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'
};
const ACT_TYPE = { opened: 'user', confirmed: 'lock', approved: 'done', funds: 'money', change: 'ask', withdrawn: 'ask', released: 'money', kept: 'lock', payout: 'done' };
function paintActivity() {
  const list = S.activity || [];
  $('#dash-act').innerHTML = list.length
    ? list.map((a) => `<li><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ACT_ICO[ACT_TYPE[a.type]] || ACT_ICO.done}</svg><span><b>${esc(a.title)}</b><small>${a.detail ? `${esc(a.detail)} · ` : ''}${fmtDate(a.at)}</small></span></li>`).join('')
    : `<li class="muted">${t('Nothing yet. Your plan, approvals and payouts will show here.')}</li>`;
}

// ---------------------------------------------------------------- projects
let seg = 'mine';
const SEG_NOTE = {
  mine: t('Projects your money is in now, with what you can expect at each project\'s target return.'),
  realized: t('Finished projects you were in, and what you got back.'),
  open: t('Every project open for new money. Pick them in your investment plan.')
};
const card = (p, head, facts, foot, extra = '') => `<li class="inv-proj">
            <figure><img src="${img(p.img)}" alt="" loading="lazy" width="800" height="533"></figure>
            <div class="inv-proj__b">
              <div class="inv-proj__h"><span class="tag">${esc(t(p.tag))}</span>${head}</div>
              <h3 class="h3">${esc(p.name)}</h3>
              <p class="muted">${esc(place(p.place))}</p>
              <dl class="is-mine">${facts.map(([k, d]) => `<div><dt>${k}</dt><dd>${d}</dd></div>`).join('')}</dl>
              ${foot}${extra}
              <button type="button" class="btn btn--ghost inv-wide" data-proj="${p.id}">${t('Project details')}</button>
            </div>
          </li>`;
const progress = (p) => `<div class="inv-prog"><span>${t('Progress')}</span><b>${p.progress}%</b><i><s style="width:${p.progress}%"></s></i></div>`;
const chip = (status) => (status === 'locked' ? `<span class="inv-chip is-locked">${t('Approved')}</span>` : `<span class="inv-chip">${t('Waiting for approval')}</span>`);
const empty = (html) => `<li class="inv-empty">${html}</li>`;

function paintProjects() {
  $('#inv-seg-note').textContent = SEG_NOTE[seg];
  let html = '';
  if (seg === 'mine') {
    const list = myActive();
    html = list.length
      ? list.map((r) => card(r.p, chip(r.status),
        [[t('My money'), eur(r.amount)], [t('Expected gain'), `<span class="pos">+${eur(expectedGain(r))}</span>`], [t('Target return'), `<span class="pos">${pct(r.p.target)}</span>`], [t('Expected back'), eur(r.amount + expectedGain(r))]],
        progress(r.p))).join('')
      : empty(t('You have no money in projects yet. Build and confirm your plan in <a href="#invest">Invest plan</a>.'));
  } else if (seg === 'realized') {
    const list = myRealized();
    html = list.length
      ? list.map((r) => card(r.p, `<span class="pos">${r.gain ? pct((r.gain / r.amount) * 100) : t('Returned')}</span>`,
        [[t('I invested'), eur(r.amount)], [t('Paid back'), eur(r.amount + r.gain)], [t('My profit'), `<span class="pos">+${eur(r.gain)}</span>`], [t('Finished'), fmtDate(r.paidAt)]],
        r.approved ? '' : `<p class="note">${t('This money was reserved but not yet approved when the project finished, so it was returned without a return.')}</p>`)).join('')
      : empty(t('None of your projects has finished yet. When one does, what you got back shows here.'));
  } else {
    const list = activeProjects();
    html = list.length
      ? list.map((p) => {
        const mine = myActive().find((r) => r.project === p.id);
        return card(p, `<span class="pos">${t('Target {pct}', { pct: pct(p.target) })}</span>`,
          [[t('Project size'), eur(p.invest)], [t('Estimated value'), eur(p.value)]],
          progress(p),
          mine ? `<p class="inv-mine">${LOCK_ICO}${t('My money here:')} <b>${eur(mine.amount)}</b></p>` : '');
      }).join('')
      : empty(t('No projects are open for new money right now.'));
  }
  $('#inv-projects').innerHTML = html;
}

function openProject(id) {
  const p = projectById(id);
  if (!p) return;
  const active = p.status === 'active';
  const cat = catOf(p.cat);
  const mine = myActive().find((r) => r.project === id);
  const paid = myRealized().filter((r) => r.project === id);
  const back = paid.reduce((a, r) => a + r.amount + r.gain, 0);
  const gain = paid.reduce((a, r) => a + r.gain, 0);
  const my = mine
    ? [[t('My money'), eur(mine.amount)], [t('Status'), t(mine.status === 'locked' ? 'Approved by REM, locked until it finishes' : 'Waiting for REM to approve')], [t('Expected gain'), `<span class="pos">+${eur(expectedGain(mine))}</span>`]]
    : paid.length
      ? [[t('I invested'), eur(back - gain)], [t('Paid back to me'), `${eur(back)} (+${eur(gain)})`], [t('Finished'), fmtDate(paid[0].paidAt)]]
      : [[t('My money'), t('Not in this project')]];
  const ret = ((p.value - p.invest) / p.invest) * 100;
  $('#inv-dlg-b').innerHTML = `
      <img class="inv-dlg__img" src="${img(p.img)}" alt="">
      <div class="inv-dlg__body">
        <p class="eyebrow">${esc(t(p.tag))} · ${t(active ? 'Active' : 'Realized')}</p>
        <h2 class="h2" id="inv-dlg-t">${esc(p.name)}</h2>
        <p class="muted">${esc(place(p.place))}</p>
        <dl class="inv-dlg__facts">
          ${my.map(([k, d]) => `<div><dt>${k}</dt><dd>${d}</dd></div>`).join('')}
          <div><dt>${t('Project size')}</dt><dd>${eur(p.invest)}</dd></div>
          <div><dt>${t(active ? 'Estimated value' : 'Sold for')}</dt><dd>${eur(p.value)}</dd></div>
          <div><dt>${t(active ? 'Target return' : 'Realized return')}</dt><dd class="pos">${pct(active ? p.target : ret)}</dd></div>
          <div><dt>${t(active ? 'Progress' : 'Duration')}</dt><dd>${active ? `${p.progress}%` : p.months ? t('{n} months', { n: p.months }) : t('Finished')}</dd></div>
          <div><dt>${t('Category')}</dt><dd>${esc(t(cat?.name || p.cat))} (${t('historical {pct}', { pct: pct(cat?.ret || 0) })})</dd></div>
        </dl>
        <p class="note">${t('[MISSING: project description, documents and timeline]')}</p>
        <p class="muted">${t('Questions about this project? Ask your REM advisor on your next call.')}</p>
      </div>`;
  $('#inv-dlg').showModal();
}

// ---------------------------------------------------------------- profile
function paintProfile() {
  const name = S.name.trim() || t('Investor');
  $('#inv-name').value = S.name;
  $$('[data-inv="name"]').forEach((e) => { e.textContent = name; });
  $$('[data-inv="first"]').forEach((e) => { e.textContent = name.split(/\s+/)[0]; });
  const vis = S.privacy === 'visible';
  $$('input[name="privacy"]').forEach((r) => { r.checked = r.value === S.privacy; r.closest('.inv-opt').classList.toggle('is-on', r.checked); });
  $$('[data-inv="badge"]').forEach((e) => { e.textContent = t(vis ? 'Visible investor' : 'Anonymous investor'); e.classList.toggle('is-vis', vis); });
  $$('[data-inv="seen"]').forEach((e) => { e.textContent = vis ? name : t('Anonymous investor #{n}', { n: String(S.id).replace('INV-', '') }); });
}

// ---------------------------------------------------------------- tabs (hash routing)
const TABS = ['invest', 'dashboard', 'projects', 'analytics', 'profile'];
function showTab(first) {
  $('#inv-alert').hidden = true;
  const k = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'invest';
  TABS.forEach((tab) => {
    $(`#p-${tab}`).hidden = tab !== k;
    const a = $(`#tab-${tab}`);
    a.setAttribute('aria-selected', String(tab === k));
    a.classList.toggle('is-on', tab === k);
  });
  if (!first) $('.inv-tabs').scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function paintAll() {
  $('#inv-capital').value = S.capital;
  paintPlan();
  paintSummary();
  paintProjects();
  paintProfile();
  paintActivity();
}

// ---------------------------------------------------------------- boot
const setHeaderH = () => document.documentElement.style.setProperty('--header-h', `${$('.top')?.offsetHeight || 0}px`);
setHeaderH();
window.addEventListener('resize', setHeaderH);
renderCats();
$('#inv-confirm').addEventListener('click', async () => {
  if (saveTimer) await flush();
  if (total() !== 100) { budgetAlert(t('Your plan has to add up to exactly 100% before you confirm it.')); return; }
  const f = free();
  const rows = CATEGORIES.filter((c) => !isLocked(c.id) && S.alloc[c.id].on && S.alloc[c.id].pct > 0).map((c) => {
    const p = projectById(S.alloc[c.id].project);
    return `<li><span>${esc(p ? p.name : t(c.name))}<small>${esc(t(c.name))} · ${S.alloc[c.id].pct}%</small></span><b>${eur((f * S.alloc[c.id].pct) / 100)}</b></li>`;
  }).join('');
  const ok = await ask({
    title: t('Do you want to confirm this investment plan?'),
    html: `<p>${t("Accept to confirm and lock your whole investment plan, or cancel to keep editing. Once accepted, this money is locked on these projects. It can't be used for anything else until the project finishes.")}</p><ul class="pop__list">${rows}</ul>`,
    yes: t('Accept'), no: t('Cancel')
  });
  if (!ok) return;
  try {
    apply(await api('POST', '/invest/api/me/confirm', { alloc: S.alloc }));
  } catch (e) {
    budgetAlert(e.message, t('Not confirmed.'));
    return;
  }
  done({
    kind: 'lock',
    title: t('Your plan is confirmed and locked'),
    html: `<p>${t('{amount} is now locked on the projects you chose. REM will review the plan and accept it.', { amount: eur(f) })}</p><span class="pop__status">${t('Invest plan pending to be accepted')}</span>`,
    ok: t('OK')
  });
});
// ---------------------------------------------------------------- change request
// Shown above the plan as soon as money is committed: ask REM to change the
// plan, or see (and withdraw) the request already sent.
function paintChangeBar(committed) {
  const bar = $('#inv-changebar');
  bar.hidden = !committed;
  if (!committed) return;
  bar.classList.toggle('is-sent', S.changeRequest);
  bar.innerHTML = S.changeRequest
    ? `<span><b>${t('Change requested.')}</b> ${t('REM will review it and contact you. Until then your money stays on its projects.')}${S.changeNote ? `<small>${t('Your message:')} “${esc(S.changeNote)}”</small>` : ''}</span>
       <button type="button" class="btn btn--ghost" data-change="withdraw">${t('Withdraw request')}</button>`
    : `<span><b>${t('Want to change your plan?')}</b> ${t('Ask REM to release it. If REM agrees, all your money is free again and you can build a new plan.')}</span>
       <button type="button" class="btn btn--navy" data-change="request">${t('Request a change')}</button>`;
}
$('#inv-changebar').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-change]');
  if (!b) return;
  if (b.dataset.change === 'withdraw') {
    if (!await ask({ title: t('Withdraw your change request?'), yes: t('Withdraw'), no: t('Keep it'), html: `<p>${t('Your plan stays as it is and REM no longer sees a request from you.')}</p>` })) return;
    try { apply(await api('DELETE', '/invest/api/me/change')); } catch (err) { if (!signedOut(err)) budgetAlert(err.message, t('Not withdrawn.')); return; }
    done({ title: t('Request withdrawn'), html: `<p>${t('Your plan stays as it is.')}</p>` });
    return;
  }
  const ok = await ask({
    title: t('Request a change to your plan?'),
    html: `<p>${t('REM will review your request. If REM releases the plan, all of your money is free again and you can build a new plan. Until then it stays on its projects.')}</p>
      <label class="field"><span>${t('What would you like to change? (optional)')}</span><textarea id="inv-change-note" maxlength="500" rows="4"></textarea></label>`,
    yes: t('Send request')
  });
  if (!ok) return;
  const note = document.querySelector('#inv-change-note')?.value.trim() || null;
  try {
    apply(await api('POST', '/invest/api/me/change', { note }));
  } catch (e) {
    if (!signedOut(e)) budgetAlert(e.message, t('Request not sent.'));
    return;
  }
  done({ title: t('Change requested'), html: `<p>${t('REM has your request and will contact you. Your money stays on its projects until REM releases the plan.')}</p>` });
});
$('#inv-alert-x').addEventListener('click', () => { $('#inv-alert').hidden = true; });
$$('[data-seg]').forEach((b) => b.addEventListener('click', () => {
  seg = b.dataset.seg;
  $$('[data-seg]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  paintProjects();
}));
$('#inv-projects').addEventListener('click', (e) => { const b = e.target.closest('[data-proj]'); if (b) openProject(b.dataset.proj); });
$('#inv-dlg').addEventListener('click', (e) => { if (e.target.id === 'inv-dlg') e.target.close(); });
$('#inv-name').addEventListener('input', (e) => { S.name = e.target.value; save(); paintProfile(); });
$$('input[name="privacy"]').forEach((r) => r.addEventListener('change', () => { S.privacy = r.value; save(); paintProfile(); }));
window.addEventListener('hashchange', () => showTab(false));
// REM locks plans and finishes projects on the admin page: pick that up live
poll(() => refresh(false), () => !editing());

initLux();
paintAll();
showTab(true);
