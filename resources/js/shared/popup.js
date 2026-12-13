import { t } from '../i18n.js';
// Small modal pop-ups shared by REM Invest and REM Admin: ask() for a yes/no
// before an action, done() to confirm that the action was completed.
let dlg;
function ensure() {
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.className = 'inv-dlg pop';
  dlg.setAttribute('aria-labelledby', 'pop-t');
  dlg.innerHTML = `<form method="dialog" class="pop__b">
      <span class="pop__ico" aria-hidden="true"></span>
      <h2 class="h2" id="pop-t"></h2>
      <div class="pop__body"></div>
      <div class="pop__a"></div>
    </form>`;
  document.body.append(dlg);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close('no'); });
  return dlg;
}
const ICO = {
  ask: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>',
  done: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
};
function open({ kind, title, html, buttons }) {
  const d = ensure();
  d.dataset.kind = kind;
  d.querySelector('.pop__ico').innerHTML = ICO[kind] || ICO.done;
  d.querySelector('#pop-t').textContent = title;
  d.querySelector('.pop__body').innerHTML = html;
  d.querySelector('.pop__a').innerHTML = buttons;
  if (d.open) d.close();
  d.returnValue = '';
  d.showModal();
  return new Promise((res) => d.addEventListener('close', () => res(d.returnValue), { once: true }));
}
// html must already be escaped by the caller
export async function ask({ title, html, yes, no = t('Cancel') }) {
  const v = await open({ kind: 'ask', title, html,
    buttons: `<button class="btn btn--ghost" value="no">${no}</button><button class="btn btn--navy" value="yes" autofocus>${yes}</button>` });
  return v === 'yes';
}
export function done({ title, html, ok = t('Done'), kind = 'done' }) {
  return open({ kind, title, html, buttons: `<button class="btn btn--navy" value="ok" autofocus>${ok}</button>` });
}
