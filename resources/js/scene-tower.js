// Building view: one REM building as an architectural model on a turntable.
// Every flat is an instance in a single InstancedMesh, so hover and click
// resolve straight to a unit record, and the shared filters re-tint the
// whole building in one attribute upload.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { gsap } from 'gsap';
import { clamp, damp, disposeTree } from './core.js';

// Wireframe palette
const NAVY = 0x0e1a2b;
const STONE = 0xbdb5a5;

// Architecture (metres)
const FLOOR_H = 3.2;
const LOBBY_H = 4.8;
const DEPTH = 15;
const COLUMNS = {
  // x centre, width, front balcony
  A: { x: -10.25, w: 6.0, balcony: false },
  B: { x: -3.5, w: 7.0, balcony: true },
  C: { x: 3.25, w: 6.0, balcony: false },
  D: { x: 10.0, w: 7.0, balcony: true }
};
const WIDTH = 27;
const FRONT = DEPTH / 2;

export const STATE = { TAKEN: 0, FREE: 1, MATCH: 2 };

const glassVertex = /* glsl */ `
  attribute float aState;
  attribute float aHover;
  attribute float aFloor;
  attribute float aSeed;
  uniform float uIso;
  uniform float uIntro;
  uniform float uFloors;
  varying vec2 vUv;
  varying float vState;
  varying float vHover;
  varying float vDim;
  varying float vSeed;
  varying float vOn;
  void main() {
    vUv = uv;
    vState = aState;
    vHover = aHover;
    vSeed = aSeed;
    vDim = (uIso < 0.0 || abs(aFloor - uIso) < 0.5) ? 1.0 : 0.0;
    // intro: floors switch on from the ground up
    vOn = smoothstep(0.0, 0.08, uIntro * (uFloors + 3.0) / uFloors - aFloor / uFloors - aSeed * 0.08);
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

const glassFragment = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vState;
  varying float vHover;
  varying float vDim;
  varying float vSeed;
  varying float vOn;
  void main() {
    vec2 uv = vUv;
    // dark night glass with a soft sky reflection
    vec3 glass = mix(vec3(0.035, 0.06, 0.1), vec3(0.11, 0.15, 0.22), smoothstep(0.0, 1.0, uv.y + uv.x * 0.25));
    // lit interiors: ceiling light at the top, a curtain line, warm falloff
    float ceiling = smoothstep(0.35, 1.0, uv.y);
    float curtain = smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x);
    float sill = smoothstep(0.0, 0.12, uv.y);
    vec3 free = vec3(0.92, 0.86, 0.74) * (0.7 + 0.3 * ceiling) * curtain * sill;
    vec3 match = vec3(0.86, 0.66, 0.34) * (1.0 + 0.45 * ceiling) * curtain * sill;
    vec3 hover = vec3(1.0, 0.98, 0.94) * (1.25 + 0.2 * ceiling);
    vec3 col = glass;
    if (vState > 1.5) col = match * (0.92 + 0.08 * sin(uTime * 2.0 + vSeed * 6.28));
    else if (vState > 0.5) col = free * 0.8;
    else col = glass + vec3(0.02, 0.025, 0.03) * ceiling;
    col = mix(glass, col, vOn);
    col = mix(col, hover, vHover);
    // mullion + transom
    float m = step(abs(uv.x - 0.5), 0.006) + step(abs(uv.y - 0.82), 0.008);
    col = mix(col, vec3(0.06, 0.08, 0.11), clamp(m, 0.0, 1.0) * 0.85);
    // isolation: other floors go to ghosted glass
    col = mix(glass * 0.55, col, vDim);
    // colours above are authored in sRGB; the renderer outputs linear -> sRGB
    gl_FragColor = vec4(pow(max(col, 0.0), vec3(2.2)), 1.0);
    #include <colorspace_fragment>
  }
`;

export class BuildingScene {
  constructor({ canvas, renderer, quality, reducedMotion, onHover, onSelect, onFloor, wheelZoom = true }) {
    this.wheelZoom = wheelZoom;
    this.canvas = canvas;
    this.renderer = renderer;
    this.quality = quality;
    this.reducedMotion = reducedMotion;
    this.onHover = onHover;
    this.onSelect = onSelect;
    this.onFloor = onFloor;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(NAVY);
    this.scene.fog = new THREE.Fog(NAVY, 140, 320);
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.5, 900);

    this.orbit = { theta: -0.55, phi: 1.32, radius: 120 };
    this.goal = { theta: -0.55, phi: 1.32, radius: 120 };
    this.target = new THREE.Vector3(0, 20, 0);
    this.targetGoal = new THREE.Vector3(0, 20, 0);
    this.pointer = new THREE.Vector2(9, 9);
    this.raycaster = new THREE.Raycaster();
    this.hovered = -1;
    this.iso = -1;
    this.idle = 0;
    this.enabled = true;
    this.time = 0;
    this.w = 1;
    this.h = 1;
    this.uniforms = {
      uTime: { value: 0 },
      uIso: { value: -1 },
      uIntro: { value: reducedMotion ? 1 : 0 },
      uFloors: { value: 12 }
    };

    this._lights();
    this._site();
    this._post();
    this._bind();
  }

  // ------------------------------------------------------------------ static scene
  _lights() {
    this.scene.add(new THREE.HemisphereLight(0x9fb3cc, 0x0e1a2b, 0.5));
    const moon = new THREE.DirectionalLight(0xdfe7f2, 0.85);
    moon.position.set(-60, 90, 70);
    this.scene.add(moon);
    const warm = new THREE.DirectionalLight(0xffd7a0, 0.3);
    warm.position.set(70, 20, 40);
    this.scene.add(warm);
  }

  _site() {
    const site = new THREE.Group();
    // turntable plinth: an architectural model on a dark disc with a gold edge
    const discTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      const g = c.getContext('2d');
      const r = g.createRadialGradient(256, 256, 20, 256, 256, 256);
      r.addColorStop(0, '#2a3a52');
      r.addColorStop(0.55, '#1a2840');
      r.addColorStop(1, '#122036');
      g.fillStyle = r;
      g.fillRect(0, 0, 512, 512);
      // paving grid
      g.strokeStyle = 'rgba(232,235,240,0.05)';
      g.lineWidth = 1;
      for (let i = 0; i <= 512; i += 16) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
        g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
      }
      // contact shadow under the building
      const s = g.createRadialGradient(256, 256, 30, 256, 256, 120);
      s.addColorStop(0, 'rgba(5,10,18,0.75)');
      s.addColorStop(1, 'rgba(5,10,18,0)');
      g.fillStyle = s;
      g.fillRect(0, 0, 512, 512);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    })();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(38, 38.6, 1.2, 96), [
      new THREE.MeshStandardMaterial({ color: 0x152238, roughness: 0.6, metalness: 0.2 }),
      new THREE.MeshStandardMaterial({ map: discTex, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0x0b1524 })
    ]);
    disc.position.y = -0.6;
    site.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(38.3, 0.09, 6, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xa38b57).multiplyScalar(1.3) }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.02;
    site.add(ring);

    // planters and trees (low-poly, muted)
    const leaf = new THREE.MeshStandardMaterial({ color: 0x2c4a45, roughness: 1, flatShading: true });
    const planter = new THREE.MeshStandardMaterial({ color: STONE, roughness: 0.9 });
    const treeGeo = new THREE.IcosahedronGeometry(1, 1);
    const spots = [[-22, 16], [-28, 4], [-24, -12], [24, 15], [29, -2], [22, -16], [-8, 24], [8, 25], [0, -24], [-14, -22], [15, -23]];
    spots.forEach(([x, z], i) => {
      const s = 2 + (i % 3) * 0.6;
      const t = new THREE.Mesh(treeGeo, leaf);
      t.scale.set(s, s * 1.25, s);
      t.position.set(x, s * 1.2 + 0.4, z);
      site.add(t);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.9, s * 0.95, 0.5, 18), planter);
      p.position.set(x, 0.25, z);
      site.add(p);
    });
    // entrance path
    const path = new THREE.Mesh(new THREE.BoxGeometry(6, 0.06, 30), new THREE.MeshStandardMaterial({ color: 0x3a434f, roughness: 0.8 }));
    path.position.set(-3.5, 0.03, 23);
    site.add(path);
    this.scene.add(site);
    this.site = site;
  }

  _post() {
    this.composer = null;
    if (this.quality !== 'high') return;
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.42, 0.5, 0.88);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  // ------------------------------------------------------------------ building
  /** Build (or rebuild) the model for one building and its units. */
  setBuilding(building, units) {
    if (this.building) {
      this.scene.remove(this.building);
      disposeTree(this.building);
    }
    this.units = units;
    this.floors = building.floors;
    this.uniforms.uFloors.value = this.floors;
    this.height = LOBBY_H + this.floors * FLOOR_H;
    this.iso = -1;
    this.uniforms.uIso.value = -1;
    this.hovered = -1;

    const g = new THREE.Group();
    const H = this.height;
    const concrete = new THREE.MeshStandardMaterial({ color: 0x1d2a3e, roughness: 0.85 });
    const stone = new THREE.MeshStandardMaterial({ color: STONE, roughness: 0.75 });

    // core behind the glass
    const core = new THREE.Mesh(new THREE.BoxGeometry(WIDTH - 0.6, H - 0.4, DEPTH - 0.6), concrete);
    core.position.y = H / 2;
    g.add(core);

    // lobby: tall warm glass with a canopy
    const lobby = new THREE.Mesh(new THREE.BoxGeometry(WIDTH - 1.2, LOBBY_H - 0.6, DEPTH - 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf0d9a8).multiplyScalar(0.55) }));
    lobby.position.y = (LOBBY_H - 0.6) / 2;
    g.add(lobby);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(9, 0.35, 4), stone);
    canopy.position.set(-3.5, LOBBY_H - 1.2, FRONT + 2);
    g.add(canopy);

    // floor slabs: one mesh per floor so a floor can be isolated
    this.slabs = [];
    const slabGeo = new THREE.BoxGeometry(WIDTH + 0.5, 0.32, DEPTH + 0.5);
    const balcGeo = new THREE.BoxGeometry(1, 0.28, 1.8);
    const railMat = new THREE.MeshStandardMaterial({ color: 0x9fb3cc, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.2, depthWrite: false });
    for (let f = 0; f <= this.floors; f++) {
      const mat = stone.clone();
      mat.transparent = true;
      const slab = new THREE.Mesh(slabGeo, mat);
      const y = LOBBY_H + f * FLOOR_H - 0.16;
      slab.position.y = y;
      g.add(slab);
      const extra = [];
      if (f < this.floors) {
        for (const c of Object.values(COLUMNS)) {
          if (!c.balcony || f === this.floors) continue;
          const b = new THREE.Mesh(balcGeo, mat);
          b.scale.x = c.w - 0.4;
          b.position.set(c.x, y, FRONT + 1.1);
          g.add(b);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(c.w - 0.4, 1.05, 0.05), railMat);
          rail.position.set(c.x, y + 0.66, FRONT + 1.98);
          g.add(rail);
          extra.push(b);
        }
      }
      this.slabs.push({ slab, extra, mat });
    }
    // vertical fins between flats and at the corners
    const finGeo = new THREE.BoxGeometry(0.4, H - LOBBY_H + 0.4, 0.9);
    [-13.5, -7.12, 0.12, 6.38, 13.5].forEach((x) => {
      for (const z of [FRONT + 0.2, -FRONT - 0.2]) {
        const fin = new THREE.Mesh(finGeo, stone);
        fin.position.set(z > 0 ? x : -x, LOBBY_H + (H - LOBBY_H) / 2, z);
        g.add(fin);
      }
    });
    // crown + rooftop plant
    const crown = new THREE.Mesh(new THREE.BoxGeometry(WIDTH + 0.9, 1.1, DEPTH + 0.9), stone);
    crown.position.y = H + 0.4;
    g.add(crown);
    const plant = new THREE.Mesh(new THREE.BoxGeometry(10, 2.4, 6), concrete);
    plant.position.set(4, H + 2.1, -2);
    g.add(plant);

    // ---------------- glass: every flat appears on the front, back and (corner flats) sides
    const panels = [];
    units.forEach((u, i) => {
      const c = COLUMNS[u.column];
      if (!c) return;
      const y = LOBBY_H + (u.floor - 1) * FLOOR_H + FLOOR_H / 2;
      panels.push({ i, x: c.x, y, z: FRONT + 0.02, ry: 0, w: c.w - 0.5 });
      panels.push({ i, x: -c.x, y, z: -FRONT - 0.02, ry: Math.PI, w: c.w - 0.5 });
      if (u.column === 'A') panels.push({ i, x: -WIDTH / 2 - 0.02, y, z: 2.5, ry: -Math.PI / 2, w: 8 }, { i: -1, x: -WIDTH / 2 - 0.02, y, z: -4.2, ry: -Math.PI / 2, w: 4.5, seedFrom: i });
      if (u.column === 'D') panels.push({ i, x: WIDTH / 2 + 0.02, y, z: 2.5, ry: Math.PI / 2, w: 8 }, { i: -1, x: WIDTH / 2 + 0.02, y, z: -4.2, ry: Math.PI / 2, w: 4.5, seedFrom: i });
    });
    const count = panels.length;
    const geo = new THREE.PlaneGeometry(1, FLOOR_H - 0.55);
    const aState = new Float32Array(count);
    const aHover = new Float32Array(count);
    const aFloor = new Float32Array(count);
    const aSeed = new Float32Array(count);
    const mat = new THREE.ShaderMaterial({ vertexShader: glassVertex, fragmentShader: glassFragment, uniforms: this.uniforms });
    const glass = new THREE.InstancedMesh(geo, mat, count);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    panels.forEach((p, k) => {
      q.setFromEuler(e.set(0, p.ry, 0));
      m4.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(p.w, 1, 1));
      glass.setMatrixAt(k, m4);
      const u = units[p.i >= 0 ? p.i : p.seedFrom];
      aFloor[k] = u.floor;
      aSeed[k] = ((u.floor * 7 + u.column.charCodeAt(0) * 3) % 13) / 13;
    });
    geo.setAttribute('aState', new THREE.InstancedBufferAttribute(aState, 1));
    geo.setAttribute('aHover', new THREE.InstancedBufferAttribute(aHover, 1));
    geo.setAttribute('aFloor', new THREE.InstancedBufferAttribute(aFloor, 1));
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(aSeed, 1));
    glass.instanceMatrix.needsUpdate = true;
    glass.computeBoundingSphere();
    g.add(glass);
    this.glass = glass;
    this.panels = panels;

    // isolated-floor outline
    this.isoFrame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(WIDTH + 1.6, FLOOR_H + 0.2, DEPTH + 4.4)),
      new THREE.LineBasicMaterial({ color: 0xc2a76e, transparent: true, opacity: 0 })
    );
    this.isoFrame.position.z = 1.1;
    g.add(this.isoFrame);

    this.scene.add(g);
    this.building = g;
    this._fitGoal(true);
  }

  /** states[i] for each unit: STATE.TAKEN | FREE | MATCH */
  setStates(states) {
    this.states = states;
    const a = this.glass.geometry.attributes.aState;
    this.panels.forEach((p, k) => {
      a.array[k] = p.i >= 0 ? states[p.i] : Math.min(states[p.seedFrom], 1);
    });
    a.needsUpdate = true;
  }

  setHover(i) {
    if (i === this.hovered) return;
    this.hovered = i;
    const a = this.glass.geometry.attributes.aHover;
    this.panels.forEach((p, k) => (a.array[k] = p.i === i && i >= 0 ? 1 : 0));
    a.needsUpdate = true;
  }

  /** Isolate one floor (or null for the whole building) and fly the camera to it. */
  isolate(floor) {
    this.iso = floor ?? -1;
    gsap.to(this.uniforms.uIso, { value: this.iso, duration: 0.01 });
    this.slabs.forEach(({ mat }, f) => {
      const near = floor == null || f === floor - 1 || f === floor;
      gsap.to(mat, { opacity: near ? 1 : 0.18, duration: this.reducedMotion ? 0 : 0.5 });
    });
    gsap.to(this.isoFrame.material, { opacity: floor == null ? 0 : 0.85, duration: 0.4 });
    if (floor != null) this.isoFrame.position.y = LOBBY_H + (floor - 1) * FLOOR_H + FLOOR_H / 2 - 0.05;
    this._fitGoal();
  }

  _fitGoal(instant = false) {
    const vfov = THREE.MathUtils.degToRad(this.camera.fov);
    const aspect = this.w / this.h;
    if (this.iso < 0) {
      const H = this.height + 4;
      const byH = (H * 0.72) / Math.tan(vfov / 2);
      const byW = (50 * 0.62) / (Math.tan(vfov / 2) * aspect);
      this.goal.radius = Math.max(byH, byW);
      this.goal.phi = 1.32;
      this.targetGoal.set(0, H * 0.42, 0);
    } else {
      const y = LOBBY_H + (this.iso - 1) * FLOOR_H + FLOOR_H / 2;
      const byW = (48 * 0.62) / (Math.tan(vfov / 2) * aspect);
      this.goal.radius = Math.max(88, byW);
      this.goal.phi = 1.2;
      this.targetGoal.set(0, y, 0);
      // face the front facade
      this.goal.theta = Math.round((this.goal.theta) / (Math.PI * 2)) * Math.PI * 2 - 0.35;
    }
    this.baseRadius = this.goal.radius;
    if (instant) {
      Object.assign(this.orbit, this.goal);
      this.target.copy(this.targetGoal);
    }
  }

  // ------------------------------------------------------------------ controls
  zoom(dir) {
    this.goal.radius = clamp(this.goal.radius * (dir > 0 ? 0.8 : 1.25), 22, this.baseRadius * 1.6);
    this.idle = 0;
  }

  reset() {
    this.goal.theta = -0.55;
    this.onFloor?.(null);
    this.isolate(null);
  }

  playIntro() {
    if (this.reducedMotion) return;
    this.uniforms.uIntro.value = 0;
    gsap.to(this.uniforms.uIntro, { value: 1, duration: 2.4, ease: 'power2.out', delay: 0.2 });
    this.orbit.theta = this.goal.theta - 0.7;
    this.orbit.radius = this.goal.radius * 1.25;
  }

  _bind() {
    const el = this.canvas;
    this.drag = null;
    this._down = (e) => {
      if (!this.enabled) return;
      this.drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId, type: e.pointerType };
      el.setPointerCapture?.(e.pointerId);
    };
    this._move = (e) => {
      const r = el.getBoundingClientRect();
      this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.pointerPx = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (!this.drag || e.pointerId !== this.drag.id) return;
      const dx = e.clientX - this.drag.x;
      const dy = e.clientY - this.drag.y;
      this.drag.moved += Math.abs(dx) + Math.abs(dy);
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
      this.goal.theta -= dx * 0.006;
      this.goal.phi = clamp(this.goal.phi - dy * 0.004, 0.75, 1.52);
      this.idle = 0;
    };
    this._up = (e) => {
      if (!this.drag || e.pointerId !== this.drag.id) return;
      const click = this.drag.moved < 6;
      const type = this.drag.type;
      this.drag = null;
      if (!click || !this.enabled) return;
      // touch: first tap shows the card, the card's buttons do the rest
      const i = this._pick();
      if (i < 0) { this.onHover?.(-1); return; }
      if (type === 'touch') { this.setHover(i); this.onHover?.(i, true); return; }
      this.onSelect?.(this.units[i]);
    };
    this._leave = () => { this.pointer.set(9, 9); };
    this._wheel = (e) => {
      if (!this.enabled || !this.wheelZoom) return;
      e.preventDefault();
      this.goal.radius = clamp(this.goal.radius * (1 + Math.sign(e.deltaY) * 0.08), 22, this.baseRadius * 1.6);
      this.idle = 0;
    };
    el.addEventListener('pointerdown', this._down);
    el.addEventListener('pointermove', this._move);
    el.addEventListener('pointerup', this._up);
    el.addEventListener('pointercancel', this._up);
    el.addEventListener('pointerleave', this._leave);
    el.addEventListener('wheel', this._wheel, { passive: false });
  }

  _pick() {
    if (!this.glass || Math.abs(this.pointer.x) > 1) return -1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObject(this.glass, false);
    for (const h of hits) {
      const p = this.panels[h.instanceId];
      if (p.i < 0) return -1;
      const u = this.units[p.i];
      if (this.iso >= 0 && u.floor !== this.iso) return -1;
      return this.states?.[p.i] === STATE.TAKEN ? -1 : p.i;
    }
    return -1;
  }

  // ------------------------------------------------------------------ flight into a flat
  /** Dolly the camera up to a flat's front window. Resolves when it arrives. */
  flyTo(unit) {
    const c = COLUMNS[unit.column];
    const y = LOBBY_H + (unit.floor - 1) * FLOOR_H + FLOOR_H / 2;
    this.enabled = false;
    const win = new THREE.Vector3(c.x, y, FRONT);
    const endPos = win.clone().add(new THREE.Vector3(0, 0.2, c.balcony ? 3.2 : 2.2));
    const startPos = this.camera.position.clone();
    const startTarget = this.target.clone();
    const mid = startPos.clone().lerp(endPos, 0.5);
    mid.y = Math.max(mid.y, y + 6);
    mid.z = Math.max(mid.z, FRONT + 30);
    const curve = new THREE.CatmullRomCurve3([startPos, mid, endPos]);
    const s = { p: 0 };
    this.flying = true;
    return new Promise((resolve) => {
      gsap.to(s, {
        p: 1,
        duration: this.reducedMotion ? 0.01 : 1.9,
        ease: 'power2.inOut',
        onUpdate: () => {
          curve.getPointAt(s.p, this.camera.position);
          this.target.lerpVectors(startTarget, win, Math.min(1, s.p * 1.4));
          this.camera.lookAt(this.target);
        },
        onComplete: resolve
      });
    });
  }

  /** Put the camera back on its orbit after a tour. */
  restore() {
    this.flying = false;
    this.enabled = true;
    // continue from the window: the orbit eases back from close range
    const off = this.camera.position.clone().sub(this.targetGoal);
    const sph = new THREE.Spherical().setFromVector3(off);
    this.orbit.radius = sph.radius;
    this.orbit.phi = sph.phi;
    this.orbit.theta = sph.theta;
    this.goal.theta = sph.theta;
    this.target.copy(this.targetGoal);
  }

  // ------------------------------------------------------------------ frame
  resize(w, h) {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    this.renderer.setSize(this.w, this.h, false);
    this.composer?.setSize(this.w, this.h);
    this.composer?.setPixelRatio(this.renderer.getPixelRatio());
    this.camera.aspect = this.w / this.h;
    this.camera.fov = this.h > this.w ? 38 : 30;
    this.camera.updateProjectionMatrix();
    if (this.units) this._fitGoal(false);
  }

  /** Screen position (canvas px) of a flat's front window. */
  project(i) {
    const u = this.units[i];
    const c = COLUMNS[u.column];
    const y = LOBBY_H + (u.floor - 1) * FLOOR_H + FLOOR_H / 2;
    // pick whichever of the front/back window faces the camera
    const front = new THREE.Vector3(c.x, y, FRONT);
    const back = new THREE.Vector3(-c.x, y, -FRONT);
    const v = front.distanceTo(this.camera.position) < back.distanceTo(this.camera.position) ? front : back;
    v.project(this.camera);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h, visible: v.z < 1 };
  }

  update(dt) {
    this.time += dt;
    this.uniforms.uTime.value = this.time;
    if (this.flying) return;
    this.idle += dt;
    // a slow turntable drift when nobody is touching it
    if (!this.reducedMotion && this.idle > 4 && !this.drag && this.hovered < 0) this.goal.theta -= dt * 0.04;
    const lam = this.reducedMotion ? 30 : 5;
    this.orbit.theta = damp(this.orbit.theta, this.goal.theta, lam, dt);
    this.orbit.phi = damp(this.orbit.phi, this.goal.phi, lam, dt);
    this.orbit.radius = damp(this.orbit.radius, this.goal.radius, lam * 0.8, dt);
    this.target.x = damp(this.target.x, this.targetGoal.x, lam, dt);
    this.target.y = damp(this.target.y, this.targetGoal.y, lam, dt);
    this.target.z = damp(this.target.z, this.targetGoal.z, lam, dt);
    const { theta, phi, radius } = this.orbit;
    this.camera.position.set(
      this.target.x + radius * Math.sin(phi) * Math.sin(theta),
      this.target.y + radius * Math.cos(phi),
      this.target.z + radius * Math.sin(phi) * Math.cos(theta)
    );
    this.camera.lookAt(this.target);

    // hover (mouse only; touch picks on tap)
    if (this.enabled && !this.drag && this.pointerType !== 'touch' && matchMedia('(hover: hover)').matches) {
      const i = this._pick();
      if (i !== this.hovered) {
        this.setHover(i);
        this.onHover?.(i);
      }
    }
  }

  render() {
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    const el = this.canvas;
    el.removeEventListener('pointerdown', this._down);
    el.removeEventListener('pointermove', this._move);
    el.removeEventListener('pointerup', this._up);
    el.removeEventListener('pointercancel', this._up);
    el.removeEventListener('pointerleave', this._leave);
    el.removeEventListener('wheel', this._wheel);
    disposeTree(this.scene);
    this.composer?.dispose();
  }
}
