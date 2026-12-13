// Marks the current page in the header, and in the static preview explains
// links to pages that are not part of the prototype.
import { initLux } from './lux.js';
import { t } from './i18n.js';

export function initNav() {
  initLux();
  const page = document.body.dataset.page;
  document.querySelectorAll('.nav [data-nav]').forEach((a) => {
    if (a.dataset.nav === page) a.setAttribute('aria-current', 'page');
  });
  // language switch: each option holds this page's address in that language
  document.querySelectorAll('[data-lang-switch]').forEach((sel) => sel.addEventListener('change', () => {
    location.href = sel.value + location.hash;
  }));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-missing]');
    if (!a) return;
    e.preventDefault();
    note(t('This page isn’t part of the wireframes yet. [MISSING]'));
  });
}

let hideTimer;
export function note(text) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:50%;bottom:1.5rem;transform:translateX(-50%);z-index:95;background:#0e1a2b;color:#f7f5f0;padding:.8rem 1.1rem;border-radius:2px;font-size:.8125rem;box-shadow:0 12px 32px -12px rgba(0,0,0,.5);max-width:calc(100vw - 2rem);transition:opacity .3s';
    document.body.append(el);
  }
  el.textContent = text;
  el.style.opacity = '1';
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => (el.style.opacity = '0'), 3200);
}
