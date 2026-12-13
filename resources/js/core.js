// Shared 3D infrastructure: capability checks, quality tier, renderer, loaders.
import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

export { prefersReducedMotion, hasWebGL, detectQuality } from './env.js';

export function createRenderer(canvas, quality) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: quality === 'high',
    powerPreference: 'high-performance',
    alpha: false,
    stencil: false
  });
  // Pixel ratio is capped: 2 on desktop, 1.5 on mobile.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setClearColor(0x1b1f1c, 1); // REM ink
  return renderer;
}

/**
 * Loading helper. Textures may be .webp/.jpg/.png or .ktx2 (Basis).
 * Swap a texture for a KTX2 file by changing its path in the scene's TEXTURES map.
 */
export class Assets {
  constructor(renderer, onProgress) {
    this.manager = new THREE.LoadingManager();
    this.manager.onProgress = (_url, loaded, total) => onProgress?.(loaded / total);
    this.textureLoader = new THREE.TextureLoader(this.manager);
    this.ktx2 = null;
    this.renderer = renderer;
    this.cache = new Map();
    this.maxAniso = renderer.capabilities.getMaxAnisotropy();
  }

  _ktx2() {
    if (!this.ktx2) {
      this.ktx2 = new KTX2Loader(this.manager).setTranscoderPath('/assets/basis/').detectSupport(this.renderer);
    }
    return this.ktx2;
  }

  /** @returns {Promise<THREE.Texture>} */
  texture(url, { srgb = true, repeat = null, aniso = 8 } = {}) {
    const key = url + (srgb ? ':s' : ':l');
    if (this.cache.has(key)) return this.cache.get(key);
    const loader = url.endsWith('.ktx2') ? this._ktx2() : this.textureLoader;
    const p = new Promise((resolve) => {
      loader.load(
        url,
        (tex) => {
          tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
          tex.anisotropy = Math.min(aniso, this.maxAniso);
          if (repeat) {
            tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(repeat[0], repeat[1]);
          }
          resolve(tex);
        },
        undefined,
        () => {
          // Missing asset: fall back to a neutral grey so the scene still renders.
          console.warn('[REM] texture missing, using neutral fallback:', url);
          const t = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
          t.needsUpdate = true;
          resolve(t);
        }
      );
    });
    this.cache.set(key, p);
    return p;
  }

  dispose() {
    this.cache.forEach((p) => p.then((t) => t.dispose()));
    this.cache.clear();
    this.ktx2?.dispose();
  }
}

/** Dispose every geometry, material and texture under an object. */
export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    mats.forEach((m) => {
      for (const k in m) {
        const v = m[k];
        if (v && v.isTexture) v.dispose();
      }
      if (m.uniforms) Object.values(m.uniforms).forEach((u) => u.value?.isTexture && u.value.dispose());
      m.dispose();
    });
  });
}

/** Wait for the web fonts used on canvas textures (signage, TV). */
export async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load('300 120px "Cormorant Garamond"'),
      document.fonts.load('400 40px "Montserrat"')
    ]);
  } catch { /* canvas falls back to serif */ }
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const damp = (current, target, lambda, dt) => THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));

export function formatPrice(price, mode, currency = 'EUR') {
  const f = new Intl.NumberFormat('en-GB', { style: 'currency', currency, maximumFractionDigits: 0 }).format(price);
  return mode === 'rent' ? `${f} / month` : f;
}

export function bedroomLabel(n) {
  return n === 0 ? 'Studio' : `${n} bedroom${n > 1 ? 's' : ''}`;
}
