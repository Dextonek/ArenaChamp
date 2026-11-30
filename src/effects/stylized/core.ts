/*!
 * Stylized effect layers, ported from VFX.LAB (https://github.com/spellbound-labs/vfx.lab), MIT License,
 * Copyright (c) 2026 Spellbound Labs. Full licence: src/effects/stylized/LICENSE-vfxlab.
 */
import * as THREE from 'three';

/**
 * The shared maths of the stylized layers: a seeded random stream, easings, drawn curves (monotone cubic through
 * points) and colour gradients, and the ramp texture each layer reads them from on the GPU.
 *
 * Colours in gradients are sRGB hex codes like everywhere else here (ART_BIBLE §2); the ramp stores them LINEAR,
 * because our frame is drawn linear into a half-float target and toned + converted to sRGB at the end (src/post.ts).
 */

export interface CurvePoint { t: number; v: number }
export interface GradStop { t: number; c: string }
export type Curve = CurvePoint[];
export type Gradient = GradStop[];

/** cv(t0, v0, t1, v1, ...) */
export const cv = (...a: number[]): Curve => {
  const r: Curve = [];
  for (let i = 0; i + 1 < a.length; i += 2) r.push({ t: a[i], v: a[i + 1] });
  return r;
};

/** gr('#a', '#b', '#c') spreads evenly; gr(0, '#a', 0.3, '#b', ...) places stops. */
export function gr(...a: (string | number)[]): Gradient {
  if (typeof a[0] === 'string') return (a as string[]).map((c, i) => ({ t: a.length > 1 ? i / (a.length - 1) : 0, c }));
  const r: Gradient = [];
  for (let i = 0; i + 1 < a.length; i += 2) r.push({ t: a[i] as number, c: a[i + 1] as string });
  return r;
}

export const CURVES = {
  flat: cv(0, 1, 1, 1), up: cv(0, 0, 1, 1), down: cv(0, 1, 1, 0), bell: cv(0, 0, 0.3, 1, 1, 0),
  pop: cv(0, 0, 0.12, 1, 1, 0.85), fade: cv(0, 1, 0.55, 1, 1, 0), inOut: cv(0, 0, 0.15, 1, 0.8, 1, 1, 0),
  grow: cv(0, 0.15, 0.35, 0.8, 1, 1),
};

export function rng(seed: number) {
  let a = (Math.imul((seed | 0) + 1, 2654435761) >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const EASE = {
  linear: (t: number) => t,
  in: (t: number) => t * t,
  out: (t: number) => 1 - (1 - t) * (1 - t),
  inOut: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  cubicIn: (t: number) => t * t * t,
  cubicOut: (t: number) => 1 - Math.pow(1 - t, 3),
  expoIn: (t: number) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  expoOut: (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  backOut: (t: number) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
};
export type EaseName = keyof typeof EASE;
export const ease = (name: EaseName, t: number) => EASE[name](clamp(t, 0, 1));

/** Monotone cubic through the points (no overshoot between keys). */
export function evalCurve(pts: Curve | undefined, t: number): number {
  const n = pts ? pts.length : 0;
  if (!pts || !n) return 1;
  if (n === 1 || t <= pts[0].t) return pts[0].v;
  if (t >= pts[n - 1].t) return pts[n - 1].v;
  let i = 0;
  while (i < n - 2 && t > pts[i + 1].t) i++;
  const p0 = pts[i], p1 = pts[i + 1], h = p1.t - p0.t;
  if (h < 1e-6) return p1.v;
  const d = (p1.v - p0.v) / h;
  const dP = i > 0 ? (p0.v - pts[i - 1].v) / Math.max(1e-6, p0.t - pts[i - 1].t) : d;
  const dN = i < n - 2 ? (pts[i + 2].v - p1.v) / Math.max(1e-6, pts[i + 2].t - p1.t) : d;
  let m0 = dP * d <= 0 ? 0 : (dP + d) / 2, m1 = dN * d <= 0 ? 0 : (d + dN) / 2;
  if (i === 0) m0 = d;
  if (i === n - 2) m1 = d;
  if (d === 0) { m0 = 0; m1 = 0; } else {
    const a = m0 / d, b = m1 / d, s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m0 = k * a * d; m1 = k * b * d; }
  }
  const x = (t - p0.t) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * p0.v + (x3 - 2 * x2 + x) * h * m0 + (-2 * x3 + 3 * x2) * p1.v + (x3 - x2) * h * m1;
}

const _c = new THREE.Color();
function srgb(hex: string): [number, number, number] {
  _c.set(hex);
  return [_c.r, _c.g, _c.b]; // THREE.Color stores linear working-space values
}

/** Gradient colour at t, mixed in sRGB (as an artist reads the stops), returned linear. */
export function evalGradient(stops: Gradient, t: number): [number, number, number] {
  const n = stops.length;
  if (!n) return [1, 1, 1];
  if (t <= stops[0].t) return srgb(stops[0].c);
  if (t >= stops[n - 1].t) return srgb(stops[n - 1].c);
  let i = 0;
  while (i < n - 2 && t > stops[i + 1].t) i++;
  const a = new THREE.Color(stops[i].c).convertLinearToSRGB(), b = new THREE.Color(stops[i + 1].c).convertLinearToSRGB();
  const f = clamp((t - stops[i].t) / Math.max(1e-6, stops[i + 1].t - stops[i].t), 0, 1);
  _c.setRGB(lerp(a.r, b.r, f), lerp(a.g, b.g, f), lerp(a.b, b.b, f), THREE.SRGBColorSpace);
  return [_c.r, _c.g, _c.b];
}

export const RAMP_W = 64;

/** What a layer's ramp is baked from. Times run 0..1 over the particle's / ribbon's / mesh's life. */
export interface RampSource {
  grad: Gradient;
  alphaCurve?: Curve;
  sizeCurve?: Curve;
  visCurve?: Curve;
}

/**
 * 64 x 2 half-float texture. Row 0: colour (linear) + alpha curve. Row 1: size curve (R) + visibility curve (G).
 * Half floats keep the dark end of a linear gradient smooth (8-bit linear bands), and filter linearly on every
 * WebGL2 device (full floats need an extension phones may not have).
 */
export class Ramp {
  readonly data = new Uint16Array(RAMP_W * 2 * 4);
  readonly tex = new THREE.DataTexture(this.data, RAMP_W, 2, THREE.RGBAFormat, THREE.HalfFloatType);
  constructor() {
    this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter;
    this.tex.wrapS = this.tex.wrapT = THREE.ClampToEdgeWrapping;
    this.tex.generateMipmaps = false;
    this.tex.colorSpace = THREE.NoColorSpace;
  }
  bake(src: RampSource) {
    const d = this.data, h = THREE.DataUtils.toHalfFloat;
    const g = src.grad.slice().sort((a, b) => a.t - b.t);
    for (let i = 0; i < RAMP_W; i++) {
      const t = i / (RAMP_W - 1), c = evalGradient(g, t);
      d[i * 4] = h(c[0]); d[i * 4 + 1] = h(c[1]); d[i * 4 + 2] = h(c[2]);
      d[i * 4 + 3] = h(clamp(evalCurve(src.alphaCurve, t), 0, 1));
      const o = (RAMP_W + i) * 4;
      d[o] = h(clamp(evalCurve(src.sizeCurve, t), 0, 1));
      d[o + 1] = h(clamp(evalCurve(src.visCurve, t), 0, 1));
      d[o + 2] = h(0); d[o + 3] = h(1);
    }
    this.tex.needsUpdate = true;
  }
  dispose() { this.tex.dispose(); }
}

/** Premultiplied output: `additive` 1 adds light, 0 is a normal (dark-capable) layer, between mixes both. */
export function fxMaterial(o: THREE.ShaderMaterialParameters) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    ...o,
  });
}
