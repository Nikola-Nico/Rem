// Building view: building chips, filters summary, floors list, floor plan,
// matching flats, the hover card, and the lazy 3D building.
import { bedsText, esc, matchUnit, money, priceShort, priceText, set, state, subscribe } from './state.js';
import { url } from './routes.js';
import { t, tn } from './i18n.js';
import { detectQuality, hasWebGL } from './env.js';

const $ = (s) => document.querySelector(s);
const STATE = { TAKEN: 0, FREE: 1, MATCH: 2 };
const MODE_NAME = { short: t('Short stay'), long: t('Rent'), buy: t('Buy') };
const STATUS = { taken: t('Taken'), sold: t('Sold'), reserved: t('Reserved') };

export function createBuildingView({ buildings, units, listings, reducedMotion, onTour }) {
  const byBuilding = {};
  units.forEach((u) => (byBuilding[u.building] ||= []).push(u));
  const listingFor = new Map(listings.filter((l) => l.building).map((l) => [`${l.building}:${l.unit}`, l]));
  const stage = $('#stage');
  const card = $('#hovercard');
  const line = $('#hoverline');
  let scene = null;
  let loading = null;
  let states = [];
  let shownUnit = -1;
  let hideT = null;
  let pinned = false;

  const current = () => byBuilding[state.building] || [];
  const bInfo = () => buildings.find((b) => b.id === state.building);

  // ---------------- building chips
  const chips = $('#building-chips');
  buildings.forEach((b) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'bchip';
    el.setAttribute('role', 'radio');
    el.dataset.b = b.id;
    el.innerHTML = `<b>${t('Building {id}', { id: esc(b.id) })}</b><span>${esc(b.area === b.city ? t(b.city) : `${t(b.area)}, ${t(b.city)}`)} · ${t('{n} floors', { n: b.floors })}</span>`;
    el.addEventListener('click', () => set({ building: b.id, floor: null }, { keepPage: true }));
    chips.append(el);
  });

  $('#b-as-list').addEventListener('click', () => {
    const b = bInfo();
    set({ where: `${b.city}|${b.area}` });
    onTour.view('list');
  });

  // ---------------- 3D controls
  stage.querySelectorAll('[data-ctrl]').forEach((btn) => btn.addEventListener('click', () => {
    const c = btn.dataset.ctrl;
    if (c === 'full') {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else stage.requestFullscreen?.().catch(() => {});
      return;
    }
    if (!scene) return;
    if (c === 'in') scene.zoom(1);
    if (c === 'out') scene.zoom(-1);
    if (c === 'reset') scene.reset();
  }));
  document.addEventListener('fullscreenchange', () => setTimeout(resize, 60));

  // ---------------- hover card
  card.addEventListener('pointerenter', () => clearTimeout(hideT));
  card.addEventListener('pointerleave', () => !pinned && hideCard(260));
  card.querySelector('.hovercard__tour').addEventListener('click', () => {
    const u = current()[shownUnit];
    if (u) select(u);
  });

  function showCard(i, pin = false) {
    clearTimeout(hideT);
    const u = current()[i];
    if (!u) return hideCard(0);
    pinned = pin;
    shownUnit = i;
    const l = listingFor.get(`${u.building}:${u.id}`);
    const img = card.querySelector('.hovercard__img');
    const src = l?.images[0] || '/assets/images/stock/living-wide.webp';
    if (img.getAttribute('src') !== src) img.src = src;
    card.querySelector('.hovercard__t').textContent = `Unit ${u.id} · Floor ${u.floor}`;
    card.querySelector('.hovercard__m').textContent = [`${u.size} m²`, bedsText(u.bedrooms).replace('bed', 'bedroom'), u.balcony && 'balcony', u.parking && 'parking'].filter(Boolean).join(' · ');
    card.querySelector('.hovercard__p').innerHTML = `<b>${priceText(u.price, u.mode)}</b> · <span class="ok">Available</span>`;
    card.querySelector('.hovercard__r').textContent = `★ ${u.rating.toFixed(1)} (${u.reviews}) · 3D tour available`;
    const view = card.querySelector('.hovercard__view');
    view.href = url(`/apartments/${l ? l.id : `rem-${u.building.toLowerCase()}-${u.id.toLowerCase()}`}`);
    card.hidden = false;
    line.hidden = false;
    requestAnimationFrame(() => card.classList.add('is-on'));
    placeCard();
    document.querySelectorAll('#plan button').forEach((b) => b.classList.toggle('is-hover', b.dataset.i === String(i)));
  }

  function hideCard(delay = 200) {
    clearTimeout(hideT);
    hideT = setTimeout(() => {
      card.classList.remove('is-on');
      line.hidden = true;
      shownUnit = -1;
      pinned = false;
      scene?.setHover(-1);
      document.querySelectorAll('#plan button.is-hover').forEach((b) => b.classList.remove('is-hover'));
    }, delay);
  }

  function placeCard() {
    if (shownUnit < 0 || !scene) {
      if (shownUnit >= 0 && !scene) { // 2D fallback: anchor to the top of the stage
        card.style.transform = 'translate(16px, 16px)';
        line.hidden = true;
      }
      return;
    }
    const p = scene.project(shownUnit);
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const cw = card.offsetWidth || 248;
    const ch = card.offsetHeight || 330;
    const right = p.x + 70 + cw < W - 56;
    const x = right ? p.x + 70 : p.x - 70 - cw;
    const y = clampN(p.y - ch * 0.4, 12, H - ch - 12);
    card.style.transform = `translate(${Math.round(Math.max(12, x))}px, ${Math.round(y)}px)`;
    const ex = right ? Math.max(12, x) : Math.max(12, x) + cw;
    const ey = y + 60;
    const dx = ex - p.x;
    const dy = ey - p.y;
    line.style.width = `${Math.hypot(dx, dy)}px`;
    line.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${Math.atan2(dy, dx)}rad)`;
    line.hidden = !p.visible;
  }

  // ---------------- select: fly in, then tour
  async function select(u) {
    hideCard(0);
    if (scene) await scene.flyTo(u);
    await onTour.open(u, listingFor.get(`${u.building}:${u.id}`), { fromBuilding: !!scene });
  }

  // ---------------- render from state
  function render() {
    const list = current();
    const b = bInfo();
    states = list.map((u) => (matchUnit(u) ? STATE.MATCH : u.status === 'available' ? STATE.FREE : STATE.TAKEN));
    chips.querySelectorAll('.bchip').forEach((c) => c.setAttribute('aria-checked', String(c.dataset.b === state.building)));

    const matches = list.map((u, i) => [u, i]).filter(([, i]) => states[i] === STATE.MATCH);
    $('#b-match-n').innerHTML = tn(matches.length, '<b>{n}</b> flat matches', '<b>{n}</b> flats match');
    $('#b-as-list').textContent = matches.length ? t('Show these {n} as a list', { n: matches.length }) : t('Show this area as a list');

    // floors (top floor first, like the building)
    const ol = $('#floors');
    ol.innerHTML = '';
    for (let f = b.floors; f >= 1; f--) {
      const on = list.map((u, i) => [u, i]).filter(([u]) => u.floor === f);
      const free = on.filter(([, i]) => states[i] !== STATE.TAKEN).length;
      const match = on.filter(([, i]) => states[i] === STATE.MATCH).length;
      const li = document.createElement('li');
      li.innerHTML = `<button type="button" aria-pressed="${state.floor === f}" class="${free ? '' : 'is-dim'}"><b>${t('Floor {n}', { n: f })}</b><small>${t('{n} free', { n: free })}${match ? ` · <i>${t('{n} match', { n: match })}</i>` : ''}</small></button>`;
      li.firstChild.addEventListener('click', () => set({ floor: state.floor === f ? null : f }, { keepPage: true }));
      ol.append(li);
    }

    // floor plan: the isolated floor, else the highest floor with a match
    const planFloor = state.floor ?? (matches.length ? Math.max(...matches.map(([u]) => u.floor)) : b.floors);
    $('#plan-title').textContent = `${t('Floor plan')} · ${t('Floor {n}', { n: planFloor })}${state.floor ? '' : ` ${t('(pick a floor to change)')}`}`;
    const plan = $('#plan');
    plan.innerHTML = '';
    list.forEach((u, i) => {
      if (u.floor !== planFloor) return;
      const s = states[i] === STATE.MATCH ? 'match' : states[i] === STATE.FREE ? 'free' : 'taken';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.s = s;
      btn.dataset.i = i;
      btn.style.gridColumn = 'ABCD'.indexOf(u.column) + 1;
      btn.innerHTML = `<b>${u.id}</b><span>${bedsText(u.bedrooms)} · ${u.size} m²<br>${s === 'taken' ? STATUS[u.status] || t('Taken') : `${MODE_NAME[u.mode]} · ${priceShort(u.price, u.mode)}`}</span>`;
      btn.setAttribute('aria-label', `${t('Unit {id}', { id: u.id })}, ${bedsText(u.bedrooms)}, ${u.size} m², ${s === 'taken' ? STATUS[u.status] : priceText(u.price, u.mode)}`);
      if (s === 'taken') btn.setAttribute('aria-disabled', 'true');
      else {
        btn.addEventListener('click', () => select(u));
        btn.addEventListener('pointerenter', () => { scene?.setHover(i); showCard(i); });
        btn.addEventListener('pointerleave', () => hideCard(260));
        btn.addEventListener('focus', () => { scene?.setHover(i); showCard(i); });
      }
      plan.append(btn);
    });

    // matching list
    $('#b-list-title').textContent = tn(matches.length, '{n} flat matches your filters', '{n} flats match your filters');
    const ul = $('#b-list');
    ul.innerHTML = matches.length ? matches.map(([u, i]) => `<li data-i="${i}"><b>${t('Unit {id}', { id: u.id })}</b><span>${t('Floor {n}', { n: u.floor })} · ${bedsText(u.bedrooms)} · ${u.size} m²${u.balcony ? ` · ${t('balcony')}` : ''}</span><strong>${priceShort(u.price, u.mode)}</strong><button type="button">View →</button></li>`).join('')
      : `<li class="empty">${t('No free flats match in this building. Try another building, type or a higher price.')}</li>`;
    ul.querySelectorAll('li[data-i] button').forEach((btn) => btn.addEventListener('click', () => {
      const i = Number(btn.closest('li').dataset.i);
      const u = list[i];
      set({ floor: u.floor }, { keepPage: true });
      stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => { scene?.setHover(i); showCard(i, true); }, reducedMotion ? 0 : 700);
    }));

    if (scene) scene.setStates(states);
  }

  let lastBuilding = null;
  let lastFloor = null;
  function sync3d() {
    if (!scene) return;
    if (lastBuilding !== state.building) {
      lastBuilding = state.building;
      lastFloor = null;
      hideCard(0);
      scene.setBuilding(bInfo(), current());
      scene.setStates(states);
      scene.playIntro();
    }
    if (lastFloor !== state.floor) {
      lastFloor = state.floor;
      if (shownUnit >= 0 && current()[shownUnit]?.floor !== state.floor) hideCard(0);
      scene.isolate(state.floor);
    }
  }

  subscribe((s, patch) => {
    if (s.view !== 'building' && !('view' in patch)) { render(); return; }
    render();
    sync3d();
  });

  // ---------------- 3D lifecycle (lazy; only when the view is first opened)
  const fallback = $('#stage-fallback');
  const loadingEl = $('#stage-loading');
  const params = new URLSearchParams(location.search);
  const webgl = hasWebGL() && params.get('webgl') !== '0';
  const quality = detectQuality();
  const smallTouch = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;

  function showFallback() {
    loadingEl.classList.add('is-done');
    fallback.hidden = false;
    fallback.querySelector('img').src = bInfo().image;
    $('#load-3d').hidden = !webgl;
  }
  $('#load-3d').addEventListener('click', () => { fallback.hidden = true; loadingEl.classList.remove('is-done'); start3d(true); });

  async function start3d(force = false) {
    if (scene || loading) return loading;
    if (!webgl || (smallTouch && !force && params.get('quality') !== 'high')) { showFallback(); return null; }
    loading = (async () => {
      $('#stage-bar').style.transform = 'scaleX(0.3)';
      const [{ BuildingScene }, { createRenderer }] = await Promise.all([import('./scene-tower.js'), import('./core.js')]);
      $('#stage-bar').style.transform = 'scaleX(0.8)';
      const canvas = $('#tower-canvas');
      const renderer = createRenderer(canvas, quality);
      renderer.setClearColor(0x0e1a2b, 1);
      scene = new BuildingScene({
        canvas,
        renderer,
        quality,
        reducedMotion,
        onHover: (i, pin) => (i >= 0 ? showCard(i, pin) : !pinned && hideCard()),
        onSelect: (u) => select(u),
        onFloor: (f) => set({ floor: f }, { keepPage: true })
      });
      resize();
      lastBuilding = null;
      sync3d();
      scene.setStates(states);
      stage.classList.add('is-3d');
      $('#stage-bar').style.transform = 'scaleX(1)';
      setTimeout(() => loadingEl.classList.add('is-done'), 250);
      window.REM = Object.assign(window.REM || {}, { building: scene });
      return scene;
    })().catch((e) => {
      console.error('[REM] 3D building failed, showing 2D fallback', e);
      scene = null;
      showFallback();
    });
    return loading;
  }

  function resize() {
    if (scene) scene.resize(stage.clientWidth, stage.clientHeight);
  }
  new ResizeObserver(() => resize()).observe(stage);

  // render loop runs only while the building view is visible and no tour is open
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.01 }).observe(stage);
  let last = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!scene || !visible || state.view !== 'building' || document.hidden || onTour.isOpen()) return;
    scene.update(dt);
    scene.render();
    placeCard();
    stage.classList.toggle('is-hovering', scene.hovered >= 0);
  };
  requestAnimationFrame(frame);

  render();
  return {
    show() { start3d(); render(); sync3d(); },
    restore() { scene?.restore(); },
    render
  };
}

const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
export { money };
