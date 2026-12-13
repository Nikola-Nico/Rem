// Interior scene: a furnished studio suite, built from the reference photos.
// Loaded lazily (dynamic import) the first time a visitor enters a residence.
//
// Coordinates (metres): x across the room (-2.2 left wall .. 2.2 right wall),
// z along it (-4.2 balcony glass .. 4.2 entrance), y up (ceiling 2.8).
import * as THREE from 'three';
import { gsap } from 'gsap';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Assets, clamp, damp, disposeTree } from './core.js';
import { hud } from './tour.js';
import { t } from './i18n.js';

// Swap any of these for Higgsfield outputs (or .ktx2) with the same name.
const T = '/assets/textures/';
const TEXTURES = {
  walnut: T + 'walnut-veneer.webp',
  walnutRough: T + 'walnut-veneer-rough.webp',
  marble: T + 'marble-floor-tile.webp',
  carpet: T + 'carpet-plum-geometric.webp',
  mosaic: T + 'mosaic-brown.webp',
  granite: T + 'granite-black.webp',
  headboard: T + 'headboard-cream-panel.webp',
  curtainPlum: T + 'curtain-plum.webp',
  curtainSheer: T + 'curtain-sheer.webp',
  fabricCream: T + 'fabric-cream.webp',
  linen: T + 'linen-white.webp',
  damask: T + 'fabric-damask-mauve.webp',
  wall: T + 'wall-cream.webp',
  mauveWall: T + 'wall-mauve-texture.webp',
  bathTile: T + 'bath-wall-tile.webp',
  backdrop: '/assets/images/backdrop-skyline-day.webp'
};

const H = 2.8; // ceiling
const EYE = 1.6;

const VIEWPOINTS = [
  { name: 'Bedroom', pos: [-1.15, EYE, 0.35], yaw: -0.95, pitch: -0.1 },
  { name: 'Living / Dining', pos: [0.2, EYE, -3.9], yaw: 2.98, pitch: -0.1 },
  { name: 'Kitchen', pos: [0.0, EYE, 0.85], yaw: 2.4, pitch: -0.12 },
  { name: 'Bathroom', pos: [0.6, EYE, 1.98], yaw: -2.55, pitch: -0.1 },
  { name: 'Balcony', pos: [0.0, EYE, -5.0], yaw: 0.25, pitch: -0.12 }
];
const ARRIVAL = 1;

const HOTSPOTS = [
  { pos: [1.0, 0.95, -1.7], room: 'Bedroom', title: 'King bed', body: 'A tall upholstered headboard with soft concealed lighting, and bedside lamps on both sides.' },
  { pos: [-2.04, 1.55, -1.75], room: 'Living / Dining', title: 'Walnut media wall', body: 'A wall-mounted TV set into warm walnut panelling, facing the bed.' },
  { pos: [-1.45, 0.95, -3.35], room: 'Living / Dining', title: 'Dining for two', body: 'A round table by the glass, with daylight and the city in view.' },
  { pos: [-1.95, 1.05, 2.0], room: 'Kitchen', title: 'Fully equipped kitchen', body: 'Four-burner hob, sink and coffee station, with walnut cabinets under a black granite counter.' },
  { pos: [1.6, 2.05, 3.75], room: 'Bathroom', title: 'Rain shower', body: 'A walk-in glass shower with rain head and hand shower, against warm stone-look tiles.' },
  { pos: [1.2, 1.05, 1.7], room: 'Bathroom', title: 'Black granite vanity', body: 'A stone vanity with a wide mirror, beside a brown mosaic feature wall.' },
  { pos: [0.0, 1.25, -4.95], room: 'Balcony', title: 'Private balcony with city view', body: 'Floor-to-ceiling glass doors open onto a furnished balcony for two.' }
];

// Walkable areas and obstacles for first-person movement (x0, x1, z0, z1).
const WALKABLE = [
  [-1.95, 1.95, -3.95, 0.75], // bedroom + living
  [-1.35, 0.05, 0.6, 3.95], // entrance corridor + kitchen aisle
  [-0.1, 0.7, 2.05, 2.75], // bathroom doorway
  [0.55, 1.6, 1.95, 3.15], // bathroom
  [-0.8, 0.8, -4.6, -3.8], // balcony doorway
  [-1.95, 1.95, -5.75, -4.4] // balcony
];
const OBSTACLES = [
  [-0.15, 2.2, -2.9, -0.6], // bed
  [1.6, 2.2, -3.4, -0.1], // nightstands
  [-2.2, -0.55, -4.2, -2.55], // dining set
  [-2.2, -1.15, -0.35, 0.9], // vanity + chair
  [-1.55, -0.45, -5.9, -5.0], // balcony chair L
  [0.45, 1.55, -5.9, -5.0] // balcony chair R
];

export class ApartmentScene {
  constructor({ renderer, quality, reducedMotion, onProgress }) {
    this.renderer = renderer;
    this.quality = quality;
    this.reducedMotion = reducedMotion;
    this.assets = new Assets(renderer, onProgress);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(70, 1, 0.05, 400);
    this.camera.rotation.order = 'YXZ';
    this.look = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0 };
    this.keys = new Set();
    this.occluders = [];
    this.markers = [];
    this.hotspotEls = [];
    this.markerEls = [];
    this.frame = 0;
    this.current = ARRIVAL;
    this.gliding = null;
    this._bind();
  }

  // ------------------------------------------------------------------ build
  async build() {
    const tx = {};
    const repeatFor = { marble: [3.7, 7], carpet: [2.2, 2.6], mosaic: [4, 4], wall: [3, 2], bathTile: [2, 2.4] };
    const linear = new Set(['walnutRough']);
    await Promise.all(Object.entries(TEXTURES).map(async ([k, url]) => {
      tx[k] = await this.assets.texture(url, { srgb: !linear.has(k), repeat: repeatFor[k] || [1, 1] });
    }));
    this.tx = tx;

    const high = this.quality === 'high';
    this.renderer.shadowMap.enabled = high;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.32;

    this._materials();
    this._shell();
    this._windowWall();
    this._bedroom();
    this._living();
    this._kitchen();
    this._bathroom();
    this._balcony();
    this._lights();
    this._markers();
    this.resize(window.innerWidth, window.innerHeight);
    // compile everything now so the first frame after the veil is smooth
    this.renderer.compile(this.scene, this.camera);
  }

  _canvas(w, h, draw, srgb = true) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 8;
    return t;
  }

  _materials() {
    const tx = this.tx;
    // Baked-looking ambient occlusion for walls: darker into corners, floor and ceiling.
    const ao = this._canvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      const edge = (x0, y0, x1, y1, a) => {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, `rgba(0,0,0,${a})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      };
      edge(0, h, 0, h * 0.82, 0.55); // floor
      edge(0, 0, 0, h * 0.1, 0.35); // ceiling
      edge(0, 0, w * 0.08, 0, 0.4); // corners
      edge(w, 0, w * 0.92, 0, 0.4);
    }, false);
    this.aoTex = ao;
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const walnutTex = (rot = 0, rx = 1, ry = 1) => {
      const t = tx.walnut.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.rotation = rot;
      t.needsUpdate = true;
      return t;
    };
    this.walnutTex = walnutTex;
    this.m = {
      wall: std({ map: tx.wall, aoMap: ao, aoMapIntensity: 0.9, roughness: 0.92 }),
      ceiling: std({ color: 0xf1ece4, roughness: 0.95, aoMap: ao, aoMapIntensity: 0.4 }),
      marble: std({ map: tx.marble, roughness: 0.16, metalness: 0.0, envMapIntensity: 1.2 }),
      carpet: std({ map: tx.carpet, roughness: 1, color: 0xf0f0f0 }),
      walnut: std({ map: tx.walnut, roughnessMap: tx.walnutRough, roughness: 0.9, metalness: 0.0 }),
      walnutPanel: std({ map: walnutTex(0, 1, 1), roughnessMap: tx.walnutRough, roughness: 0.75 }),
      headboard: std({ map: tx.headboard, roughness: 0.95 }),
      mauveWall: std({ map: tx.mauveWall, roughness: 0.95 }),
      cream: std({ map: tx.fabricCream, roughness: 1 }),
      linen: std({ map: tx.linen, roughness: 0.85, color: 0xffffff }),
      damask: std({ map: tx.damask, roughness: 0.9 }),
      mauveFabric: std({ color: 0xa47b8c, roughness: 0.95 }),
      granite: std({ map: tx.granite, roughness: 0.12, envMapIntensity: 1.4 }),
      creamGloss: std({ color: 0xefe7d8, roughness: 0.28, envMapIntensity: 0.9 }),
      backsplash: std({ map: tx.bathTile, color: 0xfff6ea, roughness: 0.2 }),
      steel: std({ color: 0xbdbdbd, metalness: 1, roughness: 0.28 }),
      chrome: std({ color: 0xffffff, metalness: 1, roughness: 0.08 }),
      blackGlass: std({ color: 0x050505, roughness: 0.06, metalness: 0.3 }),
      mosaic: std({ map: tx.mosaic, roughness: 0.35, envMapIntensity: 1 }),
      bathTile: std({ map: tx.bathTile, roughness: 0.3, aoMap: ao, aoMapIntensity: 0.6 }),
      porcelain: std({ color: 0xf6f6f3, roughness: 0.12, envMapIntensity: 1.2 }),
      frame: std({ color: 0xd4d4d2, metalness: 0.6, roughness: 0.35 }),
      glass: new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.02, metalness: 0.9, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide }),
      mirror: std({ color: 0xe4e7e9, metalness: 1, roughness: 0.04, envMapIntensity: 3.2 }),
      darkWood: std({ color: 0x2a1a12, roughness: 0.4 }),
      shade: std({ color: 0xfff1de, emissive: 0xffd8a8, emissiveIntensity: 1.6, roughness: 1, side: THREE.DoubleSide }),
      led: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.45, 1.05) }),
      downlight: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.7) }),
      outdoor: std({ color: 0x3c3c3e, roughness: 0.7 }),
      balconyFloor: std({ color: 0x9a9690, roughness: 0.8 }),
      concrete: std({ color: 0xc8c6c2, roughness: 0.9 }),
      blob: new THREE.MeshBasicMaterial({ map: this._blobTex(), transparent: true, depthWrite: false, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -2, color: 0x000000 })
    };
    this.m.curtainPlum = std({ map: tx.curtainPlum, roughness: 1, side: THREE.DoubleSide });
    this.m.sheer = std({ map: tx.curtainSheer, transparent: true, roughness: 1, side: THREE.DoubleSide, depthWrite: false });
  }

  _blobTex() {
    return this._canvas(128, 128, (ctx) => {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }, false);
  }

  // helpers ----------------------------------------------------------------
  box(w, h, d, mat, x, y, z, { cast = true, receive = true, occlude = false, round = 0, parent = this.scene } = {}) {
    const geo = round ? new RoundedBoxGeometry(w, h, d, 3, round) : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    if (occlude) this.occluders.push(mesh);
    return mesh;
  }

  plane(w, h, mat, x, y, z, rx = 0, ry = 0, { receive = true, occlude = false, uv2 = false } = {}) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, 0);
    mesh.receiveShadow = receive;
    this.scene.add(mesh);
    if (occlude) this.occluders.push(mesh);
    return mesh;
  }

  blob(x, z, w, d) {
    const p = this.plane(w, d, this.m.blob, x, 0.006, z, -Math.PI / 2, 0, { receive: false });
    p.renderOrder = 1;
  }

  /** a wall plane with its own tiled map (keeps texel density right) */
  wall(w, h, x, y, z, ry, mat = this.m.wall, density = 1.4) {
    const mm = mat.clone();
    if (mat.map) {
      mm.map = mat.map.clone();
      mm.map.needsUpdate = true;
      mm.map.repeat.set(w / density, h / density);
    }
    return this.plane(w, h, mm, x, y, z, 0, ry, { occlude: true });
  }

  // ------------------------------------------------------------------ shell
  _shell() {
    const m = this.m;
    // floors: marble everywhere, carpet over the bedroom/living zone
    this.plane(4.4, 8.4, m.marble, 0, 0, 0, -Math.PI / 2);
    const carpet = this.plane(4.1, 4.9, m.carpet, 0, 0.004, -1.6, -Math.PI / 2);
    carpet.renderOrder = 0;
    // ceiling with downlights
    this.plane(4.4, 8.4, m.ceiling, 0, H, 0, Math.PI / 2, 0, { receive: false });
    for (const [x, z] of [[0.6, -2.4], [0.6, -0.4], [-0.9, -2.2], [-0.6, 1.6], [-0.6, 3.2], [1.25, 2.4]]) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), m.downlight);
      d.rotation.x = Math.PI / 2;
      d.position.set(x, H - 0.002, z);
      this.scene.add(d);
    }
    // AC grilles (as in the photos)
    const grille = this._canvas(256, 32, (ctx, w, h) => {
      ctx.fillStyle = '#e9e5de';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#5a5855';
      for (let x = 4; x < w - 4; x += 5) ctx.fillRect(x, 5, 2, h - 10);
    });
    const gm = new THREE.MeshStandardMaterial({ map: grille, roughness: 0.8 });
    this.plane(1.3, 0.16, gm, -0.9, H - 0.003, 0.4, Math.PI / 2, 0, { receive: false });

    // main walls
    this.wall(8.4, H, -2.2, H / 2, 0, Math.PI / 2); // left
    this.wall(5.6, H, 2.2, H / 2, -1.4, -Math.PI / 2); // right (bedroom part)
    this.wall(2.5, H, -0.95, H / 2, 4.2, Math.PI); // entrance wall
    // skirting (walnut) along the long walls
    this.box(0.02, 0.09, 8.4, m.walnut, -2.19, 0.045, 0, { cast: false });
    this.box(0.02, 0.09, 5.6, m.walnut, 2.19, 0.045, -1.4, { cast: false });

    // entrance door (chevron walnut)
    const door = this._canvas(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#3a2214';
      ctx.fillRect(0, 0, w, h);
    });
    door.dispose();
    const chevL = new THREE.MeshStandardMaterial({ map: this.walnutTex(Math.PI / 4, 0.6, 1.2), roughness: 0.6 });
    const chevR = new THREE.MeshStandardMaterial({ map: this.walnutTex(-Math.PI / 4, 0.6, 1.2), roughness: 0.6 });
    this.plane(0.46, 2.15, chevL, -0.88, 1.075, 4.19, 0, Math.PI);
    this.plane(0.46, 2.15, chevR, -0.42, 1.075, 4.19, 0, Math.PI);
    this.box(1.06, 0.06, 0.06, m.darkWood, -0.65, 2.18, 4.17, { cast: false });
    this.box(0.06, 2.2, 0.06, m.darkWood, -1.15, 1.1, 4.17, { cast: false });
    this.box(0.06, 2.2, 0.06, m.darkWood, -0.15, 1.1, 4.17, { cast: false });
    this.box(0.02, 0.3, 0.02, m.steel, -0.25, 1.05, 4.14, { cast: false });
  }

  _windowWall() {
    const m = this.m;
    const z = -4.2;
    // frames: perimeter, mullions, transom; centre panel is the open door
    const bars = [
      [4.4, 0.08, 0, H - 0.04], [4.4, 0.06, 0, 0.03], [4.4, 0.06, 0, 2.3]
    ];
    bars.forEach(([w, h, x, y]) => this.box(w, h, 0.08, m.frame, x, y, z, { cast: false }));
    for (const x of [-2.16, -0.85, 0.85, 2.16]) this.box(0.07, H, 0.08, m.frame, x, H / 2, z, { cast: false });
    // fixed glass panels (left, right, transom)
    this.plane(1.3, 2.25, m.glass, -1.5, 1.15, z, 0, 0, { receive: false });
    this.plane(1.3, 2.25, m.glass, 1.5, 1.15, z, 0, 0, { receive: false });
    this.plane(4.3, 0.45, m.glass, 0, 2.55, z, 0, 0, { receive: false });
    // the opened door panel, slid behind the right fixed pane
    this.plane(1.6, 2.25, m.glass, 1.2, 1.15, z - 0.07, 0, 0, { receive: false });
    this.box(0.04, 2.25, 0.05, m.frame, 0.42, 1.15, z - 0.07, { cast: false });
    this.box(0.02, 0.18, 0.04, m.steel, 0.5, 1.1, z - 0.02, { cast: false });

    // curtains: plum outer, sheer inner, both gathered to the sides
    const curtain = (w, x, mat, depth, folds, seg = 48) => {
      const g = new THREE.PlaneGeometry(w, H - 0.12, seg, 1);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const px = p.getX(i);
        p.setZ(i, Math.sin((px / w) * Math.PI * 2 * folds) * depth);
      }
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, mat);
      mesh.position.set(x, (H - 0.12) / 2, z + 0.22);
      mesh.castShadow = mat === m.curtainPlum;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
      return mesh;
    };
    curtain(0.6, -1.88, m.curtainPlum, 0.06, 4.5);
    curtain(0.6, 1.88, m.curtainPlum, 0.06, 4.5);
    curtain(0.9, -1.35, m.sheer, 0.04, 6).position.z = z + 0.14;
    curtain(0.9, 1.35, m.sheer, 0.04, 6).position.z = z + 0.14;
    this.box(4.4, 0.1, 0.32, m.ceiling, 0, H - 0.05, z + 0.17, { cast: false });

    // city backdrop (day): a wide curved panorama so no edge is ever visible
    const bd = this.tx.backdrop;
    bd.wrapS = THREE.MirroredRepeatWrapping;
    bd.wrapT = THREE.ClampToEdgeWrapping;
    const R = 150;
    const HB = 135; // image height in metres
    const HC = 300; // cylinder height; below the image the bottom row (water) is clamped
    bd.repeat.set(2, HC / HB);
    bd.offset.set(0, 1 - HC / HB);
    const arc = Math.PI * 1.25;
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, HC, 64, 1, true, Math.PI - arc / 2, arc),
      new THREE.MeshBasicMaterial({ map: bd, fog: false, side: THREE.BackSide, color: 0xf4f4f4 })
    );
    // horizon sits a little below eye level: the view from a high floor
    back.position.set(0, EYE - 4 - HB * 0.36 + HB - HC / 2, -4);
    this.scene.add(back);
    this.scene.background = new THREE.Color().setStyle('rgb(118,164,212)', THREE.SRGBColorSpace);
  }

  _bedroom() {
    const m = this.m;
    const bx = 1.03;
    const bz = -1.75;
    // headboard wall: textured mauve, tall cream padded panels, walnut cornice + LED
    this.plane(3.3, H, m.mauveWall, 2.195, H / 2, bz, 0, -Math.PI / 2, { occlude: true });
    const panelCount = 6;
    const pw = 3.1 / panelCount;
    for (let i = 0; i < panelCount; i++) {
      const z = bz - 1.55 + pw * (i + 0.5);
      this.box(0.09, 1.95, pw - 0.015, m.headboard, 2.15, 0.38 + 0.975, z, { round: 0.035 });
    }
    this.box(0.18, 0.1, 3.3, m.walnut, 2.11, 2.4, bz);
    this.box(0.02, 0.02, 3.2, m.led, 2.04, 2.34, bz, { cast: false, receive: false });

    // bed
    this.box(2.1, 0.42, 2.0, m.cream, bx, 0.21, bz, { round: 0.02 });
    this.box(2.06, 0.26, 1.96, m.linen, bx, 0.55, bz, { round: 0.08 });
    this.box(1.55, 0.06, 2.02, m.linen, bx - 0.25, 0.69, bz, { round: 0.03 });
    // runner across the foot, draping down both sides
    this.box(0.58, 0.02, 2.06, m.damask, bx - 0.62, 0.73, bz, { cast: false });
    this.box(0.58, 0.32, 0.02, m.damask, bx - 0.62, 0.57, bz - 1.04, { cast: false });
    this.box(0.58, 0.32, 0.02, m.damask, bx - 0.62, 0.57, bz + 1.04, { cast: false });
    // pillows and cushions
    for (const dz of [-0.48, 0.48]) {
      const p = this.box(0.2, 0.5, 0.78, m.linen, 1.88, 0.92, bz + dz, { round: 0.09 });
      p.rotation.z = 0.32;
      const p2 = this.box(0.18, 0.44, 0.7, m.linen, 1.72, 0.86, bz + dz * 0.98, { round: 0.08 });
      p2.rotation.z = 0.25;
      const c = this.box(0.12, 0.46, 0.46, m.damask, 1.55, 0.92, bz + dz * 0.75, { round: 0.06 });
      c.rotation.set(Math.PI / 4, 0, 0.28);
    }
    this.blob(bx, bz, 2.7, 2.6);

    // nightstands + lamps
    for (const z of [-3.05, -0.45]) {
      this.box(0.46, 0.55, 0.46, m.walnut, 1.95, 0.275, z);
      this.box(0.3, 0.012, 0.36, m.darkWood, 1.72, 0.4, z, { cast: false });
      this.box(0.04, 0.4, 0.04, m.chrome, 1.95, 0.75, z);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.28, 32, 1, true), m.shade);
      shade.position.set(1.95, 1.05, z);
      this.scene.add(shade);
      this.blob(1.95, z, 0.75, 0.75);
    }

    // wardrobe on the bathroom's outer wall, with geometric lattice panel
    const lattice = this._canvas(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#5a3a24';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#b8966a';
      ctx.lineWidth = 2;
      const s = 64;
      for (let y = -s; y < h + s; y += s) for (let x = -s; x < w + s; x += s) {
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const r = i % 2 ? s * 0.28 : s * 0.5;
          ctx.lineTo(x + s / 2 + Math.cos(a) * r, y + s / 2 + Math.sin(a) * r);
        }
        ctx.stroke();
      }
    });
    this.box(1.9, 2.5, 0.6, m.walnut, 1.25, 1.25, 1.1, { occlude: true });
    this.plane(0.75, 2.2, new THREE.MeshStandardMaterial({ map: lattice, roughness: 0.6 }), 0.75, 1.25, 0.795, 0, Math.PI);
    this.plane(0.75, 2.2, m.mirror, 1.6, 1.25, 0.795, 0, Math.PI);
    this.box(1.9, 0.3, 0.62, m.walnut, 1.25, 2.65, 1.1, { cast: false });
  }

  _living() {
    const m = this.m;
    // walnut media wall + TV
    this.box(0.07, 2.55, 1.75, m.walnutPanel, -2.16, 1.275, -1.75, { occlude: true });
    this.box(0.04, 0.03, 1.7, m.darkWood, -2.12, 2.0, -1.75, { cast: false });
    const tv = this._canvas(1024, 576, (ctx, w, h) => {
      ctx.fillStyle = '#070708';
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.6);
      g.addColorStop(0, 'rgba(255,255,255,0.05)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ededed';
      ctx.textAlign = 'center';
      ctx.font = '300 150px "Cormorant Garamond", serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '40px';
      ctx.fillText('REM', w / 2 + 20, h / 2 + 30);
      ctx.font = '400 20px "Montserrat", sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '9px';
      ctx.fillStyle = '#8a8a8a';
      ctx.fillText('WELCOME HOME', w / 2 + 4, h / 2 + 90);
    });
    this.box(0.04, 0.66, 1.16, m.blackGlass, -2.11, 1.38, -1.75);
    this.plane(1.1, 0.62, new THREE.MeshBasicMaterial({ map: tv, color: 0xcccccc }), -2.088, 1.38, -1.75, 0, Math.PI / 2, { receive: false });
    this.box(0.4, 0.05, 1.4, m.walnut, -1.98, 0.42, -1.75);
    this.box(0.02, 0.08, 0.3, m.blackGlass, -1.9, 0.48, -1.95, { cast: false });

    // vanity desk + mirror + lamp + mauve chair
    const vz = 0.25;
    this.box(0.5, 0.04, 1.15, m.walnut, -1.95, 0.76, vz);
    this.box(0.46, 0.14, 1.1, m.walnut, -1.96, 0.67, vz);
    for (const [dx, dz] of [[-0.2, -0.52], [-0.2, 0.52], [0.2, -0.52], [0.2, 0.52]]) this.box(0.04, 0.6, 0.04, m.darkWood, -1.95 + dx, 0.3, vz + dz);
    this.box(0.05, 1.05, 0.85, m.walnut, -2.17, 1.62, vz - 0.05, { occlude: true });
    this.plane(0.72, 0.92, m.mirror, -2.14, 1.62, vz - 0.05, 0, Math.PI / 2, { receive: false });
    this.box(0.03, 0.34, 0.03, m.chrome, -2.0, 0.95, vz + 0.42);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 28, 1, true), m.shade);
    shade.position.set(-2.0, 1.2, vz + 0.42);
    this.scene.add(shade);
    this._chair(-1.5, vz, Math.PI / 2, m.mauveFabric, true);
    this.blob(-1.8, vz, 1.1, 1.4);

    // painting above the dining table (subtle colour)
    const art = this._canvas(256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#e7e0d4';
      ctx.fillRect(0, 0, w, h);
      const cols = ['#8c6f86', '#c9a77f', '#6f7f8f', '#a35f5f', '#d9c7a3', '#4f5a52'];
      for (let i = 0; i < 46; i++) {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = cols[i % cols.length];
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.fillRect(x, y, 20 + Math.random() * 70, 6 + Math.random() * 30);
      }
    });
    this.box(0.04, 0.82, 0.66, m.darkWood, -2.18, 1.72, -3.3);
    this.plane(0.58, 0.74, new THREE.MeshStandardMaterial({ map: art, roughness: 0.9 }), -2.155, 1.72, -3.3, 0, Math.PI / 2);

    // dining: round table + two cream chairs
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 48), m.blackGlass);
    top.position.set(-1.45, 0.75, -3.35);
    top.castShadow = true;
    this.scene.add(top);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.008, 8, 64), m.steel);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-1.45, 0.75, -3.35);
    this.scene.add(rim);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 16), m.darkWood);
    leg.position.set(-1.45, 0.37, -3.35);
    leg.castShadow = true;
    this.scene.add(leg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 32), m.darkWood);
    foot.position.set(-1.45, 0.01, -3.35);
    this.scene.add(foot);
    // flowers (tiny touch of warmth)
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 16), m.glass);
    vase.position.set(-1.45, 0.84, -3.35);
    this.scene.add(vase);
    const bloomMat = new THREE.MeshStandardMaterial({ color: 0xd8a0a8, roughness: 0.9 });
    for (let i = 0; i < 7; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), i % 3 ? bloomMat : m.linen);
      s.position.set(-1.45 + (Math.random() - 0.5) * 0.12, 0.95 + Math.random() * 0.05, -3.35 + (Math.random() - 0.5) * 0.12);
      this.scene.add(s);
    }
    this._chair(-1.45, -2.78, Math.PI, m.cream);
    this._chair(-0.86, -3.4, -Math.PI / 2, m.cream);
    this.blob(-1.3, -3.2, 1.6, 1.6);
  }

  _chair(x, z, rotY, fabric, low = false) {
    const g = new THREE.Group();
    const seatH = 0.47;
    const legs = this.m.darkWood;
    const add = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); return mesh; };
    add(new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.09, 0.48, 3, 0.03), fabric)).position.set(0, seatH, 0);
    const back = add(new THREE.Mesh(new RoundedBoxGeometry(0.46, low ? 0.45 : 0.6, 0.07, 3, 0.03), fabric));
    back.position.set(0, seatH + (low ? 0.27 : 0.34), -0.22);
    back.rotation.x = -0.1;
    for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) {
      add(new THREE.Mesh(new THREE.BoxGeometry(0.035, seatH, 0.035), legs)).position.set(dx, seatH / 2, dz);
    }
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    this.scene.add(g);
    return g;
  }

  _kitchen() {
    const m = this.m;
    const x = -1.9;
    // tall walnut column (fridge) at the room end
    this.box(0.62, 2.35, 0.4, m.walnutPanel, x, 1.175, 1.1, { occlude: true });
    this.box(0.02, 0.18, 0.2, m.blackGlass, x + 0.31, 2.1, 1.1, { cast: false });
    // base run
    this.box(0.6, 0.84, 2.4, m.walnutPanel, x, 0.42, 2.5);
    this.box(0.01, 0.84, 0.005, m.darkWood, x + 0.305, 0.42, 1.9, { cast: false });
    this.box(0.01, 0.84, 0.005, m.darkWood, x + 0.305, 0.42, 2.7, { cast: false });
    for (const y of [0.78, 0.5]) this.box(0.02, 0.012, 2.3, m.steel, x + 0.31, y, 2.5, { cast: false });
    this.box(0.64, 0.04, 2.42, m.granite, x + 0.01, 0.86, 2.5);
    // hob + burners
    this.box(0.5, 0.01, 0.56, m.blackGlass, x + 0.02, 0.885, 1.95, { cast: false });
    for (const [dx, dz] of [[-0.12, -0.13], [-0.12, 0.13], [0.12, -0.13], [0.12, 0.13]]) {
      const b = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 24), m.steel);
      b.rotation.x = Math.PI / 2;
      b.position.set(x + 0.02 + dx, 0.9, 1.95 + dz);
      this.scene.add(b);
    }
    // sink + tap
    this.box(0.4, 0.005, 0.5, m.steel, x + 0.02, 0.882, 3.0, { cast: false });
    this.box(0.36, 0.004, 0.44, new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 1, roughness: 0.4 }), x + 0.02, 0.884, 3.0, { cast: false });
    this.box(0.025, 0.32, 0.025, m.chrome, x - 0.22, 1.04, 3.0);
    this.box(0.2, 0.025, 0.025, m.chrome, x - 0.13, 1.2, 3.0).rotation.y = 0;
    // coffee machine + kettle + tray
    this.box(0.14, 0.24, 0.28, m.blackGlass, x - 0.12, 1.0, 3.45);
    const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.22, 20), m.steel);
    kettle.position.set(x - 0.1, 0.99, 2.55);
    kettle.castShadow = true;
    this.scene.add(kettle);
    this.box(0.3, 0.03, 0.24, m.darkWood, x, 0.895, 3.42, { cast: false });
    // backsplash + upper cabinets + hood + under-cabinet light
    this.wall(2.42, 0.62, -2.195, 1.19, 2.5, Math.PI / 2, m.backsplash, 0.6);
    this.box(0.36, 0.72, 2.42, m.creamGloss, -2.02, 1.98, 2.5, { occlude: true });
    for (const z of [1.7, 2.3, 2.9, 3.5]) this.box(0.005, 0.7, 0.005, m.steel, -1.835, 1.98, z, { cast: false });
    this.box(0.4, 0.06, 0.6, m.steel, -2.0, 1.59, 1.95);
    this.box(0.02, 0.012, 2.3, m.led, -1.86, 1.6, 2.5, { cast: false, receive: false });
    this.box(0.36, 0.42, 2.42, m.ceiling, -2.02, 2.56, 2.5, { cast: false });
    this.blob(-1.85, 2.4, 1.0, 2.8);
  }

  _bathroom() {
    const m = this.m;
    const x0 = 0.3;
    const x1 = 2.2;
    const z0 = 1.4;
    const z1 = 4.2;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    // outer corridor-side wall (with doorway z 2.0..2.8)
    const segs = [[z0, 2.0], [2.8, z1]];
    segs.forEach(([a, b]) => {
      const w = b - a;
      this.box(0.1, H, w, m.wall, x0, H / 2, (a + b) / 2, { occlude: true, cast: false });
    });
    this.box(0.1, H - 2.15, 0.8, m.wall, x0, 2.15 + (H - 2.15) / 2, 2.4, { cast: false });
    this.box(0.12, 0.05, 0.84, m.darkWood, x0, 2.15, 2.4, { cast: false });
    // inner faces
    this.plane(x1 - x0, 2.65, m.bathTile, cx, H / 2, z0 + 0.002, 0, 0, { occlude: true }); // vanity wall
    this.plane(z1 - z0, H, m.mosaic, x1 - 0.002, H / 2, cz, 0, -Math.PI / 2, { occlude: true }); // mosaic wall
    this.wall(x1 - x0, H, cx, H / 2, z1 - 0.002, Math.PI, m.bathTile, 1.2); // shower end
    this.wall(z1 - z0, H, x0 + 0.052, H / 2, cz, Math.PI / 2, m.bathTile, 1.2); // inner side of doorway wall
    // floor
    const bf = m.bathTile.clone();
    bf.map = m.bathTile.map.clone();
    bf.map.repeat.set(2, 3);
    bf.map.needsUpdate = true;
    this.plane(x1 - x0, z1 - z0, bf, cx, 0.003, cz, -Math.PI / 2);

    // granite vanity, basin, mirror
    this.box(1.05, 0.06, 0.55, m.granite, 1.2, 0.85, z0 + 0.28);
    this.box(1.05, 0.2, 0.5, m.granite, 1.2, 0.72, z0 + 0.26);
    this.box(0.48, 0.1, 0.36, m.porcelain, 1.2, 0.84, z0 + 0.3, { round: 0.04 });
    this.box(0.4, 0.01, 0.28, new THREE.MeshStandardMaterial({ color: 0xdedede, roughness: 0.2 }), 1.2, 0.89, z0 + 0.3, { cast: false });
    this.box(0.025, 0.18, 0.025, m.chrome, 1.2, 0.97, z0 + 0.08);
    this.box(0.025, 0.025, 0.12, m.chrome, 1.2, 1.05, z0 + 0.14);
    this.plane(1.02, 0.95, m.mirror, 1.2, 1.55, z0 + 0.012, 0, 0, { receive: false });
    this.box(1.06, 0.02, 0.02, m.steel, 1.2, 2.03, z0 + 0.015, { cast: false });
    this.box(1.06, 0.02, 0.02, m.steel, 1.2, 1.07, z0 + 0.015, { cast: false });

    // wall-hung toilet + flush plate on mosaic wall
    this.box(0.55, 0.34, 0.38, m.porcelain, x1 - 0.3, 0.42, 2.7, { round: 0.1 });
    this.box(0.02, 0.15, 0.24, m.steel, x1 - 0.012, 1.1, 2.7, { cast: false });

    // shower: glass screen, rain head, hand shower rail
    this.plane(1.25, 2.0, m.glass, 1.55, 1.0, 3.3, 0, 0, { receive: false });
    this.box(1.3, 0.025, 0.025, m.chrome, 1.55, 2.0, 3.3, { cast: false });
    this.box(0.02, 2.0, 0.03, m.chrome, 0.93, 1.0, 3.3, { cast: false });
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 32), m.chrome);
    head.position.set(1.6, 2.25, 3.8);
    this.scene.add(head);
    this.box(0.02, 0.02, 0.4, m.chrome, 1.6, 2.28, 4.0, { cast: false });
    this.box(0.02, 1.2, 0.02, m.chrome, 1.95, 1.2, 4.17, { cast: false });
    this.box(0.5, 0.004, 0.06, m.steel, 1.55, 0.006, 4.0, { cast: false });
    // towel
    this.box(0.04, 0.6, 0.35, m.linen, x0 + 0.1, 1.2, 1.75, { round: 0.015 });
  }

  _balcony() {
    const m = this.m;
    this.plane(4.6, 1.85, m.balconyFloor, 0, -0.02, -5.12, -Math.PI / 2);
    this.box(4.8, 0.2, 2.0, m.concrete, 0, H + 0.12, -5.2, { cast: false });
    const dl = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), m.downlight);
    dl.rotation.x = Math.PI / 2;
    dl.position.set(0, H + 0.015, -5.2);
    this.scene.add(dl);
    // glass balustrade + rail
    this.plane(4.6, 1.05, m.glass, 0, 0.53, -6.05, 0, 0, { receive: false });
    this.box(4.6, 0.04, 0.05, m.frame, 0, 1.06, -6.05, { cast: false });
    for (const x of [-2.3, 2.3]) this.box(0.2, H + 0.2, 1.9, m.concrete, x + Math.sign(x) * 0.1, H / 2, -5.15, { cast: false });
    // two outdoor chairs + side table
    for (const [x, r] of [[-1.0, 0.25], [1.0, -0.25]]) {
      const g = this._chair(x, -5.45, Math.PI + r, m.outdoor, true);
      g.scale.setScalar(1.05);
    }
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 32), m.outdoor);
    t.position.set(0, 0.52, -5.55);
    this.scene.add(t);
    const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 10), m.outdoor);
    tl.position.set(0, 0.26, -5.55);
    this.scene.add(tl);
  }

  _lights() {
    const high = this.quality === 'high';
    this.scene.add(new THREE.HemisphereLight(0xfff3e6, 0x5e4436, 0.9));
    // daylight through the balcony glass
    const sun = new THREE.DirectionalLight(0xfff4e4, 2.6);
    sun.position.set(-2.5, 6.5, -11);
    sun.target.position.set(0.6, 0, -1.2);
    this.scene.add(sun, sun.target);
    if (high) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = -4;
      sun.shadow.camera.right = 4;
      sun.shadow.camera.top = 5;
      sun.shadow.camera.bottom = -5;
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 25;
      sun.shadow.bias = -0.0004;
      sun.shadow.normalBias = 0.02;
      sun.shadow.radius = 4;
      RectAreaLightUniformsLib.init();
      const win = new THREE.RectAreaLight(0xeef3ff, 3.2, 4.2, 2.6);
      win.position.set(0, 1.35, -4.1);
      win.lookAt(0, 1.35, 0);
      this.scene.add(win);
    } else {
      const fill = new THREE.PointLight(0xeef3ff, 6, 9, 2);
      fill.position.set(0, 1.8, -3.4);
      this.scene.add(fill);
    }
    // warm interior lights: bedside lamps, vanity lamp, downlights
    const warm = 0xffc58e;
    const lights = [
      [1.95, 1.0, -3.05, 2.4, 3.2], [1.95, 1.0, -0.45, 2.4, 3.2],
      [-2.0, 1.2, 0.67, 1.6, 2.6],
      [-0.6, 2.5, 2.4, 5, 5], [1.25, 2.5, 2.5, 4.5, 4],
      [0.6, 2.5, -1.4, 4, 6]
    ];
    (high ? lights : lights.filter((_, i) => i % 2 === 0)).forEach(([x, y, z, intensity, dist]) => {
      const p = new THREE.PointLight(warm, intensity, dist, 2);
      p.position.set(x, y, z);
      this.scene.add(p);
    });
    // headboard LED wash
    const led = new THREE.PointLight(0xffc890, 1.8, 2.6, 2);
    led.position.set(1.95, 2.3, -1.75);
    this.scene.add(led);
  }

  _markers() {
    const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfdf4dc).multiplyScalar(1.6), transparent: true, opacity: 0.85, depthWrite: false });
    const discMat = new THREE.MeshBasicMaterial({ color: 0xfdf4dc, transparent: true, opacity: 0.12, depthWrite: false });
    VIEWPOINTS.forEach((v) => {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.215, 64), ringMat);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.2, 48), discMat);
      ring.rotation.x = disc.rotation.x = -Math.PI / 2;
      g.add(ring, disc);
      g.position.set(v.pos[0], (v.pos[0] === 0 && v.pos[2] < -4.3) ? -0.005 : 0.012, v.pos[2]);
      g.renderOrder = 2;
      this.scene.add(g);
      this.markers.push(g);
    });
  }

  // ------------------------------------------------------------------ input
  _bind() {
    this._down = (e) => {
      if (e.target !== this.renderer.domElement) return;
      this.dragging = { x: e.clientX, y: e.clientY, id: e.pointerId };
      this.renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    this._move = (e) => {
      if (!this.dragging || e.pointerId !== this.dragging.id) return;
      const k = e.pointerType === 'touch' ? 0.006 : 0.0042;
      this.look.tYaw += (e.clientX - this.dragging.x) * k;
      this.look.tPitch = clamp(this.look.tPitch + (e.clientY - this.dragging.y) * k, -0.75, 0.6);
      this.dragging.x = e.clientX;
      this.dragging.y = e.clientY;
      this._cancelGlide();
      hud.hint.classList.add('is-faded');
    };
    this._up = (e) => {
      if (this.dragging && e.pointerId === this.dragging.id) this.dragging = null;
    };
    this._keydown = (e) => {
      if (e.target.closest?.('input, select, textarea')) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'q', 'e'].includes(k)) {
        if (k.startsWith('arrow') && document.activeElement?.closest?.('.tour')) return; // let buttons use arrows
        this.keys.add(k);
        this._cancelGlide();
        e.preventDefault();
      }
    };
    this._keyup = (e) => this.keys.delete(e.key.toLowerCase());
    this._blur = () => this.keys.clear();
  }

  _listen(on) {
    const fn = on ? 'addEventListener' : 'removeEventListener';
    window[fn]('pointerdown', this._down);
    window[fn]('pointermove', this._move, { passive: true });
    window[fn]('pointerup', this._up);
    window[fn]('pointercancel', this._up);
    window[fn]('keydown', this._keydown);
    window[fn]('keyup', this._keyup);
    window[fn]('blur', this._blur);
  }

  // ------------------------------------------------------------------ lifecycle
  enter(unit) {
    this.unit = unit;
    this._listen(true);
    // HUD: room switcher, markers and hotspots as real buttons (keyboard + screen reader)
    hud.setRooms(VIEWPOINTS.map((v) => v.name), (i) => this.goTo(i));
    hud.hotspots.innerHTML = '';
    this.markerEls = VIEWPOINTS.map((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'marker';
      b.setAttribute('aria-label', t('Move to {room}', { room: t(v.name) }));
      b.innerHTML = `<span>${t(v.name)}</span>`;
      b.addEventListener('click', () => this.goTo(i));
      hud.hotspots.appendChild(b);
      return b;
    });
    this.hotspotEls = HOTSPOTS.map((h) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hotspot';
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-controls', 'info');
      b.setAttribute('aria-label', h.title);
      b.innerHTML = `<span class="hotspot__label">${h.title}</span>`;
      b.addEventListener('click', () => hud.openCard({ kicker: h.room, title: h.title, body: h.body }, b));
      hud.hotspots.appendChild(b);
      return b;
    });
    this.goTo(ARRIVAL, true);
    // a slow settle-in after the veil lifts
    if (!this.reducedMotion) {
      this.look.yaw -= 0.35;
      this.look.pitch += 0.06;
    }
  }

  exit() {
    this._listen(false);
    this.keys.clear();
    this.dragging = null;
    this._cancelGlide();
  }

  _cancelGlide() {
    if (this.gliding) {
      this.gliding.kill();
      this.gliding = null;
    }
  }

  goTo(i, instant = false) {
    const v = VIEWPOINTS[i];
    this.current = i;
    hud.setRoom(i, t(v.name));
    hud.closeCard();
    this._cancelGlide();
    // shortest rotation to the target yaw
    let dy = v.yaw - this.look.tYaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const targetYaw = this.look.tYaw + dy;
    if (instant || this.reducedMotion) {
      this.camera.position.set(...v.pos);
      this.look.tYaw = this.look.yaw = targetYaw;
      this.look.tPitch = this.look.pitch = v.pitch;
      return;
    }
    const from = this.camera.position.clone();
    const to = new THREE.Vector3(...v.pos);
    const dist = from.distanceTo(to);
    const mid = from.clone().lerp(to, 0.5);
    // route through the doorway when going into or out of the bathroom / balcony
    const via = this._via(from, to);
    const curve = new THREE.CatmullRomCurve3(via ? [from, via, to] : [from, mid, to]);
    const s = { p: 0 };
    const startYaw = this.look.tYaw;
    const startPitch = this.look.tPitch;
    this.gliding = gsap.to(s, {
      p: 1,
      duration: clamp(1.1 + dist * 0.28, 1.4, 3.2),
      ease: 'power2.inOut',
      onUpdate: () => {
        curve.getPointAt(s.p, this.camera.position);
        this.look.tYaw = startYaw + (targetYaw - startYaw) * s.p;
        this.look.tPitch = startPitch + (v.pitch - startPitch) * s.p;
      },
      onComplete: () => (this.gliding = null)
    });
  }

  _via(from, to) {
    const inBath = (p) => p.x > 0.35 && p.z > 1.6;
    const onBalc = (p) => p.z < -4.25;
    if (inBath(from) !== inBath(to)) return new THREE.Vector3(0.3, EYE, 2.4);
    if (onBalc(from) !== onBalc(to)) return new THREE.Vector3(0, EYE, -4.2);
    return null;
  }

  _walkable(x, z) {
    const inside = WALKABLE.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
    if (!inside) return false;
    return !OBSTACLES.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
  }

  _roomAt(p) {
    if (p.z < -4.25) return 4;
    if (p.x > 0.3 && p.z > 1.4) return 3;
    if (p.z > 0.9) return 2;
    if (p.z < -2.3) return 1;
    return 0;
  }

  // ------------------------------------------------------------------ frame
  resize(w, h) {
    this.camera.aspect = w / h;
    this.camera.fov = h > w ? 78 : 66;
    this.camera.updateProjectionMatrix();
    this.width = w;
    this.height = h;
  }

  update(dt) {
    this.frame++;
    const L = this.look;
    // keyboard movement
    if (this.keys.size) {
      const f = (this.keys.has('w') || this.keys.has('arrowup') ? 1 : 0) - (this.keys.has('s') || this.keys.has('arrowdown') ? 1 : 0);
      const s = (this.keys.has('d') ? 1 : 0) - (this.keys.has('a') ? 1 : 0);
      const turn = (this.keys.has('arrowleft') || this.keys.has('q') ? 1 : 0) - (this.keys.has('arrowright') || this.keys.has('e') ? 1 : 0);
      L.tYaw += turn * 1.6 * dt;
      if (f || s) {
        const speed = 1.5 * dt;
        const sin = Math.sin(L.yaw);
        const cos = Math.cos(L.yaw);
        const dx = (-sin * f + cos * s) * speed;
        const dz = (-cos * f - sin * s) * speed;
        const p = this.camera.position;
        if (this._walkable(p.x + dx, p.z)) p.x += dx;
        if (this._walkable(p.x, p.z + dz)) p.z += dz;
        const r = this._roomAt(p);
        if (r !== this.current) {
          this.current = r;
          hud.setRoom(r, t(VIEWPOINTS[r].name));
        }
      }
    }
    const lam = this.reducedMotion ? 30 : 7;
    L.yaw = damp(L.yaw, L.tYaw, lam, dt);
    L.pitch = damp(L.pitch, L.tPitch, lam, dt);
    this.camera.rotation.set(L.pitch, L.yaw, 0);
    this.camera.updateMatrixWorld();

    // pulse floor markers
    const now = performance.now() / 1000;
    this.markers.forEach((g, i) => {
      g.visible = i !== this.current;
      const s = this.reducedMotion ? 1 : 1 + Math.sin(now * 2 + i) * 0.06;
      g.scale.set(s, 1, s);
    });
    this._projectOverlays();
  }

  _projectOverlays() {
    const cam = this.camera;
    const w = this.width;
    const h = this.height;
    const v = new THREE.Vector3();
    const checkOcclusion = this.frame % 6 === 0;
    if (checkOcclusion) this._ray = this._ray || new THREE.Raycaster();
    const place = (el, pos, maxDist, hidden) => {
      v.set(pos[0], pos[1], pos[2]);
      const dist = v.distanceTo(cam.position);
      v.project(cam);
      const off = hidden || v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05 || dist > maxDist;
      if (!off && checkOcclusion) {
        const target = new THREE.Vector3(pos[0], pos[1], pos[2]);
        const dir = target.clone().sub(cam.position).normalize();
        this._ray.set(cam.position, dir);
        this._ray.far = dist - 0.12;
        el._occluded = this._ray.intersectObjects(this.occluders, false).length > 0;
      }
      const hide = off || el._occluded;
      el.classList.toggle('is-hidden', hide);
      el.tabIndex = hide ? -1 : 0;
      if (!hide) el.style.transform = `translate3d(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px, 0)`;
    };
    this.markerEls.forEach((el, i) => {
      const p = VIEWPOINTS[i].pos;
      place(el, [p[0], 0.05, p[2]], 7.5, i === this.current);
    });
    this.hotspotEls.forEach((el, i) => place(el, HOTSPOTS[i].pos, 5.2, false));
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.exit();
    disposeTree(this.scene);
    this.envTex?.dispose();
    this.assets.dispose();
  }
}
