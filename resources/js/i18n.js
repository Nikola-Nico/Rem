// Website language. Pages under /mk are Macedonian: Laravel puts the texts for the
// scripts on window.REM_I18N (from lang/js/mk.json) and sets <html lang="mk">.
// t('Floor {n}', { n: 3 }) returns the translation, or the English text when there is none.

const DICT = (typeof window !== 'undefined' && window.REM_I18N) || {};

export const LANG = typeof document !== 'undefined' && document.documentElement.lang.startsWith('mk') ? 'mk' : 'en';
export const LOCALE = LANG === 'mk' ? 'mk-MK' : 'en-GB';

export function t(text, vars) {
  const s = DICT[text] ?? text;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s;
}

/** t() with a count: picks the one/many form, both written with {n}. */
export const tn = (n, one, many, vars = {}) => t(n === 1 ? one : many, { n, ...vars });

/** Euro sign where each language puts it: €55 in English, 55 € in Macedonian. */
export const euro = (v) => (LANG === 'mk' ? `${v} €` : `€${v}`);

/** 125000 -> €125,000 (English) or 125.000 € (Macedonian), the same in every browser. */
// (browsers differ on Macedonian grouping, so the dot is put in by hand)
const whole = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
export const formatEuro = (n) => euro(LANG === 'mk' ? whole.format(n).replace(/,/g, '.') : whole.format(n));

/** Listing data comes in English: translate what people read (filters keep the English values). */
export const localize = (listings) => (LANG === 'en' ? listings : listings.map((l) => ({
  ...l,
  title: t(l.title),
  alt: l.alt && t(l.alt),
  features: l.features.map((f) => t(f))
})));

/** '2026-11-29' -> 29 Nov 2026 (English) or 29 ное. 2026 (Macedonian), the same in every browser. */
const MK_MONTHS = ['јан.', 'фев.', 'мар.', 'апр.', 'мај', 'јун.', 'јул.', 'авг.', 'сеп.', 'окт.', 'ное.', 'дек.'];
export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  return LANG === 'mk'
    ? `${d.getDate()} ${MK_MONTHS[d.getMonth()]} ${d.getFullYear()}`
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
