/*! Stylized layers: shader meshes ported from VFX.LAB (MIT, Copyright (c) 2026 Spellbound Labs). */
import * as THREE from 'three';
import { CURVES, Ramp, clamp, cv, evalCurve, fxMaterial, gr, lerp, rng, type Curve, type Gradient } from './core';
import { G_NOISE, G_SURF } from './glsl';

export const NOISE_TYPES = ['clouds', 'flames', 'cells', 'sigil', 'none', 'streaks', 'waves', 'dots'] as const;
export type NoiseType = typeof NOISE_TYPES[number];
const GRAD_MAPS = ['life', 'noise', 'v'] as const;

/** How a stylized surface (shader mesh or ribbon) looks. Every field has a default (SURF_DEFAULTS). */
export interface SurfaceLook {
  /** clouds, flames (ridged), cells, sigil (a magic circle; `tile[0]` = its symmetry), none, streaks, waves, dots. */
  noise: NoiseType;
  tile: [number, number];
  /** Pattern speed per second. */
  scroll: [number, number];
  contrast: number;
  /** Second noise that bends the first (0 = off). */
  distort: number;
  tile2: [number, number];
  scroll2: [number, number];
  skew: number;
  /** Threshold the pattern is cut at: higher = more holes. */
  cut: number;
  /** 0..1 fills the holes back in. */
  fill: number;
  /** Width of the cut's edge. Small = crisp toon edge. */
  soft: number;
  /** Brightens the colour along the cut edge. */
  edgeBoost: number;
  edgeW: number;
  /** Whitens the densest part (the hot core). Keep it small: white belongs only in the core (ART_BIBLE). */
  core: number;
  coreThr: number;
  /** > 0: the value is stepped into this many flat bands (cel look). */
  bands: number;
  /** Where the ramp colour is read: 'life' (over time), 'noise' (by the pattern's value), 'v' (along the mesh). */
  gradMap: typeof GRAD_MAPS[number];
  grad: Gradient;
  /** Over the layer's life: alpha (ramp row 0), visibility (dissolves the pattern away as it falls to 0). */
  alphaCurve: Curve;
  visCurve: Curve;
  intensity: number;
  /** 1 adds light; 0 is a normal-blended layer (use it for dark smoke and scorch); between mixes. */
  additive: number;
  alpha: number;
}

export const SURF_DEFAULTS: SurfaceLook = {
  noise: 'clouds', tile: [2, 1], scroll: [1, 0], contrast: 1.4, distort: 0, tile2: [1, 1], scroll2: [0.4, 0], skew: 0,
  cut: 0.1, fill: 0.3, soft: 0.03, edgeBoost: 0, edgeW: 0.1, core: 0, coreThr: 0.7, bands: 0, gradMap: 'life',
  grad: gr('#ffffff', '#59e0ff', '#2a5bff'), alphaCurve: CURVES.flat, visCurve: CURVES.flat,
  intensity: 1, additive: 1, alpha: 1,
};

export function surfUniforms(): Record<string, THREE.IUniform> {
  return {
    uRamp: { value: null }, uTime: { value: 0 }, uT: { value: 0 }, uPer: { value: 64 }, uPer2: { value: 64 },
    uDistort: { value: 0 }, uCut: { value: 0 }, uFill: { value: 0.3 }, uSoft: { value: 0.03 }, uEdgeBoost: { value: 0 },
    uEdgeW: { value: 0.1 }, uCore: { value: 0 }, uCoreThr: { value: 0.7 }, uBands: { value: 0 }, uIntensity: { value: 1 },
    uAdditive: { value: 1 }, uAlpha: { value: 1 }, uSkew: { value: 0 }, uContrast: { value: 1.4 },
    uTile: { value: new THREE.Vector2(1, 1) }, uScroll: { value: new THREE.Vector2() },
    uTile2: { value: new THREE.Vector2(1, 1) }, uScroll2: { value: new THREE.Vector2() },
    uNoiseType: { value: 0 }, uGradMap: { value: 0 },
  };
}

/** `wrapped`: the surface goes round (ring, disc, column, sphere), so x tiles are rounded to whole numbers. */
export function applySurf(u: Record<string, THREE.IUniform>, l: SurfaceLook, wrapped: boolean) {
  const tx = wrapped ? Math.max(1, Math.round(l.tile[0])) : l.tile[0];
  const tx2 = wrapped ? Math.max(1, Math.round(l.tile2[0])) : l.tile2[0];
  u.uTile.value.set(tx, l.tile[1]); u.uScroll.value.set(l.scroll[0], l.scroll[1]);
  u.uTile2.value.set(tx2, l.tile2[1]); u.uScroll2.value.set(l.scroll2[0], l.scroll2[1]);
  u.uPer.value = wrapped ? tx : 64; u.uPer2.value = wrapped ? tx2 : 64;
  u.uDistort.value = l.distort; u.uCut.value = l.cut; u.uFill.value = l.fill; u.uSoft.value = Math.max(0.003, l.soft);
  u.uEdgeBoost.value = l.edgeBoost; u.uEdgeW.value = l.edgeW; u.uCore.value = l.core; u.uCoreThr.value = l.coreThr;
  u.uBands.value = l.bands; u.uIntensity.value = l.intensity; u.uAdditive.value = l.additive; u.uAlpha.value = l.alpha;
  u.uSkew.value = l.skew; u.uContrast.value = Math.max(0.2, l.contrast);
  u.uNoiseType.value = Math.max(0, NOISE_TYPES.indexOf(l.noise)); u.uGradMap.value = Math.max(0, GRAD_MAPS.indexOf(l.gradMap));
}

const M_VS = /* glsl */ `
uniform float uTwist,uWobble,uWobTile,uWobSpeed,uWobPer,uTimeV;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
${G_NOISE}
void main(){
  vec3 p=position; vec3 n=normal;
  if(uWobble>0.){ float w=fbmP(vec2(uv.x*uWobPer,uv.y*uWobTile-uTimeV*uWobSpeed),uWobPer); p+=n*(w-.5)*2.*uWobble; }
  if(uTwist!=0.){ float a=uTwist*uv.y; float c=cos(a),s=sin(a); mat2 m=mat2(c,-s,s,c); p.xz=m*p.xz; n.xz=m*n.xz; }
  vec4 mv=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*n); vV=-mv.xyz; vUv=uv;
  gl_Position=projectionMatrix*mv;
}`;
const M_FS = /* glsl */ `
uniform float uFadeV0,uFadeV1,uFresnel,uFresPow;
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
${G_SURF}
void main(){
  float m=1.;
  if(uFadeV0>0.) m*=smoothstep(0.,uFadeV0,vUv.y);
  if(uFadeV1>0.) m*=smoothstep(0.,uFadeV1,1.-vUv.y);
  if(uFresnel!=0.){ float f=pow(clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.),uFresPow); m*=uFresnel>0. ? mix(1.,f,uFresnel) : mix(1.,1.-f,-uFresnel); }
  float dissolve=1.-texture2D(uRamp,vec2(clamp(uT,.01,.99),.75)).g;
  gl_FragColor=stylize(vUv,m,dissolve,uT);
}`;

type Fn = (u: number, v: number) => [number, number, number];
function surfGeo(fn: Fn, su: number, sv: number) {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [], e = 1e-3;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), p = new THREE.Vector3();
  const F = (u: number, v: number, o: THREE.Vector3) => { const r = fn(u, v); return o.set(r[0], r[1], r[2]); };
  for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) {
    const u = i / su, v = j / sv, v0 = Math.max(0, v - e), v1 = Math.min(1, v + e);
    F(u, v, p);
    F(u + e, v, a).sub(F(u - e, v, n));
    F(u, v1, b).sub(F(u, v0, n));
    n.crossVectors(a, b);
    if (n.lengthSq() < 1e-14) { n.copy(p); if (n.lengthSq() < 1e-10) n.set(0, 1, 0); }
    n.normalize();
    pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(u, v);
  }
  for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) {
    const k = j * (su + 1) + i;
    idx.push(k, k + 1, k + su + 1, k + 1, k + su + 2, k + su + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** Thin crossed blades from the centre out: a star of impact spikes (`flat`: a ring of them on the ground). */
function spikesGeo(count: number, inner: number, seed: number, flat: boolean) {
  const R = rng(seed * 31 + 7), pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const d = new THREE.Vector3(), s1 = new THREE.Vector3(), s2 = new THREE.Vector3(), up = new THREE.Vector3();
  for (let k = 0; k < count; k++) {
    if (flat) { const a = ((k + R() * 0.8) / count) * Math.PI * 2; d.set(Math.cos(a), 0, Math.sin(a)); } else {
      const z = R() * 2 - 1, ph = R() * Math.PI * 2, s = Math.sqrt(1 - z * z);
      d.set(s * Math.cos(ph), z, s * Math.sin(ph));
    }
    const len = lerp(0.45, 1, R()), w = lerp(0.02, 0.07, R()), ux = R();
    up.set(0, 1, 0);
    if (Math.abs(d.y) > 0.9) up.set(1, 0, 0);
    s1.crossVectors(d, up).normalize();
    s2.crossVectors(d, s1).normalize();
    for (const s of flat ? [s1, new THREE.Vector3(0, 1, 0)] : [s1, s2]) {
      const bx = d.x * inner, by = d.y * inner, bz = d.z * inner, tl = inner + len * (1 - inner);
      pos.push(bx - s.x * w, by - s.y * w, bz - s.z * w, bx + s.x * w, by + s.y * w, bz + s.z * w, d.x * tl, d.y * tl, d.z * tl);
      for (let q = 0; q < 3; q++) nor.push(d.x, d.y, d.z);
      uv.push(ux, 0, ux, 0, ux, 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

export type Prim = 'ring' | 'disc' | 'cylinder' | 'sphere' | 'dome' | 'torus' | 'plane' | 'spikes' | 'burst';
const TAU = Math.PI * 2;
const WRAPPED: Record<string, boolean> = { ring: true, disc: true, cylinder: true, sphere: true, dome: true, torus: true };

function primGeometry(prim: Prim, innerIn: number, taper: number, spikes: number, seed: number) {
  const inner = clamp(innerIn, 0, 0.99);
  switch (prim) {
    case 'disc': return surfGeo((u, v) => [Math.cos(u * TAU) * v, 0, Math.sin(u * TAU) * v], 96, 24);
    case 'cylinder': return surfGeo((u, v) => { const r = lerp(1, taper, v); return [Math.cos(u * TAU) * r, v, Math.sin(u * TAU) * r]; }, 96, 40);
    case 'sphere': return surfGeo((u, v) => { const s = Math.sin(v * Math.PI); return [Math.cos(u * TAU) * s, -Math.cos(v * Math.PI), Math.sin(u * TAU) * s]; }, 72, 40);
    case 'dome': return surfGeo((u, v) => { const c = Math.cos((v * Math.PI) / 2); return [Math.cos(u * TAU) * c, Math.sin((v * Math.PI) / 2), Math.sin(u * TAU) * c]; }, 72, 28);
    case 'torus': {
      const tr = Math.max(0.01, inner * 0.5);
      return surfGeo((u, v) => { const r = 1 + tr * Math.cos(v * TAU); return [Math.cos(u * TAU) * r, tr * Math.sin(v * TAU), Math.sin(u * TAU) * r]; }, 120, 20);
    }
    case 'plane': return surfGeo((u, v) => [u * 2 - 1, 0, v * 2 - 1], 24, 24);
    case 'spikes': return spikesGeo(clamp(Math.round(spikes), 3, 400), inner * 0.9, seed | 0, false);
    case 'burst': return spikesGeo(clamp(Math.round(spikes), 3, 400), inner * 0.9, seed | 0, true);
    default: return surfGeo((u, v) => { const r = lerp(inner, 1, v); return [Math.cos(u * TAU) * r, 0, Math.sin(u * TAU) * r]; }, 128, 12);
  }
}

export interface SurfaceMeshOptions extends SurfaceLook {
  prim: Prim;
  /** ring: inner radius 0..1; torus: tube thickness; spikes: where the blades start. */
  inner: number;
  /** cylinder: top radius / bottom radius. */
  taper: number;
  spikes: number;
  seed: number;
  /** Seconds after the effect's start; `dur` long. Hidden outside. */
  start: number;
  dur: number;
  /** World size per axis, times `sizeCurve` over the life (evaluated on the CPU, so it may exceed 1). */
  size: [number, number, number];
  sizeCurve: Curve;
  /** Degrees per second about the mesh's own up axis. */
  spin: number;
  /** Radians the pattern twists along the mesh's height. */
  twist: number;
  wobble: number;
  wobTile: number;
  wobSpeed: number;
  /** Fade over the bottom / top of v (soft ends of columns and rings). */
  fadeV0: number;
  fadeV1: number;
  /** > 0 keeps the silhouette edge, < 0 the facing middle. */
  fresnel: number;
  fresPow: number;
}

export const MESH_DEFAULTS: SurfaceMeshOptions = {
  ...SURF_DEFAULTS,
  prim: 'ring', inner: 0.78, taper: 1, spikes: 28, seed: 1, start: 0, dur: 0.7, size: [2.4, 1, 2.4],
  sizeCurve: cv(0, 0.1, 0.25, 0.75, 1, 1), visCurve: cv(0, 1, 0.3, 1, 1, 0), spin: 0,
  twist: 0, wobble: 0, wobTile: 3, wobSpeed: 1, fadeV0: 0.12, fadeV1: 0.3, fresnel: 0, fresPow: 2,
  tile: [8, 1], scroll: [0, 0.6], cut: 0.2, fill: 0.4, core: 0.4, edgeBoost: 1, gradMap: 'noise',
};

/**
 * A primitive (ring, disc, column, sphere, dome, torus, spikes) drawn with the stylized surface. The spell sets
 * `obj.position` / `obj.quaternion`; update(time) sets the scale from size x sizeCurve, the pattern's time and the
 * dissolve, and hides it outside [start, start + dur].
 */
export class SurfaceMesh {
  readonly o: SurfaceMeshOptions;
  readonly ramp = new Ramp();
  readonly mat: THREE.ShaderMaterial;
  readonly obj: THREE.Mesh;
  private spinQ = new THREE.Quaternion();
  /** The placement the spell set, before the spin. */
  readonly baseQuat = new THREE.Quaternion();

  constructor(opts: Partial<SurfaceMeshOptions>) {
    this.o = { ...MESH_DEFAULTS, ...opts };
    const u = surfUniforms();
    u.uRamp.value = this.ramp.tex;
    Object.assign(u, {
      uTwist: { value: 0 }, uWobble: { value: 0 }, uWobTile: { value: 2 }, uWobSpeed: { value: 1 }, uWobPer: { value: 4 },
      uTimeV: { value: 0 }, uFadeV0: { value: 0 }, uFadeV1: { value: 0 }, uFresnel: { value: 0 }, uFresPow: { value: 2 },
    });
    this.mat = fxMaterial({ vertexShader: M_VS, fragmentShader: M_FS, uniforms: u });
    const o = this.o;
    this.obj = new THREE.Mesh(primGeometry(o.prim, o.inner, o.taper, o.spikes, o.seed), this.mat);
    this.obj.frustumCulled = false;
    this.obj.visible = false;
    this.sync();
  }

  /** Pushes the options to the GPU (call after changing `o`; geometry options are fixed at construction). */
  sync() {
    const o = this.o, u = this.mat.uniforms;
    this.ramp.bake(o);
    applySurf(u, o, !!WRAPPED[o.prim]);
    u.uTwist.value = o.twist; u.uWobble.value = o.wobble; u.uWobTile.value = o.wobTile; u.uWobSpeed.value = o.wobSpeed;
    u.uWobPer.value = Math.max(1, Math.round(o.wobTile));
    u.uFadeV0.value = o.fadeV0; u.uFadeV1.value = o.fadeV1; u.uFresnel.value = o.fresnel; u.uFresPow.value = o.fresPow;
  }

  /** `time`: seconds since the effect started. Returns the life 0..1, or -1 when hidden. */
  update(time: number): number {
    const o = this.o, t = time - o.start;
    const on = t >= 0 && t <= o.dur;
    this.obj.visible = on;
    if (!on) return -1;
    const tn = clamp(t / Math.max(1e-4, o.dur), 0, 1), u = this.mat.uniforms;
    u.uTime.value = t; u.uTimeV.value = t; u.uT.value = tn;
    const s = Math.max(1e-4, evalCurve(o.sizeCurve, tn));
    this.obj.scale.set(o.size[0] * s, o.size[1] * s, o.size[2] * s);
    if (o.spin) {
      this.spinQ.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, THREE.MathUtils.degToRad(o.spin * t));
      this.obj.quaternion.copy(this.baseQuat).multiply(this.spinQ);
    } else this.obj.quaternion.copy(this.baseQuat);
    return tn;
  }

  hide() { this.obj.visible = false; }

  dispose() { this.obj.geometry.dispose(); this.mat.dispose(); this.ramp.dispose(); }
}
