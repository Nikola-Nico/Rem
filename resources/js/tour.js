// Full-screen 3D tour: its own renderer and canvas, the apartment scene loaded
// lazily on first use, and the overlay (room pills, dots, plan inset, info card).
import { gsap } from 'gsap';
import { detectQuality } from './env.js';
import { bedsText, priceText } from './state.js';
import { url } from './routes.js';
import { t } from './i18n.js';

const $ = (s) => document.querySelector(s);
const tourEl = $('#tour');
const veil = $('#veil');
const veilBar = $('#veil-bar');

// ---------------------------------------------------------------- overlay API used by scene-apartment.js
export const hud = {
  hotspots: $('#tour-spots'),
  hint: $('#tour-hint'),
  rooms: $('#tour-rooms'),
  card: $('#info'),

  setRooms(names, onPick) {
    this.rooms.innerHTML = '';
    names.forEach((n, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t(n);
      b.addEventListener('click', () => onPick(i));
      this.rooms.append(b);
    });
  },
  setRoom(i) {
    [...this.rooms.children].forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
  },
  openCard(spot, trigger) {
    $('#info-k').textContent = t(spot.kicker || 'Feature');
    $('#info-t').textContent = t(spot.title);
    $('#info-b').textContent = t(spot.body);
    this.card.hidden = false;
    this._trigger?.setAttribute('aria-expanded', 'false');
    this._trigger = trigger;
    trigger?.setAttribute('aria-expanded', 'true');
    this.card.querySelector('.x').onclick = () => this.closeCard();
    this.card.querySelector('.x').focus({ preventScroll: true });
  },
  closeCard() {
    if (this.card.hidden) return;
    this.card.hidden = true;
    this._trigger?.setAttribute('aria-expanded', 'false');
    this._trigger?.focus({ preventScroll: true });
    this._trigger = null;
  }
};

// ---------------------------------------------------------------- floor plan inset
const PLAN = `
  <rect x="-2.2" y="-4.2" width="4.4" height="4.8" class="r"/>
  <rect x="-2.2" y="0.6" width="2.6" height="3.6" class="r"/>
  <rect x="0.4" y="1.4" width="1.8" height="2.8" class="r"/>
  <rect x="-2.0" y="-5.8" width="4.0" height="1.6" class="r r--out"/>
  <text x="0" y="-2.2">${t('Bed / living')}</text><text x="-0.9" y="2.6">${t('Kitchen')}</text><text x="1.3" y="2.9">${t('Bath')}</text><text x="0" y="-4.9">${t('Balcony')}</text>
  <g id="tour-me"><path d="M0 0 L-0.75 -1.3 A1.5 1.5 0 0 1 0.75 -1.3 Z" class="cone"/><circle r="0.2" class="me"/></g>`;
const planSvg = $('#tour-plan');
planSvg.innerHTML = `<style>
  .r{fill:rgba(247,245,240,.06);stroke:rgba(247,245,240,.55);stroke-width:.05}
  .r--out{stroke-dasharray:.15 .1}
  text{font:600 .32px Montserrat,sans-serif;fill:rgba(247,245,240,.55);text-anchor:middle;letter-spacing:.02em}
  .me{fill:#c2a76e;stroke:#0e1a2b;stroke-width:.06}
  .cone{fill:rgba(194,167,110,.35)}
</style>${PLAN}`;
const me = planSvg.querySelector('#tour-me');

// ---------------------------------------------------------------- lifecycle
export function createTour({ reducedMotion, onClosed }) {
  let renderer = null;
  let apt = null;
  let aptPromise = null;
  let open = false;
  let busy = false;
  let raf = 0;
  let unit = null;
  const quality = detectQuality();
  const canvas = $('#tour-canvas');

  const fade = (to, d = 0.45) => new Promise((r) => {
    veil.classList.toggle('is-on', to > 0);
    gsap.to(veil, { opacity: to, duration: reducedMotion ? 0.01 : d, ease: 'power2.inOut', onComplete: r });
  });

  function load() {
    if (!aptPromise) {
      aptPromise = Promise.all([import('./scene-apartment.js'), import('./core.js')]).then(async ([{ ApartmentScene }, core]) => {
        await core.fontsReady();
        renderer = core.createRenderer(canvas, quality);
        const s = new ApartmentScene({
          renderer,
          quality,
          reducedMotion,
          onProgress: (p) => (veilBar.style.transform = `scaleX(${0.15 + p * 0.85})`)
        });
        await s.build();
        return s;
      });
      aptPromise.catch(() => (aptPromise = null));
    }
    return aptPromise;
  }

  const onKey = (e) => {
    if (e.key !== 'Escape') return;
    if (!hud.card.hidden) hud.closeCard();
    else close();
  };
  const onResize = () => {
    if (!apt) return;
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    apt.resize(window.innerWidth, window.innerHeight);
  };

  async function openTour(u, listing, { fromBuilding = false } = {}) {
    if (busy || open) return;
    busy = true;
    unit = u;
    veilBar.style.transform = 'scaleX(0.1)';
    await fade(1, fromBuilding ? 0.35 : 0.45);
    try {
      apt = await load();
    } catch (e) {
      console.error('[REM] tour failed to load', e);
      await fade(0);
      busy = false;
      onClosed?.(u);
      return;
    }
    const title = listing?.title || t('Unit {id}', { id: u.id });
    $('#tour-title').textContent = `${title} · ${t('3D tour')}`;
    const meta = `${bedsText(u.bedrooms)}, ${u.size} m², ${priceText(u.price, u.mode)}`;
    $('#tour-viewing').href = url(`/book-a-call?i=seeker&about=${encodeURIComponent(`Unit ${u.id}, Building ${u.building} (${meta})`)}`);
    $('#tour-details').href = url(`/apartments/${listing ? listing.id : `rem-${u.building.toLowerCase()}-${u.id.toLowerCase()}`}`);
    tourEl.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    onResize();
    apt.enter(u);
    hud.hint.classList.remove('is-faded');
    setTimeout(() => hud.hint.classList.add('is-faded'), 6500);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    open = true;
    let last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      apt.update(dt);
      apt.render();
      const p = apt.camera.position;
      const yaw = apt.look.yaw;
      me.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.z.toFixed(2)}) rotate(${(-yaw * 180) / Math.PI})`);
    };
    raf = requestAnimationFrame(loop);
    await fade(0, 0.7);
    $('#tour-exit').focus({ preventScroll: true });
    busy = false;
  }

  async function close() {
    if (busy || !open) return;
    busy = true;
    await fade(1, 0.35);
    cancelAnimationFrame(raf);
    apt.exit();
    hud.closeCard();
    hud.hotspots.innerHTML = '';
    tourEl.hidden = true;
    document.documentElement.style.overflow = '';
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    open = false;
    onClosed?.(unit);
    await fade(0, 0.6);
    busy = false;
  }

  $('#tour-exit').addEventListener('click', close);

  // warm the code (not textures) when the browser is idle
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 3000));
  idle(() => import('./scene-apartment.js'));

  return { open: openTour, close, isOpen: () => open || busy };
}
