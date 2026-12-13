// REM Admin: sees every confirmed plan, locks it so the money stays on the
// chosen projects, releases plans for a change, manages investor accounts and
// finishes projects. All data lives on the server and is shared with REM Invest.
import { CATEGORIES, setProjects, activeProjects, projectById, lockedSum } from './shared/store.js';
import { api, poll } from './shared/api.js';
import { initLux } from './shared/lux.js';
import { ask, done } from './shared/popup.js';
import { formatEuro, t, tn } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const eur = (n) => formatEuro(n);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const catName = (id) => t(CATEGORIES.find((c) => c.id === id)?.name || id);
// 'Karpoš, Skopje' -> each part translated
const place = (p) => String(p || '').split(', ').map((x) => t(x)).join(', ');

let filter = 'all';
// every investor account, plus removed accounts that still have money in projects
let ALL = window.REM.investors;
let ENQ = window.REM.inquiries || [];
let enqFilter = 'new';

// ---------------------------------------------------------------- server
function apply(r) {
  ALL = r.investors;
  ENQ = r.inquiries || [];
  setProjects(r.projects);
  paint();
}
// runs an admin action; on an error shows why and keeps the page as it was
async function run(method, url, body) {
  try {
    const r = await api(method, url, body);
    apply(r);
    return r;
  } catch (e) {
    note(t('Not saved.'), e.message);
    return null;
  }
}
const invUrl = (id, act = '') => `/admin/api/investors/${encodeURIComponent(id)}${act ? `/${act}` : ''}`;

// investors with a confirmed plan
const investors = () => ALL.filter((i) => Object.keys(i.locked || {}).length || i.changeRequest);
const accounts = () => ALL.filter((i) => !i.removed);
const find = (id) => ALL.find((i) => i.id === id);
const statusOf = (inv) => {
  const ls = Object.values(inv.locked || {});
  if (inv.changeRequest) return 'request';
  if (ls.some((l) => l.status === 'pending')) return 'pending';
  return 'locked';
};
const LABEL = { pending: t('Waiting for approval'), locked: t('Approved'), request: t('Change requested') };

let alertTimer;
function note(title, text) {
  $('#inv-alert-h').textContent = title;
  $('#inv-alert-t').textContent = text;
  $('#inv-alert').hidden = false;
  clearTimeout(alertTimer);
  alertTimer = setTimeout(() => { $('#inv-alert').hidden = true; }, 5000);
}

function paint() {
  const all = investors();
  const st = all.map(statusOf);
  $('[data-a="plans"]').textContent = all.length;
  $('[data-a="waiting"]').textContent = st.filter((s) => s === 'pending').length;
  $('[data-a="requests"]').textContent = st.filter((s) => s === 'request').length;
  $('[data-a="locked"]').textContent = eur(all.reduce((a, i) => a + Object.values(i.locked || {}).filter((l) => l.status === 'locked').reduce((b, l) => b + l.amount, 0), 0));

  const shown = all.filter((i) => filter === 'all' || statusOf(i) === filter);
  $('#adm-plans').innerHTML = shown.length ? shown.map((inv) => {
    const s = statusOf(inv);
    const rows = Object.entries(inv.locked || {}).map(([cat, l]) => {
      const p = projectById(l.project);
      return `<tr><td>${esc(catName(cat))}</td><td>${esc(p ? p.name : '—')}<small>${esc(p ? place(p.place) : '')}</small></td><td class="num">${eur(l.amount)}</td><td><span class="adm-chip is-${l.status}">${t(l.status === 'locked' ? 'Locked' : 'Reserved')}</span></td></tr>`;
    }).join('');
    const committed = lockedSum(inv);
    return `<article class="adm-plan is-${s}" data-id="${esc(inv.id)}">
      <header class="adm-plan__h">
        <div><b>${esc(inv.name || t('Investor'))}</b>${inv.removed ? ` <span class="adm-self">${t('account removed')}</span>` : ''}<small>${esc(inv.id)}${inv.confirmedAt ? ` · ${t('confirmed {date}', { date: esc(inv.confirmedAt) })}` : ''}</small></div>
        <dl><div><dt>${t('Capital')}</dt><dd>${eur(inv.capital)}</dd></div><div><dt>${t('Committed')}</dt><dd>${eur(committed)}</dd></div><div><dt>${t('Free')}</dt><dd>${eur(Math.max(0, inv.capital - committed))}</dd></div></dl>
        <span class="adm-chip is-${s}">${LABEL[s]}</span>
        <div class="adm-plan__a">
          ${inv.removed ? '' : `<button type="button" class="btn btn--ghost" data-act="funds">${t('Add funds')}</button>`}
          ${s === 'pending' ? `<button type="button" class="btn btn--navy" data-act="approve">${t('Approve plan')}</button>` : ''}
          ${s === 'request' ? `<button type="button" class="btn btn--navy" data-act="release">${t('Release for plan change')}</button><button type="button" class="btn btn--ghost" data-act="deny">${t('Keep locked')}</button>` : ''}
        </div>
      </header>
      ${s === 'request' ? `<p class="adm-note"><b>${t('Change requested.')}</b> ${inv.changeNote ? `“${esc(inv.changeNote)}”` : t('No message from the investor.')}</p>` : ''}
      ${rows ? `<table class="adm-table adm-table--in"><thead><tr><th>${t('Category')}</th><th>${t('Project')}</th><th class="num">${t('Amount')}</th><th>${t('Status')}</th></tr></thead><tbody>${rows}</tbody></table>` : `<p class="muted adm-empty">${t('No money committed.')}</p>`}
    </article>`;
  }).join('') : `<p class="muted">${t('No plans in this view.')}</p>`;

  // projects: how much locked and reserved money each one holds
  $('#adm-projects tbody').innerHTML = activeProjects().map((p) => {
    let lk = 0; let rs = 0; const who = new Set();
    for (const inv of all) for (const l of Object.values(inv.locked || {})) {
      if (l.project !== p.id) continue;
      who.add(inv.id);
      if (l.status === 'locked') lk += l.amount; else rs += l.amount;
    }
    return `<tr><td><b>${esc(p.name)}</b><small>${esc(place(p.place))}</small></td><td>${esc(t(p.tag))}</td><td><span class="adm-prog"><i style="width:${p.progress}%"></i></span> ${p.progress}%</td><td class="num">${eur(lk)}</td><td class="num">${eur(rs)}</td><td class="num">${who.size}</td>
      <td class="num"><button type="button" class="btn btn--ghost adm-sm" data-finish="${esc(p.id)}">${t('Mark finished')}</button></td></tr>`;
  }).join('') || `<tr><td colspan="7" class="muted">${t('No active projects.')}</td></tr>`;
  paintAccounts();
  paintEnquiries();
  labelCells();
}

const planList = (inv) => `<ul class="pop__list">${Object.entries(inv.locked || {}).map(([cat, l]) => {
  const p = projectById(l.project);
  return `<li><span>${esc(p ? p.name : '—')}<small>${esc(catName(cat))}</small></span><b>${eur(l.amount)}</b></li>`;
}).join('')}</ul>`;

$('#adm-plans').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const inv = find(b.closest('[data-id]').dataset.id);
  if (!inv) return;
  const who = esc(inv.name || t('this investor'));
  if (b.dataset.act === 'funds') { addFunds(inv.id); return; }
  if (b.dataset.act === 'approve') {
    if (!await ask({ title: t('Approve this plan?'), yes: t('Approve plan'), html: `<p>${t("{who}'s money will be locked on these projects. It can't be reused until each project finishes.", { who })}</p>${planList(inv)}` })) return;
    if (!await run('POST', invUrl(inv.id, 'approve'))) return;
    done({ kind: 'lock', title: t('Plan approved'), html: `<p>${t("{who}'s plan is approved and {amount} is locked on the chosen projects until they finish.", { who, amount: eur(lockedSum(inv)) })}</p>` });
  } else if (b.dataset.act === 'release') {
    if (!await ask({ title: t('Release this plan?'), yes: t('Release'), html: `<p>${t("All of {who}'s money is released so they can build a new plan.", { who })}</p>${planList(inv)}<p>${t("[VERIFY: REM's rules and any fees for leaving a project early]")}</p>` })) return;
    if (!await run('POST', invUrl(inv.id, 'release'))) return;
    done({ title: t('Plan released'), html: `<p>${t('{who} can now build a new plan with {amount}.', { who, amount: eur(inv.capital) })}</p>` });
  } else if (b.dataset.act === 'deny') {
    if (!await ask({ title: t('Keep the plan locked?'), yes: t('Keep locked'), html: `<p>${t("{who}'s change request is declined and the money stays on its projects.", { who })}</p>` })) return;
    if (!await run('POST', invUrl(inv.id, 'keep'))) return;
    done({ kind: 'lock', title: t('Request declined'), html: `<p>${t("{who}'s money stays locked on its projects.", { who })}</p>` });
  }
});

$('#adm-projects').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-finish]');
  if (!b) return;
  const pid = b.dataset.finish;
  const p = projectById(pid);
  const ins = investors().filter((i) => Object.values(i.locked || {}).some((l) => l.project === pid));
  const n = tn(ins.length, '{n} investor in this project.', '{n} investors in this project.');
  if (!await ask({ title: t('Mark this project as finished?'), yes: t('Mark finished'), html: `<p>${t('<b>{name}</b> closes and moves to Realized. Every investor in it gets their locked money back with the target return ({target}%).', { name: esc(p.name), target: p.target })}</p><p>${n}</p>` })) return;
  const r = await run('POST', `/admin/api/projects/${encodeURIComponent(pid)}/finish`);
  if (!r) return;
  const m = r.finished.investors;
  done({ title: t('Project finished'), html: `<p>${tn(m, '{name} is closed. {amount} went back to {n} investor as free capital for a new plan.', '{name} is closed. {amount} went back to {n} investors as free capital for a new plan.', { name: esc(p.name), amount: eur(r.finished.paid) })}</p>` });
});

// ---------------------------------------------------------------- website enquiries
const ENQ_NEXT = { new: ['contacted', t('Mark contacted')], contacted: ['closed', t('Close')], closed: ['new', t('Reopen')] };
function paintEnquiries() {
  const n = (st) => ENQ.filter((q) => q.status === st).length;
  for (const st of ['new', 'contacted', 'closed']) $(`[data-a="enq-n-${st}"]`).textContent = n(st);
  const badge = $('[data-a="enq-new"]');
  badge.hidden = !n('new');
  badge.textContent = t('{n} new', { n: n('new') });
  const shown = ENQ.filter((q) => enqFilter === 'all' || q.status === enqFilter);
  $('#adm-enq').innerHTML = shown.length ? shown.map((q) => {
    const [next, label] = ENQ_NEXT[q.status] || ENQ_NEXT.new;
    return `<article class="adm-card adm-enq__item is-${esc(q.status)}" data-enq="${q.id}">
      <header class="adm-enq__h">
        <div><b>${esc(q.name)}</b> <span class="adm-chip is-role">${esc(q.roleLabel)}</span>
          <small><a href="mailto:${esc(q.email)}">${esc(q.email)}</a>${q.phone ? ` · <a href="tel:${esc(q.phone.replace(/[^\d+]/g, ''))}">${esc(q.phone)}</a>` : ''} · ${esc(q.at)}</small></div>
        <div class="adm-enq__a">
          ${q.role === 'investor' && q.status !== 'closed' ? `<button type="button" class="btn btn--ghost adm-sm" data-enq-act="account">${t('Create investor account')}</button>` : ''}
          ${q.status === 'new' ? `<button type="button" class="btn btn--ghost adm-sm" data-enq-act="closed">${t('Close')}</button>` : ''}
          <button type="button" class="btn ${q.status === 'new' ? 'btn--navy' : 'btn--ghost'} adm-sm" data-enq-act="${next}">${label}</button>
        </div>
      </header>
      ${q.details.length ? `<dl class="adm-enq__d">${q.details.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${q.message ? `<p class="adm-enq__m">“${esc(q.message)}”</p>` : ''}
    </article>`;
  }).join('') : `<p class="muted">${t(enqFilter === 'new' ? 'No new enquiries. New "Book a call" requests from the website show here.' : 'No enquiries in this view.')}</p>`;
}
$$('[data-ef]').forEach((b) => b.addEventListener('click', () => {
  enqFilter = b.dataset.ef;
  $$('[data-ef]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  paintEnquiries();
}));
$('#adm-enq').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-enq-act]');
  if (!b) return;
  const q = ENQ.find((x) => String(x.id) === b.closest('[data-enq]').dataset.enq);
  if (!q) return;
  if (b.dataset.enqAct === 'account') {
    // fill the new-account form; REM adds the agreed capital after the call
    const f = $('#acc-form');
    f.elements.name.value = q.name;
    f.elements.email.value = q.email;
    f.elements.phone.value = q.phone || '';
    f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    f.elements.capital.focus({ preventScroll: true });
    note(t('Account form filled in.'), t('Add the capital agreed with {name} and click Create account.', { name: q.name }));
    return;
  }
  await run('PATCH', `/admin/api/inquiries/${q.id}`, { status: b.dataset.enqAct });
});

// ---------------------------------------------------------------- investor accounts
function planStatus(a) {
  if (!Object.keys(a.locked || {}).length && !a.changeRequest) return `<span class="adm-chip">${t('No plan yet')}</span>`;
  const s = statusOf(a);
  return `<span class="adm-chip is-${s}">${LABEL[s]}</span>`;
}
const loginStatus = (a) => (a.hasPassword ? t('Password set') : a.inviteOpen ? t('Invited, link valid until {date}', { date: esc(a.inviteExpires) }) : t('Not invited yet'));
// On phones the tables become stacked cards: each cell shows its column name (CSS: td::before).
function labelCells() {
  document.querySelectorAll('.adm-table').forEach((table) => {
    const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
    table.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => {
      if (heads[i] && !td.hasAttribute('colspan')) td.dataset.label = heads[i];
    }));
  });
}
function paintAccounts() {
  $('#adm-accounts tbody').innerHTML = accounts().map((a) => `<tr data-acc="${esc(a.id)}">
      <td><b>${esc(a.name)}</b><small>${esc(a.email || '')}${a.phone ? ` · ${esc(a.phone)}` : ''}</small></td>
      <td>${esc(a.id)}<small class="adm-acc-st">${loginStatus(a)}</small></td><td class="num">${eur(a.capital)}</td><td>${planStatus(a)}</td>
      <td><div class="adm-actions"><button type="button" class="btn btn--ghost adm-sm" data-acc-act="funds">${t('Add funds')}</button><button type="button" class="btn btn--ghost adm-sm" data-acc-act="link">${t(a.hasPassword ? 'Email new password link' : a.inviteOpen ? 'Resend invite' : 'Email invite')}</button><button type="button" class="btn btn--ghost adm-sm" data-acc-act="remove">${t('Remove')}</button></div></td></tr>`).join('');
  labelCells();
}
// The server emails the one-time link to the investor. The link is also shown
// here once (the server keeps just a hash), in case it has to be sent another way.
const linkBox = (link) => `<div class="adm-link"><code>${esc(link)}</code><button type="button" class="btn btn--ghost adm-sm" data-copy="${esc(link)}">${t('Copy')}</button></div>`;
const showInvite = (a, r, title) => done(r.mailed
  ? { title, ok: t('Close'), html: `<p>${t(a.hasPassword ? 'An email with a one-time link went to <b>{name}</b> at <b>{email}</b>. It lets them set a new password; then they sign in with their email and password. The link works once and expires on {date}. Any older link stops working.' : 'An email with a one-time link went to <b>{name}</b> at <b>{email}</b>. It lets them set their password; then they sign in with their email and password. The link works once and expires on {date}. Any older link stops working.', { name: esc(a.name), email: esc(a.email || ''), date: esc(a.inviteExpires || '') })}</p>
      <details class="adm-more"><summary>${t('Show the link')}</summary>${linkBox(r.link)}</details>` }
  : { title: t('Email not sent'), kind: 'ask', ok: t('Close'), html: `<p>${esc(r.mailError || t('The email could not be sent.'))} ${t('Send this one-time link to {name} ({email}) yourself. It expires on {date}.', { name: esc(a.name), email: esc(a.email || ''), date: esc(a.inviteExpires || '') })}</p>${linkBox(r.link)}<p class="note">${t('This link is shown only now. If it gets lost, make a new one.')}</p>` });
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-copy]');
  if (!c) return;
  e.preventDefault();
  if (navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).then(() => { c.textContent = t('Copied'); }, () => { c.textContent = t('Select and copy'); });
});
const capIn = $('#acc-form [name="capital"]');
capIn.addEventListener('input', () => { capIn.value = capIn.value.replace(/\D/g, ''); });
$('#acc-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const f = new FormData(form);
  const err = $('#acc-err');
  const btn = form.querySelector('[type="submit"]');
  btn.disabled = true;
  try {
    const r = await api('POST', '/admin/api/investors', {
      name: String(f.get('name')).trim(),
      email: String(f.get('email')).trim(),
      phone: String(f.get('phone')).trim() || null,
      capital: Number(f.get('capital')) || 0,
      privacy: String(f.get('privacy'))
    });
    err.hidden = true;
    form.reset();
    apply(r);
    showInvite(find(r.created), r, t('Account created, invite sent'));
  } catch (ex) {
    err.hidden = false;
    err.textContent = ex.message;
  } finally {
    btn.disabled = false;
  }
});
$('#adm-accounts').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-acc-act]');
  if (!b) return;
  const a = find(b.closest('[data-acc]').dataset.acc);
  if (!a) return;
  if (b.dataset.accAct === 'funds') { addFunds(a.id); return; }
  if (b.dataset.accAct === 'link') {
    if (!await ask(a.hasPassword
      ? { title: t('Email a new password link?'), yes: t('Send email'), html: `<p>${t('{name} already has a password. We email them a link to set a new one at {email}; their current password keeps working until they do.', { name: esc(a.name), email: esc(a.email || '') })}</p>` }
      : { title: t('Email the invite?'), yes: t('Send email'), html: `<p>${t('We email {name} a one-time link to set their password, at {email}. Any older link stops working.', { name: esc(a.name), email: esc(a.email || '') })}</p>` })) return;
    const r = await run('POST', invUrl(a.id, 'invite'));
    if (r) showInvite(find(a.id), r, t(a.hasPassword ? 'New password link sent' : 'Invite sent'));
    return;
  }
  if (!await ask({ title: t('Remove this account?'), yes: t('Remove'), html: `<p>${t('{name} ({id}) can no longer sign in to REM Invest. Plans already confirmed stay on the plans list.', { name: esc(a.name), id: esc(a.id) })}</p>` })) return;
  if (!await run('DELETE', invUrl(a.id))) return;
  done({ title: t('Account removed'), html: `<p>${t("{name}'s account is removed.", { name: esc(a.name) })}</p>` });
});

// ---------------------------------------------------------------- add funds
// REM raises an investor's capital. The new money is free for the investor to
// plan. A confirmed plan itself can't be changed here.
async function addFunds(id) {
  const inv = find(id);
  if (!inv) return;
  const who = esc(inv.name || t('Investor'));
  const committed = lockedSum(inv);
  let error = '';
  for (;;) {
    const ok = await ask({
      title: t('Add funds'),
      yes: t('Add funds'),
      html: `<p>${who} · ${esc(id)}</p>
        <div class="adm-edit">
          <div class="adm-edit__row"><span>${t('Current capital')}<small>${t('{a} in projects, {b} free', { a: eur(committed), b: eur(Math.max(0, inv.capital - committed)) })}</small></span><b>${eur(inv.capital)}</b></div>
          <label class="adm-edit__row adm-edit__cap"><span>${t('Amount to add')}</span><span class="adm-edit__in">€<input data-add inputmode="numeric" pattern="[0-9]*" maxlength="10" autofocus aria-label="${t('Amount to add in euros')}"></span></label>
        </div>
        ${error ? `<p class="adm-err">${esc(error)}</p>` : ''}`
    });
    if (!ok) return;
    const amount = Number(String(document.querySelector('.pop [data-add]').value).replace(/\D/g, '')) || 0;
    if (!amount) { error = t('Add an amount of more than €0.'); continue; }
    try {
      apply(await api('POST', invUrl(id, 'funds'), { amount }));
      done({ title: t('Funds added'), html: `<p>${t('{amount} added. {who} now has a capital of {total}; the new money is free for their plan.', { amount: eur(amount), who, total: eur(inv.capital + amount) })}</p>` });
      return;
    } catch (e) {
      error = e.message;
    }
  }
}
// digits only in the edit fields
document.addEventListener('input', (e) => {
  if (e.target.matches?.('.adm-edit input')) e.target.value = e.target.value.replace(/\D/g, '');
});

$$('[data-f]').forEach((b) => b.addEventListener('click', () => {
  filter = b.dataset.f;
  $$('[data-f]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  paint();
}));
// sample data back to the start (only shown while REM_DEMO is on)
$('#adm-reset')?.addEventListener('click', async () => {
  if (!await ask({ title: t('Reset the sample data?'), yes: t('Reset'), html: `<p>${t('Every investor, plan and project goes back to the sample data. Accounts you created are deleted.')}</p>` })) return;
  if (!await run('POST', '/admin/api/reset')) return;
  done({ title: t('Sample data reset'), html: `<p>${t('The sample investors, accounts and projects are back to the start.')}</p>` });
});
$('#inv-alert-x').addEventListener('click', () => { $('#inv-alert').hidden = true; });
// investors confirm plans from REM Invest: pick that up live
const idle = () => !document.querySelector('dialog[open]') && !document.activeElement?.closest?.('#acc-form');
// opened from the team email link (…/admin#enquiries)
if (location.hash === '#enquiries') requestAnimationFrame(() => $('#enquiries').scrollIntoView());
poll(async () => { try { apply(await api('GET', '/admin/api/state')); } catch { /* try again next tick */ } }, idle);

initLux();
paint();
