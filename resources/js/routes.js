// Maps Laravel paths to the static preview files, so the same markup and
// scripts work in Laravel (/services/cleaning) and in the static preview
// (service-cleaning.html). Used at build time by scripts/make-preview.mjs too.
const PAGES = ['find-a-property', 'for-owners', 'services', 'investors', 'about', 'book-a-call', 'thank-you'];

/** '/services/cleaning#faq' -> 'service-cleaning.html#faq'; null if the page is not built. */
export function toFile(path) {
  const m = path.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
  const p = m[1].replace(/\/+$/, '') || '/';
  const q = m[2] || '';
  const h = m[3] || '';
  if (p === '/') return `index.html${q}${h}`;
  const name = p.slice(1);
  if (PAGES.includes(name)) return `${name}.html${q}${h}`;
  let r = name.match(/^services\/([\w-]+)$/);
  if (r) return `service-${r[1]}.html${q}${h}`;
  r = name.match(/^apartments\/([\w-]+)$/);
  if (r) return `apartment.html${q}#${r[1]}`;
  return null;
}

const isPreview = () => typeof document !== 'undefined' && document.body?.dataset.preview !== undefined;

/** Use for every link built in JavaScript. */
export function url(path) {
  if (!isPreview()) return document.documentElement.lang.startsWith('mk') && path.startsWith('/') ? `/mk${path === '/' ? '' : path}` : path;
  return toFile(path) ?? '#';
}
