import { t } from '../i18n.js';
// Talks to the Laravel back end that REM Invest and REM Admin share.
const token = () => document.querySelector('meta[name="csrf-token"]')?.content || '';

export async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token(), 'X-Requested-With': 'XMLHttpRequest' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const first = Object.values(data.errors || {})[0]?.[0];
    const msg = first || data.message
      || (res.status === 419 ? t('Your session expired. Reload the page.') : t('Something went wrong. Try again.'));
    const err = new Error(res.status === 419 ? t('Your session expired. Reload the page.') : msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Reloads shared data every few seconds while the page is visible, so each
// side sees what the other did (REM locks a plan, an investor confirms one).
// `idle()` says when it is safe to repaint.
export function poll(fn, idle, ms = 15000) {
  const tick = () => { if (!document.hidden && idle()) fn(); };
  setInterval(tick, ms);
  document.addEventListener('visibilitychange', tick);
}
