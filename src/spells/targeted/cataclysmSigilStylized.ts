import * as THREE from 'three';
import type { Emitter } from '../../emitter';
import { smoothstep } from '../../effects/common';
import { frameCast, type CastContext } from '../../effects/targeting';
import type { Effect, EffectModule } from '../../effects/types';
import { CURVES, GpuParticles, PathData, Ribbon, SurfaceMesh, cv, gr } from '../../effects/stylized';
import { defaultCataclysmSigil, type CataclysmSigilSettings } from './cataclysmSigil';

/**
 * Cataclysm Sigil, stylized (2026-11-30): the ground AoE rebuilt with the stylized layers (src/effects/stylized) as a
 * side-by-side sample beside `cataclysmSigil.ts`. Same targeting, timeline, hits, telegraphs, camera and solid
 * meteors / bouncing rocks; only the look changes:
 * - the sigil is three layered, counter-rotating "sigil" discs and rings that draw in under the countdown, a crisp
 *   rim, a second sigil in the sky the meteor falls out of, then they crack and a veined crack-disc cools away;
 * - the glow shells and wire cages around the meteors become flame shells plus ribbon tails and shed sparks;
 * - the flash balls and flat rings become a small dome, a star of spikes, three shockwaves, an eruption column and
 *   a light column; the soft puffs become GPU sparks, embers and glints; one dark scorch is the only dark layer.
 * Palette: ART_BIBLE §2 Fire row (core #fff4d6, hot #ffc247, body #ff6a1f, accent #ff4f8b, dark #3a0d0a).
 * Tone every layer from the TONE table below (area layers low, edges carry the light).
 */
const DURATION = 5.4;
const MAIN_RADIUS = 6;
const SAT_RADIUS = 2.2;
const MAIN_FALL_START = 0.6;
const MAIN_IMPACT = 2.2;
const SAT_IMPACTS = [2.5, 2.65, 2.8, 2.95];
const SAT_FALL = 0.5;
const SAT_DIST = 7;
const COLUMN_START = 1.9;
const ROCKS_MAIN = 60;
const ROCKS_SAT = 10;
const ROCKS = ROCKS_MAIN + ROCKS_SAT * 4;
const METEOR_GEO_RADIUS = 2.2;

const FIRE = { core: '#fff4d6', hot: '#ffc247', body: '#ff6a1f', accent: '#ff4f8b', dark: '#3a0d0a' };

/** One place to tone the whole spell: intensity (light added), core (white share) and size (world units). */
const TONE = {
  sealBig: { intensity: 0.5, core: 0, size: MAIN_RADIUS * 1.04 },
  sealMid: { intensity: 0.55, core: 0, size: MAIN_RADIUS * 0.84 },
  sealStar: { intensity: 0.6, core: 0, size: MAIN_RADIUS * 0.58 },
  rim: { intensity: 0.8, core: 0.1, size: MAIN_RADIUS * 1.04 },
  sky: { intensity: 0.45, core: 0, size: 9 },
  satSeal: { intensity: 0.55, core: 0, size: SAT_RADIUS * 1.05 },
  satRim: { intensity: 0.75, core: 0.05, size: SAT_RADIUS * 1.08 },
  shell: { intensity: 0.7, core: 0.1, size: 1.35 },
  tail: { intensity: 0.75, core: 0.08, width: 2.4 },
  tailEdge: { intensity: 0.9, core: 0.2, width: 0.16 },
  column: { intensity: 0.22, core: 0, size: 1.5, height: 45 },
  flash: { intensity: 0.25, core: 0.05, size: 2.4, dur: 0.18 },
  spikes: { intensity: 0.45, core: 0.1, size: 7 },
  shockA: { intensity: 0.75, core: 0.1, size: 20 },
  shockB: { intensity: 0.75, core: 0.1, size: 15 },
  shockC: { intensity: 0.7, core: 0, size: 11 },
  erupt: { intensity: 0.26, core: 0, size: 2.6, height: 15 },
  crack: { intensity: 0.45, core: 0, size: MAIN_RADIUS * 1.1 },
  satShock: { intensity: 0.7, core: 0.1, size: 7 },
  satFlame: { intensity: 0.4, core: 0, size: 1.0, height: 5 },
  scorch: { intensity: 1, alpha: 0.75, size: MAIN_RADIUS * 1.15 },
  motes: { intensity: 1.0 },
  rise: { intensity: 0.9 },
  shed: { intensity: 0.9 },
  sparks: { intensity: 0.7 },
  embers: { intensity: 0.8 },
  glints: { intensity: 0.9 },
};

interface Meteor {
  mesh: THREE.Mesh;
  start: THREE.Vector3;
  end: THREE.Vector3;
  t0: number;
  t1: number;
  radius: number;
  path: PathData;
  shell: SurfaceMesh;
  tail: Ribbon;
  edge: Ribbon;
  shed: GpuParticles;
}

interface Strike {
  pos: THREE.Vector3;
  t: number;
  scale: number;
  done: boolean;
  sparks: GpuParticles;
  meshes: SurfaceMesh[];
}

/** A lumpy dark rock: icosahedron with vertices pushed by a position hash, so shared corners stay joined. */
function createRockGeometry(radius: number) {
  const g = new THREE.IcosahedronGeometry(radius, 1);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const h = Math.sin(Math.round(v.x * 10) * 12.9898 + Math.round(v.y * 10) * 78.233 + Math.round(v.z * 10) * 37.719) * 43758.5453;
    const n = h - Math.floor(h);
    v.multiplyScalar(0.82 + 0.4 * n);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export class CataclysmSigilStylized implements Effect {
  readonly group = new THREE.Group();
  readonly settings: CataclysmSigilSettings;
  readonly emitters: Emitter[] = [];
  shake = 0;
  playing = false;

  /** Last cast; frameCamera and telegraphs read it. Null until the first play(). */
  ctx: CastContext | null = null;
  /** Satellite circle centres (world, y = 0), computed in cast(). */
  readonly sats = [0, 1, 2, 3].map(() => new THREE.Vector3());
  private time = 0;
  private point = new THREE.Vector3();
  private back = new THREE.Vector3(0, 0, 1);

  // --- Solid shapes that stay: meteors, bouncing rocks, the light. ---
  private rockGeo = createRockGeometry(METEOR_GEO_RADIUS);
  private meteors: Meteor[] = [];
  private strikes: Strike[] = [];
  private light = new THREE.PointLight(0xff8a30, 0, 45, 2);
  private rockMat = new THREE.MeshStandardMaterial({
    color: 0x3a2c26, roughness: 0.9, flatShading: true, emissive: 0xff5a10, emissiveIntensity: 0,
  });
  private rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.25), this.rockMat, ROCKS);
  private rockState = Array.from({ length: ROCKS }, () => ({
    p: new THREE.Vector3(0, -50, 0), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), s: 1,
  }));

  // --- Stylized layers (times are seconds after play). ---
  private sealBig!: SurfaceMesh;
  private sealMid!: SurfaceMesh;
  private sealStar!: SurfaceMesh;
  private rim!: SurfaceMesh;
  private sky!: SurfaceMesh;
  private satSeals: SurfaceMesh[] = [];
  private satRims: SurfaceMesh[] = [];
  private column!: SurfaceMesh;
  private flash!: SurfaceMesh;
  private spikes!: SurfaceMesh;
  private shockA!: SurfaceMesh;
  private shockB!: SurfaceMesh;
  private shockC!: SurfaceMesh;
  private erupt!: SurfaceMesh;
  private crack!: SurfaceMesh;
  private scorch!: SurfaceMesh;
  private motes!: GpuParticles;
  private rise!: GpuParticles;
  private embers!: GpuParticles;
  private glints!: GpuParticles;
  private meshes: SurfaceMesh[] = [];
  private ribbons: Ribbon[] = [];
  private particles: GpuParticles[] = [];

  constructor(settings: CataclysmSigilSettings = defaultCataclysmSigil()) {
    this.settings = settings;
    this.rocks.frustumCulled = false;
    this.group.add(this.rocks, this.light);
    this.buildLayers();
    this.reset();
  }

  get duration() { return DURATION; }
  get impactTime() { return MAIN_IMPACT; }

  /** A sigil disc or ring: layered magic circle that draws in, spins and burns away. */
  private sigil(o: {
    prim: 'disc' | 'ring'; inner?: number; start: number; dur: number; size: number; tile: number; spin: number;
    tone: { intensity: number; core: number }; grad: ReturnType<typeof gr>; from?: number; hold?: number;
  }) {
    const hold = o.hold ?? 0.8;
    return new SurfaceMesh({
      prim: o.prim, inner: o.inner ?? 0.8, start: o.start, dur: o.dur, size: [o.size, 1, o.size],
      sizeCurve: cv(0, o.from ?? 0.5, 0.45, 1, 1, 1.04), visCurve: cv(0, 1, hold, 1, 1, 0), spin: o.spin,
      noise: 'sigil', tile: [o.tile, 1], scroll: [0, 0], fill: 0, soft: 0.08, cut: 0.1, core: o.tone.core, edgeBoost: 0,
      gradMap: 'life', grad: o.grad, fadeV0: 0, fadeV1: 0, intensity: o.tone.intensity,
    });
  }

  private buildLayers() {
    const I = MAIN_IMPACT;
    const fire = gr(0, FIRE.dark, 0.3, FIRE.body, 0.72, FIRE.hot, 1, FIRE.core);
    const T = TONE;

    // Anticipation: three counter-rotating sigils draw in on the ground under the telegraph, a crisp rim closes
    // them, a sigil burns in the sky where the meteor will come from.
    const sealDur = I + 0.35;
    this.sealBig = this.sigil({ prim: 'disc', start: 0, dur: sealDur, size: T.sealBig.size, tile: 8, spin: 14, tone: T.sealBig, grad: gr(FIRE.body, FIRE.hot), from: 0.55, hold: 0.9 });
    this.sealMid = this.sigil({ prim: 'ring', inner: 0.35, start: 0.15, dur: sealDur - 0.15, size: T.sealMid.size, tile: 6, spin: -26, tone: T.sealMid, grad: gr(FIRE.body, FIRE.hot, FIRE.accent), from: 0.4, hold: 0.9 });
    this.sealStar = this.sigil({ prim: 'disc', start: 0.3, dur: sealDur - 0.3, size: T.sealStar.size, tile: 3, spin: 48, tone: T.sealStar, grad: gr(FIRE.hot, FIRE.core), from: 0.3, hold: 0.9 });
    this.rim = new SurfaceMesh({
      prim: 'ring', inner: 0.965, start: 0, dur: I + 0.5, size: [T.rim.size, 1, T.rim.size], sizeCurve: cv(0, 0.55, 0.5, 1, 1, 1.02),
      visCurve: cv(0, 1, 0.8, 1, 1, 0), noise: 'none', fill: 1, cut: 0, core: T.rim.core, edgeBoost: 0, gradMap: 'life',
      grad: gr(FIRE.body, FIRE.hot), fadeV0: 0, fadeV1: 0, intensity: T.rim.intensity, alphaCurve: cv(0, 0.35, 0.5, 1, 1, 1),
    });
    this.sky = new SurfaceMesh({
      prim: 'disc', start: 0.2, dur: MAIN_FALL_START + 1.1, size: [T.sky.size, 1, T.sky.size], sizeCurve: cv(0, 0.4, 0.5, 1, 1, 1.1),
      visCurve: cv(0, 1, 0.75, 1, 1, 0), spin: 30, noise: 'sigil', tile: [5, 1], scroll: [0, 0], fill: 0, soft: 0.08, cut: 0.1,
      core: T.sky.core, edgeBoost: 0, gradMap: 'life', grad: gr(FIRE.body, FIRE.hot), fadeV0: 0, fadeV1: 0, intensity: T.sky.intensity,
    });

    // Satellite circles: a small sigil and a rim each, drawn in one after another, spent when their meteor lands.
    for (let i = 0; i < 4; i++) {
      const on = 0.6 + i * 0.12, dur = SAT_IMPACTS[i] + 0.3 - on;
      this.satSeals.push(this.sigil({ prim: 'disc', start: on, dur, size: T.satSeal.size, tile: 4, spin: i % 2 ? -50 : 50, tone: T.satSeal, grad: gr(FIRE.body, FIRE.hot, FIRE.accent), from: 0.5, hold: 0.85 }));
      this.satRims.push(new SurfaceMesh({
        prim: 'ring', inner: 0.9, start: on, dur, size: [T.satRim.size, 1, T.satRim.size], sizeCurve: cv(0, 0.6, 0.4, 1, 1, 1),
        visCurve: cv(0, 1, 0.85, 1, 1, 0), noise: 'none', fill: 1, cut: 0, core: T.satRim.core, edgeBoost: 0, gradMap: 'life',
        grad: gr(FIRE.body, FIRE.hot), fadeV0: 0, fadeV1: 0, intensity: T.satRim.intensity, alphaCurve: cv(0, 0.3, 0.5, 1, 1, 1),
      }));
    }
    this.motes = new GpuParticles({
      start: 0.3, count: 150, emit: 'stream', dur: 1.5, life: [0.6, 1], shape: 'sphere', radius: 9, thickness: 0.4,
      shapeScale: [1, 0.8, 1], speed: [0, 0], converge: 0.96, orbit: 1.6, sprite: 'star', size: [0.07, 0.16], soft: 0.04, halo: 0.4,
      spin: 2, grad: gr('#ffffff', FIRE.hot, FIRE.body), alphaCurve: cv(0, 0, 0.25, 1, 1, 1), sizeCurve: cv(0, 0.4, 0.6, 1, 1, 0.3),
      intensity: T.motes.intensity, seed: 21,
    });
    this.rise = new GpuParticles({
      start: 0.3, count: 130, emit: 'stream', dur: I - 0.5, life: [0.8, 1.5], shape: 'ring', radius: MAIN_RADIUS * 0.92,
      thickness: 0.2, speed: [1.2, 3], dir: [0, 1, 0], spread: 14, drag: 0.4, sprite: 'diamond', size: [0.07, 0.2], soft: 0.05,
      halo: 0.35, spin: 1.5, grad: gr(FIRE.core, FIRE.hot, FIRE.body, FIRE.dark), sizeCurve: CURVES.bell, intensity: T.rise.intensity, seed: 23,
    });

    // The light column that marks the spot, falling just before the meteor.
    this.column = new SurfaceMesh({
      prim: 'cylinder', taper: 0.6, start: COLUMN_START, dur: I - COLUMN_START + 0.9, size: [T.column.size, T.column.height, T.column.size],
      sizeCurve: cv(0, 0.5, 0.25, 1, 1, 1.5), visCurve: cv(0, 1, 0.3, 0.9, 1, 0), noise: 'clouds', tile: [10, 0.35],
      scroll: [0.2, 1.6], contrast: 1.6, cut: 0.38, fill: 0.05, soft: 0.05, bands: 3, twist: 0.6, gradMap: 'noise',
      grad: gr(FIRE.body, FIRE.hot, FIRE.core), core: T.column.core, edgeBoost: 0.4, fadeV0: 0.02, fadeV1: 0.6, intensity: T.column.intensity,
    });

    // Meteors: five (main, four satellites), each with a flame shell, a ribbon tail with a thin edge, shed sparks.
    this.rocks.visible = true;
    for (let i = 0; i < 5; i++) {
      const mesh = new THREE.Mesh(this.rockGeo, new THREE.MeshStandardMaterial({
        color: 0x2a201c, roughness: 0.85, flatShading: true, emissive: 0xff5a10, emissiveIntensity: 0.7,
      }));
      mesh.visible = false;
      const t1 = i === 0 ? I : SAT_IMPACTS[i - 1];
      const t0 = i === 0 ? MAIN_FALL_START : t1 - SAT_FALL;
      const radius = i === 0 ? this.settings.meteorSize : 0.9;
      const path = new PathData();
      const fl = t1 - t0, big = i === 0;
      const shell = new SurfaceMesh({
        prim: 'sphere', start: t0, dur: fl, size: [radius * T.shell.size, radius * T.shell.size, radius * T.shell.size],
        sizeCurve: cv(0, 0.8, 0.2, 1, 1, 1), visCurve: CURVES.flat, noise: 'flames', tile: [4, 3], scroll: [0, -3], contrast: 1.5,
        cut: 0.3, fill: 0.15, soft: 0.05, fresnel: 0.7, fresPow: 1.3, wobble: 0.1, wobTile: 3, wobSpeed: 4, core: T.shell.core, coreThr: 0.75,
        edgeBoost: 0.8, gradMap: 'noise', grad: fire, fadeV0: 0, fadeV1: 0, intensity: T.shell.intensity,
      });
      const tailDur = fl + 0.3;
      const tail = new Ribbon(path, {
        start: t0, dur: tailDur, mode: 'travel', travel: fl / tailDur, tailDelay: 0.25, pathEase: 'in', len: big ? 0.6 : 0.5,
        width: T.tail.width * (big ? 1 : 0.38), face: 'camera', noise: 'flames', tile: [2.2, 1], scroll: [3, 0], distort: 0.35,
        tile2: [1.5, 1], scroll2: [1.2, 0.3], cut: 0.26, fill: 0.2, soft: 0.03, edgeBoost: 0.8, core: T.tail.core, coreThr: 0.78,
        gradMap: 'noise', grad: fire, sizeCurve: cv(0, 0.5, 0.1, 1, 1, 0), tailErode: 0.7, edgePow: 1.6, intensity: T.tail.intensity,
      });
      const edge = new Ribbon(path, {
        start: t0, dur: tailDur - 0.1, mode: 'travel', travel: fl / (tailDur - 0.1), tailDelay: 0.2, pathEase: 'in', len: 0.3,
        width: T.tailEdge.width * (big ? 1 : 0.6), noise: 'none', fill: 1, cut: 0, core: T.tailEdge.core, coreThr: 0.3, edgeBoost: 0,
        gradMap: 'life', grad: gr('#ffffff', FIRE.hot), sizeCurve: cv(0, 0, 0.25, 1, 1, 0), visCurve: CURVES.fade, tailErode: 0,
        intensity: T.tailEdge.intensity,
      });
      const shed = new GpuParticles({
        start: t0, count: big ? 240 : 60, emit: 'stream', dur: fl, emitMode: 'follow', pathEase: 'in', life: [0.4, 0.9], speed: [0, 0],
        radial: [0.3, 1.4], drag: 2, gravity: 2, turbAmp: 0.2, turbFreq: 1.4, sprite: 'star', size: big ? [0.07, 0.2] : [0.05, 0.12],
        soft: 0.04, halo: 0.4, spin: 2.5, grad: gr('#ffffff', FIRE.hot, FIRE.body), sizeCurve: cv(0, 0, 0.15, 1, 1, 0),
        intensity: T.shed.intensity, seed: 30 + i,
      });
      this.meteors.push({ mesh, start: new THREE.Vector3(), end: new THREE.Vector3(), t0, t1, radius, path, shell, tail, edge, shed });
      this.group.add(mesh);
    }

    // The crack and the scorch: veins of fire in the ground that cool, over the only dark layer.
    this.crack = new SurfaceMesh({
      prim: 'disc', start: I, dur: 3, size: [T.crack.size, 1, T.crack.size], sizeCurve: cv(0, 0.5, 0.15, 1, 1, 1.02),
      visCurve: cv(0, 1, 0.5, 0.85, 1, 0), noise: 'flames', tile: [14, 3], scroll: [0, 0], contrast: 1.8, cut: 0.72, fill: 0, soft: 0.06,
      edgeBoost: 1.1, core: T.crack.core, coreThr: 0.8, gradMap: 'life', grad: gr(0, FIRE.hot, 0.25, '#e0400e', 0.6, '#8a1a08', 1, FIRE.dark), fadeV0: 0, fadeV1: 0.08,
      intensity: T.crack.intensity,
    });
    this.scorch = new SurfaceMesh({
      prim: 'disc', start: I, dur: DURATION - I, size: [T.scorch.size, 1, T.scorch.size], sizeCurve: cv(0, 0.45, 0.1, 1, 1, 1),
      visCurve: cv(0, 1, 0.7, 0.9, 1, 0), noise: 'clouds', tile: [6, 1.2], scroll: [0, 0], contrast: 1.8, cut: 0.3, fill: 0.15, soft: 0.08,
      core: 0, edgeBoost: 0, additive: 0, alpha: T.scorch.alpha, gradMap: 'noise', grad: gr('#0a0605', '#1a0d08', '#3a1a10'),
      fadeV0: 0, fadeV1: 0.6, intensity: T.scorch.intensity,
    });

    // The main impact: small hot dome, star of spikes, three shockwaves, an eruption, sparks, embers, glints.
    this.flash = new SurfaceMesh({
      prim: 'dome', start: I, dur: T.flash.dur, size: [T.flash.size, T.flash.size * 0.9, T.flash.size], sizeCurve: cv(0, 0.3, 0.3, 1, 1, 1.2),
      visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0, fresnel: -0.6, fresPow: 1.2, core: T.flash.core, coreThr: 0.5,
      edgeBoost: 0, gradMap: 'life', grad: gr(FIRE.hot, FIRE.body), fadeV0: 0, fadeV1: 0.2, intensity: T.flash.intensity,
    });
    this.spikes = new SurfaceMesh({
      prim: 'spikes', inner: 0.1, spikes: 40, seed: 6, start: I, dur: 0.3, size: [T.spikes.size, T.spikes.size, T.spikes.size],
      sizeCurve: cv(0, 0.1, 0.25, 0.9, 1, 1.1), visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0, core: T.spikes.core,
      coreThr: 0.2, edgeBoost: 0, gradMap: 'v', grad: gr(FIRE.hot, FIRE.body, FIRE.body), fadeV0: 0, fadeV1: 0.6, intensity: T.spikes.intensity,
    });
    const shock = (prim: { size: number; intensity: number; core: number }, delay: number, dur: number, inner: number, grad: ReturnType<typeof gr>, noise: 'clouds' | 'cells') =>
      new SurfaceMesh({
        prim: 'ring', inner, start: I + delay, dur, size: [prim.size, 1, prim.size], sizeCurve: cv(0, 0.04, 0.3, 0.7, 1, 1),
        visCurve: cv(0, 1, 0.3, 0.85, 1, 0), noise, tile: [16, 1], scroll: [0, 1.2], contrast: 1.5, cut: 0.24, fill: 0.3, core: prim.core,
        edgeBoost: 1, gradMap: 'noise', grad, intensity: prim.intensity,
      });
    this.shockA = shock(T.shockA, 0, 0.8, 0.84, fire, 'clouds');
    this.shockB = shock(T.shockB, 0.06, 0.8, 0.88, gr('#3a0d0a', FIRE.body, FIRE.hot), 'cells');
    this.shockC = shock(T.shockC, 0.14, 0.9, 0.9, gr('#4a1020', FIRE.accent, FIRE.hot), 'clouds');
    this.erupt = new SurfaceMesh({
      prim: 'cylinder', taper: 0.45, start: I + 0.02, dur: 1.4, size: [T.erupt.size, T.erupt.height, T.erupt.size],
      sizeCurve: cv(0, 0.3, 0.15, 1, 1, 1.1), visCurve: cv(0, 1, 0.3, 0.8, 1, 0), noise: 'flames', tile: [8, 0.5], scroll: [0.2, 2.2],
      contrast: 1.6, cut: 0.38, fill: 0.08, soft: 0.05, twist: 0.8, gradMap: 'noise', grad: fire, core: T.erupt.core, edgeBoost: 0.5,
      fadeV0: 0.04, fadeV1: 0.85, intensity: T.erupt.intensity,
    });

    // Strikes: index 0 is the main impact, 1..4 the satellites.
    for (let i = 0; i < 5; i++) {
      const main = i === 0;
      const meshes: SurfaceMesh[] = main
        ? [this.flash, this.spikes, this.shockA, this.shockB, this.shockC, this.erupt]
        : [
          new SurfaceMesh({
            prim: 'ring', inner: 0.8, start: SAT_IMPACTS[i - 1], dur: 0.55, size: [T.satShock.size, 1, T.satShock.size],
            sizeCurve: cv(0, 0.1, 0.3, 0.7, 1, 1), visCurve: cv(0, 1, 0.3, 0.85, 1, 0), tile: [12, 1], scroll: [0, 1.2], cut: 0.25, fill: 0.3,
            core: T.satShock.core, edgeBoost: 1, gradMap: 'noise', grad: fire, intensity: T.satShock.intensity,
          }),
          new SurfaceMesh({
            prim: 'cylinder', taper: 0.5, start: SAT_IMPACTS[i - 1], dur: 0.8, size: [T.satFlame.size, T.satFlame.height, T.satFlame.size],
            sizeCurve: cv(0, 0.3, 0.2, 1, 1, 1.1), visCurve: cv(0, 1, 0.3, 0.8, 1, 0), noise: 'flames', tile: [6, 0.5], scroll: [0.2, 2.2],
            contrast: 1.6, cut: 0.38, fill: 0.08, soft: 0.05, gradMap: 'noise', grad: fire, core: T.satFlame.core, edgeBoost: 0.5,
            fadeV0: 0.04, fadeV1: 0.85, intensity: T.satFlame.intensity,
          }),
        ];
      const sparks = new GpuParticles({
        start: main ? I : SAT_IMPACTS[i - 1], count: main ? 220 : 70, emit: 'burst', burstSpread: 0.02, life: [0.4, 1], speed: [1, 5],
        dir: [0, 1, 0], spread: 65, radial: main ? [3, 11] : [2, 6], gravity: 10, drag: 1.5, size: [0.035, 0.09], stretch: 0.045,
        sprite: 'streak', core: 0.5, grad: gr('#ffffff', FIRE.hot, FIRE.body), sizeCurve: CURVES.down, intensity: T.sparks.intensity, seed: 40 + i,
      });
      this.strikes.push({
        pos: new THREE.Vector3(), t: main ? I : SAT_IMPACTS[i - 1], scale: main ? 1 : 0.42, done: false, sparks, meshes,
      });
    }
    this.embers = new GpuParticles({
      start: I, count: 90, emit: 'burst', burstSpread: 0.5, life: [1.2, 2.4], shape: 'sphere', radius: 3, shapeScale: [1, 0.3, 1],
      speed: [0.8, 2.4], dir: [0, 1, 0], spread: 40, radial: [0.2, 1.5], gravity: -0.6, drag: 0.7, turbAmp: 0.4, turbFreq: 1,
      sprite: 'diamond', size: [0.06, 0.16], soft: 0.05, halo: 0.35, flicker: 0.3, spin: 1.5,
      grad: gr(FIRE.core, FIRE.hot, FIRE.body, FIRE.dark), sizeCurve: CURVES.bell, intensity: T.embers.intensity, seed: 50,
    });
    this.glints = new GpuParticles({
      start: I + 0.05, count: 50, emit: 'burst', burstSpread: 0.3, life: [0.6, 1.3], shape: 'sphere', radius: 2.5,
      shapeScale: [1, 0.5, 1], speed: [0.1, 0.6], spread: 180, radial: [0.3, 2], drag: 2, size: [0.08, 0.22], sprite: 'star',
      soft: 0.04, halo: 0.5, flicker: 0.4, spin: 2, grad: gr('#ffffff', FIRE.hot, FIRE.accent), sizeCurve: CURVES.bell,
      intensity: T.glints.intensity, seed: 52,
    });

    this.meshes = [
      this.scorch, this.sealBig, this.sealMid, this.sealStar, this.rim, this.sky, this.column, this.crack,
      ...this.satSeals, ...this.satRims, ...this.meteors.map((m) => m.shell), ...this.strikes.flatMap((s) => s.meshes),
    ];
    this.ribbons = this.meteors.flatMap((m) => [m.tail, m.edge]);
    this.particles = [this.motes, this.rise, this.embers, this.glints, ...this.meteors.map((m) => m.shed), ...this.strikes.map((s) => s.sparks)];
    // The dark scorch first so the light ones add over it.
    this.group.add(this.scorch.obj);
    for (const m of this.meshes) if (m !== this.scorch) this.group.add(m.obj);
    for (const r of this.ribbons) this.group.add(r.obj);
    for (const p of this.particles) this.group.add(p.obj);
  }

  cast(ctx: CastContext) {
    this.ctx = ctx;
    this.point.copy(ctx.point).setY(0);
    // Direction from the target toward the caster; the meteor comes from that side.
    this.back.set(ctx.from.x - this.point.x, 0, ctx.from.z - this.point.z);
    if (this.back.lengthSq() < 1e-4) this.back.set(-Math.sin(ctx.aim), 0, -Math.cos(ctx.aim));
    if (this.back.lengthSq() < 1e-4) this.back.set(0, 0, 1);
    this.back.normalize();
    for (let i = 0; i < 4; i++) {
      const yaw = ctx.aim + Math.PI / 4 + (i * Math.PI) / 2;
      this.sats[i].set(this.point.x + Math.sin(yaw) * SAT_DIST, 0, this.point.z + Math.cos(yaw) * SAT_DIST);
    }
    const m0 = this.meteors[0];
    m0.radius = this.settings.meteorSize;
    m0.start.copy(this.point).addScaledVector(this.back, 25).setY(45);
    m0.end.copy(this.point).setY(m0.radius * 0.5);
    for (let i = 0; i < 4; i++) {
      const m = this.meteors[i + 1];
      m.start.copy(this.sats[i]).addScaledVector(this.back, 3).setY(14);
      m.end.copy(this.sats[i]).setY(m.radius * 0.5);
      this.strikes[i + 1].pos.copy(this.sats[i]);
    }
    this.strikes[0].pos.copy(this.point);

    const c = this.point, g = (m: SurfaceMesh, y: number, at = c) => m.obj.position.set(at.x, y, at.z);
    g(this.scorch, 0.02); g(this.sealBig, 0.05); g(this.sealMid, 0.055); g(this.sealStar, 0.06); g(this.rim, 0.065);
    g(this.sky, 34); g(this.column, 0); g(this.crack, 0.07);
    g(this.flash, 0); g(this.spikes, 1); g(this.shockA, 0.08); g(this.shockB, 0.085); g(this.shockC, 0.09); g(this.erupt, 0);
    for (let i = 0; i < 4; i++) {
      const p = this.sats[i];
      g(this.satSeals[i], 0.05, p); g(this.satRims[i], 0.055, p);
      g(this.strikes[i + 1].meshes[0], 0.08, p); g(this.strikes[i + 1].meshes[1], 0, p);
    }
    // Each meteor's line is the path its tail, its edge line and its shed sparks ride.
    for (const m of this.meteors) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 12; k++) pts.push(new THREE.Vector3().lerpVectors(m.start, m.end, k / 12));
      m.path.set(pts);
      m.shed.emit(new THREE.Vector3(), m.path);
    }
    this.motes.emit(new THREE.Vector3(c.x, 5, c.z));
    this.rise.emit(new THREE.Vector3(c.x, 0.15, c.z));
    this.embers.emit(new THREE.Vector3(c.x, 0.5, c.z));
    this.glints.emit(new THREE.Vector3(c.x, 1.2, c.z));
    for (const s of this.strikes) s.sparks.emit(new THREE.Vector3(s.pos.x, 0.4, s.pos.z));
  }

  play() {
    this.reset();
    this.playing = true;
  }

  private reset() {
    this.time = 0;
    this.shake = 0;
    for (const s of this.strikes) s.done = false;
    for (const r of this.rockState) { r.p.set(0, -50, 0); r.v.set(0, 0, 0); }
    this.layout(0);
  }

  update(dt: number) {
    if (!this.playing) return;
    this.time += dt;
    if (this.time >= DURATION) {
      if (this.settings.loop) { this.play(); return; }
      this.playing = false;
    }
    for (let i = 0; i < this.strikes.length; i++) {
      if (!this.strikes[i].done && this.time >= this.strikes[i].t) this.onStrike(i);
    }
    this.layout(dt);
  }

  private layout(dt: number) {
    const t = this.time;
    const after = t - MAIN_IMPACT;
    const fade = 1 - smoothstep((t - (DURATION - 0.9)) / 0.9);
    const cast = !!this.ctx;
    for (const m of this.meshes) if (cast) m.update(t); else m.hide();
    for (const r of this.ribbons) if (cast) r.update(t); else r.hide();
    for (const p of this.particles) if (cast) p.update(t); else p.hide();
    const counting = Math.min(1, t / MAIN_IMPACT);

    // The caster burns up with the countdown.
    if (this.ctx) {
      const pulse = 0.78 + 0.22 * Math.sin(t * (4 + 14 * counting * counting));
      const glow = smoothstep(t / 1.6) * (1 - smoothstep((t - 1.8) / 0.5));
      this.ctx.caster.material.emissive.setRGB(0.8 * glow * pulse, 0.3 * glow * pulse, 0.04 * glow);
    }

    // --- Meteors: solid rock plus its flame shell. ---
    let fall = 0;
    this.meteors.forEach((m, i) => {
      const spanned = (t - m.t0) / (m.t1 - m.t0);
      const flying = cast && spanned >= 0 && spanned < 1;
      m.mesh.visible = flying;
      if (!flying) return;
      const e = i === 0 ? spanned * spanned : Math.pow(spanned, 1.6);
      const p = m.mesh.position.lerpVectors(m.start, m.end, e);
      m.mesh.scale.setScalar(m.radius / METEOR_GEO_RADIUS);
      m.mesh.rotation.set(t * 1.6 + i, t * 2.3, t * 0.9);
      m.shell.obj.position.copy(p);
      fall = Math.max(fall, i === 0 ? 0.05 + 0.4 * e : 0.12);
    });

    // --- Strikes: shake and light. ---
    let boom = 0;
    let lightAt: THREE.Vector3 | null = null;
    let lightK = 0;
    for (const st of this.strikes) {
      const a = t - st.t;
      if (a < 0 || !st.done) continue;
      const k = st.scale;
      boom = Math.max(boom, (k > 0.9 ? 0.9 : 0.35) * Math.exp(-a * (k > 0.9 ? 5 : 9)));
      const lk = k * Math.exp(-a * 7);
      if (lk > lightK) { lightK = lk; lightAt = st.pos; }
    }
    this.shake = Math.max(boom, t < MAIN_IMPACT ? fall * 0.15 : 0);
    if (lightAt) this.light.position.set(lightAt.x, 4, lightAt.z);
    this.light.intensity = 260 * lightK * fade;

    // --- Rocks: ballistic with a damped bounce, settling on the ground. ---
    const m = new THREE.Matrix4();
    const rq = new THREE.Quaternion();
    const rs = new THREE.Vector3();
    let rockHeat = 0;
    for (let i = 0; i < ROCKS; i++) {
      const r = this.rockState[i];
      if (dt > 0 && r.p.y > -10) {
        r.v.y -= 18 * dt;
        r.p.addScaledVector(r.v, dt);
        r.r.set(r.r.x + r.w.x * dt, r.r.y + r.w.y * dt, r.r.z + r.w.z * dt);
        const floor = 0.2 * r.s;
        if (r.p.y < floor) {
          r.p.y = floor;
          if (Math.abs(r.v.y) < 2) { r.v.set(0, 0, 0); r.w.set(0, 0, 0); } else {
            r.v.y = -r.v.y * 0.35;
            r.v.x *= 0.7; r.v.z *= 0.7;
            r.w.multiplyScalar(0.6);
          }
        }
      }
      if (r.p.y > -10) rockHeat = 1;
      m.compose(r.p, rq.setFromEuler(r.r), rs.setScalar(Math.max(1e-4, r.s * fade))); // never 0: NaN normals → black frame
      this.rocks.setMatrixAt(i, m);
    }
    this.rocks.instanceMatrix.needsUpdate = true;
    this.rockMat.emissiveIntensity = rockHeat * 0.8 * Math.exp(-Math.max(0, after) * 0.9);
  }

  private onStrike(i: number) {
    const st = this.strikes[i];
    st.done = true;
    const p = st.pos;
    const ctx = this.ctx;
    const s = this.settings;
    if (i === 0) {
      this.launchRocks(0, ROCKS_MAIN, p, 1);
      if (ctx) ctx.targets.forEach((e) => ctx.hit(e, { damage: s.damage, knock: 10, from: p }));
    } else {
      this.launchRocks(ROCKS_MAIN + (i - 1) * ROCKS_SAT, ROCKS_SAT, p, 0.5);
      if (ctx) {
        ctx.targets.forEach((e, j) => {
          const tp = ctx.targetPos[j];
          if (tp && Math.hypot(tp.x - p.x, tp.z - p.z) <= SAT_RADIUS) {
            ctx.hit(e, { damage: s.satelliteDamage, knock: 5, from: p });
          }
        });
      }
    }
  }

  private launchRocks(first: number, count: number, p: THREE.Vector3, power: number) {
    for (let j = 0; j < count; j++) {
      const r = this.rockState[first + j];
      const a = Math.random() * Math.PI * 2;
      const sp = (3 + Math.random() * 9) * power;
      r.p.set(p.x, 0.5, p.z);
      r.v.set(Math.cos(a) * sp, (6 + Math.random() * 9) * power, Math.sin(a) * sp);
      r.w.set(Math.random() * 10, Math.random() * 10, Math.random() * 10);
      r.s = (0.5 + Math.random() * 1.1) * (power > 0.9 ? 1.3 : 0.8);
    }
  }
}

export const cataclysmSigilStylizedModule: EffectModule = {
  label: 'cataclysm sigil (stylized)',
  category: 'targeted',
  targeting: { mode: 'ground', radius: MAIN_RADIUS },
  create: () => new CataclysmSigilStylized(),
  telegraphs(effect) {
    const e = effect as CataclysmSigilStylized;
    if (!e.ctx) return [];
    const c = e.ctx.point;
    return [
      { shape: { kind: 'circle', x: c.x, z: c.z, radius: MAIN_RADIUS }, start: 0.1, impact: MAIN_IMPACT, until: 3.4 },
      ...e.sats.map((p, i) => ({
        shape: { kind: 'circle' as const, x: p.x, z: p.z, radius: SAT_RADIUS }, start: 0.6, impact: SAT_IMPACTS[i],
      })),
    ];
  },
  bloom: { enabled: true, strength: 0.6, radius: 0.55, threshold: 0.82 },
  frameCamera(camera, controls, effect) {
    const e = effect as CataclysmSigilStylized;
    if (e.ctx) frameCast(camera, controls, e.ctx, 20);
  },
  buildGui(f, effect) {
    const e = effect as CataclysmSigilStylized;
    const s = e.settings;
    f.add(s, 'loop');
    f.add(s, 'meteorSize', 1, 4, 0.1).name('meteor size');
    f.add(s, 'damage', 1, 200, 1);
    f.add(s, 'satelliteDamage', 1, 100, 1).name('satellite damage');
  },
};
