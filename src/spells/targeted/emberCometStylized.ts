import * as THREE from 'three';
import type { Emitter } from '../../emitter';
import { smoothstep } from '../../effects/common';
import { clearScreenFx, createScreenFx, impactFrameAt } from '../../effects/parts';
import { frameCast, type CastContext } from '../../effects/targeting';
import type { Effect, EffectModule } from '../../effects/types';
import { CURVES, GpuParticles, PathData, Ribbon, SurfaceMesh, cv, gr } from '../../effects/stylized';
import { defaultEmberComet, type EmberCometSettings } from './emberComet';

/**
 * Ember Comet, stylized (2026-11-30): the reference spell rebuilt with the stylized layers (src/effects/stylized),
 * a side-by-side sample beside `emberComet.ts`. The same timeline, three strikes, hits, telegraphs, camera, dark
 * faceted rock, shadow telegraph, crater plates and aftershock spike crowns; only the look of the fire changes:
 * - the glow ball and the puff clusters become a flame shell on the rock's leading edge and a ribbon trail whose
 *   tail burns away first, with a thin hot edge line and embers that shed and fall under gravity;
 * - the flat rings and star pops become a small hot dome, a star of spikes, a flame shockwave, a flame column and
 *   a cracked molten ground disc that cools to red;
 * - sparks and embers are GPU particles (falling with gravity); the one dark layer is the toon smoke.
 * Palette: ART_BIBLE §2 Fire / phoenix row (core #fff4d6, hot #ffc247, body #ff6a1f, accent #ff4f8b, dark #3a0d0a).
 * White stays in thin cores; the body is orange/red. Tone every layer from the TONE table.
 */
const DURATION = 3.0;
const HIT = 0.9;
const STROBE_FRAME = 2 / 60;
const PLATES = 7;
const CROWN = 9; // spikes per aftershock

/** One place to tone the look: intensity (light added), core (white in the hottest part), size (world units, x strike scale). */
const TONE = {
  caster: { intensity: 0.7, core: 0, size: 2.6 },
  seal: { intensity: 0.7, core: 0, size: 4.4 },
  trail: { intensity: 0.85, core: 0.08, size: 3.0 },
  edge: { intensity: 0.85, core: 0.12, size: 0.28 },
  front: { intensity: 0.8, core: 0.1, size: 1.3 }, // x rock radius
  fallEmbers: { intensity: 0.9, core: 0, size: 1 },
  dome: { intensity: 0.3, core: 0.05, size: 1.6 },
  spikes: { intensity: 0.45, core: 0.08, size: 4.5 },
  shock: { intensity: 0.85, core: 0.15, size: 9 },
  molten: { intensity: 0.7, core: 0, size: 4.4 },
  column: { intensity: 0.32, core: 0, size: 1.3 },
  sparks: { intensity: 0.7, core: 0.15, size: 1 },
  embers: { intensity: 0.9, core: 0, size: 1 },
  smoke: { intensity: 1.0, core: 0, size: 1.5 }, // the one dark, normal-blended layer
};

const FIRE = { core: '#fff4d6', hot: '#ffc247', body: '#ff6a1f', accent: '#ff4f8b', dark: '#3a0d0a', red: '#b8300f' };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

interface Strike {
  pos: THREE.Vector3;
  fallStart: number;
  fallDur: number;
  hit: number;
  rock: number; // rock radius multiplier (main uses settings.rockSize)
  back: number;
  height: number;
  damage: number;
  radius: number; // enemies within this of pos are hit (aftershocks only)
  done: boolean;
}

/** The stylized layers of one strike. */
interface StrikeLayers {
  path: PathData;
  trail: Ribbon;
  edge: Ribbon;
  front: SurfaceMesh;
  fallEmbers: GpuParticles;
  dome: SurfaceMesh;
  spikes: SurfaceMesh;
  shock: SurfaceMesh;
  molten: SurfaceMesh;
  column: SurfaceMesh;
  sparks: GpuParticles;
  embers: GpuParticles;
  smoke: GpuParticles;
}

/** Strike scale of the impact layers (main, small, medium) and the particle counts. */
const KS = [1, 0.5, 0.65];
const SPARKS = [180, 60, 90];
const EMBERS = [100, 34, 56];
const SMOKE = [36, 14, 20];
const FALL_EMBERS = [110, 44, 60];

export class EmberCometStylized implements Effect {
  readonly group = new THREE.Group();
  readonly settings: EmberCometSettings;
  readonly emitters: Emitter[] = [];
  readonly screen = createScreenFx();
  shake = 0;
  playing = false;

  /** Last cast; frameCamera and telegraphs read it. Null until the first cast. */
  ctx: CastContext | null = null;
  private time = 0;

  private point = new THREE.Vector3();
  /** Unit ground direction from the aim point toward the caster (the side the comet arrives from). */
  private dir = new THREE.Vector3(0, 0, 1);
  private perp = new THREE.Vector3(1, 0, 0);
  private from = new THREE.Vector3();
  private strikes: Strike[];

  // Solid shapes that are the spell's identity: the dark faceted rock, its ground shadow, crater plates, spike crowns.
  private rockGeo = EmberCometStylized.makeRockGeometry();
  private rockMat = new THREE.MeshStandardMaterial({
    color: 0x2b2330, roughness: 0.85, metalness: 0.1, flatShading: true, emissive: 0xff4a10, emissiveIntensity: 0.25,
  });
  private rocks: THREE.Mesh[] = [];
  private shadowGeo = new THREE.CircleGeometry(1, 7);
  private shadows: THREE.Mesh[] = [];
  private shadowMats: THREE.MeshBasicMaterial[] = [];

  private plateMat = new THREE.MeshStandardMaterial({ color: 0x2e2733, roughness: 0.9, flatShading: true, emissive: 0xff3a10, emissiveIntensity: 0 });
  private plates: THREE.InstancedMesh;
  private plateSeed = Array.from({ length: PLATES }, (_, i) => ({
    a: (i / PLATES) * Math.PI * 2 + (Math.random() - 0.5) * 0.4,
    r: 2.2 + Math.random() * 1.0,
    s: 0.9 + Math.random() * 0.6,
    tilt: 0.55 + Math.random() * 0.4,
  }));
  private crownMat = new THREE.MeshStandardMaterial({ color: 0x15101a, roughness: 0.8, flatShading: true });
  private crown: THREE.InstancedMesh;
  private crownSeed = Array.from({ length: CROWN * 2 }, (_, i) => ({
    a: ((i % CROWN) / CROWN) * Math.PI * 2 + Math.random() * 0.3,
    h: 0.8 + Math.random() * 0.9,
    w: 0.8 + Math.random() * 0.4,
  }));

  // --- Stylized layers (times are seconds after play). ---
  private casterSeal!: SurfaceMesh;
  private targetSeal!: SurfaceMesh;
  private layers: StrikeLayers[] = [];
  private meshes: SurfaceMesh[] = [];
  private ribbons: Ribbon[] = [];
  private particles: GpuParticles[] = [];

  private tmpM = new THREE.Matrix4();
  private tmpQ = new THREE.Quaternion();
  private tmpQ2 = new THREE.Quaternion();
  private tmpS = new THREE.Vector3();
  private tmpP = new THREE.Vector3();
  private tmpV = new THREE.Vector3();
  private tmpW = new THREE.Vector3();
  private tmpT = new THREE.Vector3();
  private readonly UP = new THREE.Vector3(0, 1, 0);
  private readonly AX = new THREE.Vector3(1, 0, 0);

  constructor(settings: EmberCometSettings = defaultEmberComet()) {
    this.settings = settings;
    this.screen.tint.set(0x3a2a40);
    this.screen.impactColor.set(0xffd9a0);
    this.screen.speedLineColor.set(0xffd090);

    this.strikes = [
      { pos: new THREE.Vector3(), fallStart: 0.55, fallDur: 0.35, hit: HIT, rock: 1, back: 12, height: 25, damage: settings.damage, radius: Infinity, done: false },
      { pos: new THREE.Vector3(), fallStart: 1.05, fallDur: 0.2, hit: 1.25, rock: 0.55, back: 7, height: 14, damage: 20, radius: 2, done: false },
      { pos: new THREE.Vector3(), fallStart: 1.3, fallDur: 0.2, hit: 1.5, rock: 0.75, back: 7, height: 14, damage: 20, radius: 2.4, done: false },
    ];

    for (let i = 0; i < 3; i++) {
      const rock = new THREE.Mesh(this.rockGeo, this.rockMat);
      rock.visible = false;
      this.rocks.push(rock);
      const mat = new THREE.MeshBasicMaterial({ color: 0x07040a, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      this.shadowMats.push(mat);
      const sh = new THREE.Mesh(this.shadowGeo, mat);
      sh.rotation.x = -Math.PI / 2;
      sh.visible = false;
      this.shadows.push(sh);
      this.group.add(rock, sh);
    }

    // Plates: flat triangular slabs, base on the ground, tip up.
    const tri = new THREE.Shape();
    tri.moveTo(-0.7, 0); tri.lineTo(0.7, 0); tri.lineTo(0.1, 2.2); tri.closePath();
    const plateGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.35, bevelEnabled: false });
    plateGeo.translate(0, 0, -0.175);
    this.plates = new THREE.InstancedMesh(plateGeo, this.plateMat, PLATES);
    this.plates.frustumCulled = false;
    const coneGeo = new THREE.ConeGeometry(0.22, 1, 5);
    coneGeo.translate(0, 0.5, 0);
    this.crown = new THREE.InstancedMesh(coneGeo, this.crownMat, CROWN * 2);
    this.crown.frustumCulled = false;
    this.group.add(this.plates, this.crown);

    this.buildLayers();
    this.reset();
  }

  /** Low-poly rock: an icosahedron with positions displaced by a deterministic function (so shared corners agree). */
  private static makeRockGeometry() {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 1 + 0.22 * Math.sin(x * 7.1 + y * 3.3) * Math.cos(z * 5.7 + x * 2.1) + 0.12 * Math.sin(y * 9.3 - z * 4.1);
      p.setXYZ(i, x * k * 1.1, y * k * 0.9, z * k);
    }
    g.computeVertexNormals();
    return g;
  }

  get duration() {
    return DURATION;
  }

  get impactTime() {
    return HIT;
  }

  /** Aim point and the two aftershock spots (world), for telegraphs. */
  get spots(): THREE.Vector3[] {
    return this.strikes.map((s) => s.pos);
  }

  private buildLayers() {
    const T = TONE;
    const fire = gr(0, FIRE.dark, 0.3, FIRE.red, 0.62, FIRE.body, 0.85, FIRE.hot, 1, FIRE.core);

    // Anticipation: a sigil under the caster, a sigil closing on the aim point (the ground the shadow slides to).
    this.casterSeal = new SurfaceMesh({
      prim: 'disc', start: 0, dur: 0.9, size: [T.caster.size, 1, T.caster.size], sizeCurve: cv(0, 0.5, 0.6, 1, 1, 1.1),
      visCurve: cv(0, 1, 0.7, 1, 1, 0), spin: 60, noise: 'sigil', tile: [6, 1], scroll: [0, 0], fill: 0, soft: 0.08,
      cut: 0.1, core: T.caster.core, edgeBoost: 0, gradMap: 'life', grad: gr(FIRE.body, FIRE.hot), fadeV0: 0, fadeV1: 0,
      intensity: T.caster.intensity,
    });
    const sealDur = HIT + 0.25 - 0.05, f = (HIT - 0.05) / sealDur;
    this.targetSeal = new SurfaceMesh({
      prim: 'disc', start: 0.05, dur: sealDur, size: [T.seal.size, 1, T.seal.size],
      sizeCurve: cv(0, 1, f * 0.8, 0.62, f, 0.58, f + 0.06, 0.8, 1, 0.86), visCurve: cv(0, 1, f, 1, 1, 0), spin: -45,
      noise: 'sigil', tile: [4, 1], scroll: [0, 0], fill: 0, soft: 0.08, cut: 0.1, core: T.seal.core, edgeBoost: 0,
      gradMap: 'life', grad: gr(FIRE.red, FIRE.body, FIRE.hot), fadeV0: 0, fadeV1: 0, intensity: T.seal.intensity,
    });
    this.meshes.push(this.casterSeal, this.targetSeal);

    this.strikes.forEach((s, i) => {
      const k = KS[i], R = i === 0 ? this.settings.rockSize : this.settings.rockSize * s.rock;
      const fd = s.fallDur, fs = s.fallStart, hit = s.hit;
      const path = new PathData();

      // The fall: a flame ribbon along the descent whose tail burns away first, a thin hot edge line, embers shed
      // behind that fall under gravity, and a flame shell hugging the rock's leading edge.
      const trailDur = fd + 0.3;
      const trail = new Ribbon(path, {
        start: fs, dur: trailDur, mode: 'travel', travel: fd / trailDur, tailDelay: 0.15, pathEase: 'in', len: 0.42,
        width: T.trail.size * (R / 2.2), face: 'camera', noise: 'flames', tile: [2.5, 1], scroll: [3, 0], distort: 0.35,
        tile2: [1.5, 1], scroll2: [1.2, 0.3], cut: 0.28, fill: 0.22, soft: 0.03, edgeBoost: 0.8, core: T.trail.core,
        coreThr: 0.8, gradMap: 'noise', grad: fire, sizeCurve: cv(0, 0.6, 0.08, 1, 1, 0), tailErode: 0.7, edgePow: 1.6,
        intensity: T.trail.intensity,
      });
      const edgeDur = fd + 0.2;
      const edge = new Ribbon(path, {
        start: fs, dur: edgeDur, mode: 'travel', travel: fd / edgeDur, tailDelay: 0.2, pathEase: 'in', len: 0.26,
        width: T.edge.size * (R / 2.2), noise: 'none', fill: 1, cut: 0, core: T.edge.core, coreThr: 0.3, edgeBoost: 0,
        gradMap: 'life', grad: gr(FIRE.core, FIRE.hot, FIRE.body), sizeCurve: cv(0, 0, 0.25, 1, 1, 0), visCurve: CURVES.fade,
        tailErode: 0, intensity: T.edge.intensity,
      });
      const front = new SurfaceMesh({
        prim: 'sphere', start: fs, dur: fd + 0.02, size: [R * T.front.size, R * T.front.size, R * T.front.size],
        sizeCurve: cv(0, 1, 1, 1), visCurve: cv(0, 1, 0.9, 1, 1, 0), noise: 'flames', tile: [4, 3], scroll: [0, -2.5],
        contrast: 1.5, cut: 0.32, fill: 0.12, soft: 0.04, fresnel: 0.45, fresPow: 1.4, wobble: 0.08, wobTile: 3,
        wobSpeed: 4, core: T.front.core, coreThr: 0.8, edgeBoost: 0.6, gradMap: 'noise', grad: fire, fadeV0: 0, fadeV1: 0,
        intensity: T.front.intensity,
      });
      const fallEmbers = new GpuParticles({
        start: fs, count: FALL_EMBERS[i], emit: 'stream', dur: fd, emitMode: 'follow', pathEase: 'in', life: [0.5, 1.1],
        speed: [0, 0], radial: [0.2, 1.6], gravity: 5, drag: 1.2, turbAmp: 0.2, turbFreq: 1.3, sprite: 'disc',
        size: [0.06 * T.fallEmbers.size, 0.15 * T.fallEmbers.size], soft: 0.1, halo: 0.5, core: T.fallEmbers.core,
        grad: gr(FIRE.hot, FIRE.body, FIRE.red), alphaCurve: cv(0, 0, 0.1, 1, 1, 0), sizeCurve: cv(0, 0.3, 0.2, 1, 1, 0.2),
        intensity: T.fallEmbers.intensity, seed: 21 + i,
      });

      // The landing: a small hot dome (0.2 s at most), a star of spikes, a flame shockwave, a flame column, a cracked
      // molten ground disc that cools to red, sparks and embers that fall, and the toon smoke (the dark layer).
      const dome = new SurfaceMesh({
        prim: 'dome', start: hit, dur: 0.18, size: [T.dome.size * k, T.dome.size * k * 0.9, T.dome.size * k],
        sizeCurve: cv(0, 0.3, 0.3, 1, 1, 1.3), visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0,
        fresnel: -0.6, fresPow: 1.2, core: T.dome.core, coreThr: 0.5, edgeBoost: 0, gradMap: 'life', grad: gr(FIRE.hot, FIRE.body),
        fadeV0: 0, fadeV1: 0.2, intensity: T.dome.intensity,
      });
      const spikes = new SurfaceMesh({
        prim: 'spikes', inner: 0.1, spikes: i === 0 ? 34 : 20, seed: 4 + i, start: hit, dur: 0.3,
        size: [T.spikes.size * k, T.spikes.size * k, T.spikes.size * k], sizeCurve: cv(0, 0.1, 0.25, 0.9, 1, 1.1),
        visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0, core: T.spikes.core, coreThr: 0.2, edgeBoost: 0,
        gradMap: 'v', grad: gr(FIRE.core, FIRE.hot, FIRE.body), fadeV0: 0, fadeV1: 0.6, intensity: T.spikes.intensity,
      });
      const shock = new SurfaceMesh({
        prim: 'ring', inner: 0.8, start: hit, dur: i === 0 ? 0.6 : 0.45, size: [T.shock.size * k, 1, T.shock.size * k],
        sizeCurve: cv(0, 0.05, 0.25, 0.7, 1, 1), visCurve: cv(0, 1, 0.3, 0.9, 1, 0), noise: 'flames', tile: [14, 1],
        scroll: [0, 1.6], cut: 0.25, fill: 0.35, core: T.shock.core, edgeBoost: 1, gradMap: 'noise', grad: fire,
        intensity: T.shock.intensity,
      });
      const molten = new SurfaceMesh({
        prim: 'disc', start: hit, dur: i === 0 ? 2.0 : 1.5, size: [T.molten.size * k, 1, T.molten.size * k],
        sizeCurve: cv(0, 0.5, 0.15, 1, 1, 1), visCurve: cv(0, 1, 0.5, 0.85, 1, 0), noise: 'cells', tile: [10, 5],
        scroll: [0, 0], contrast: 1.6, cut: 0.3, fill: 0.04, soft: 0.05, edgeBoost: 1, edgeW: 0.14, core: T.molten.core,
        gradMap: 'noise', grad: gr(0, FIRE.dark, 0.4, FIRE.red, 0.75, FIRE.body, 1, FIRE.hot), fadeV0: 0, fadeV1: 0.45,
        intensity: T.molten.intensity,
      });
      const column = new SurfaceMesh({
        prim: 'cylinder', taper: 0.5, start: hit + 0.03, dur: i === 0 ? 0.75 : 0.5,
        size: [T.column.size * k, 5.5 * k, T.column.size * k], sizeCurve: cv(0, 0.4, 0.15, 1, 1, 1),
        visCurve: cv(0, 1, 0.3, 0.75, 1, 0), noise: 'flames', tile: [8, 0.5], scroll: [0.2, 2], contrast: 1.5, cut: 0.34,
        fill: 0.05, soft: 0.05, bands: 3, twist: 0.5, gradMap: 'noise', grad: fire, core: T.column.core, edgeBoost: 0.5,
        fadeV0: 0.04, fadeV1: 0.9, intensity: T.column.intensity,
      });
      const sparks = new GpuParticles({
        start: hit, count: SPARKS[i], emit: 'burst', burstSpread: 0.02, life: [0.4, 0.95], speed: [1, 5], dir: [0, 1, 0],
        spread: 65, radial: [3, 10], gravity: 10, drag: 1.4, size: [0.035 * T.sparks.size, 0.09 * T.sparks.size],
        stretch: 0.045, sprite: 'streak', core: T.sparks.core, grad: gr(FIRE.hot, FIRE.body, FIRE.red), sizeCurve: CURVES.down,
        intensity: T.sparks.intensity, seed: 31 + i,
      });
      const embers = new GpuParticles({
        start: hit + 0.03, count: EMBERS[i], emit: 'burst', burstSpread: 0.1, life: [1, 2], shape: 'sphere',
        radius: 0.8 * k + 0.2, speed: [2, 7], dir: [0, 1, 0], spread: 70, radial: [1.5, 6], gravity: 7, drag: 0.8,
        turbAmp: 0.3, turbFreq: 1.2, size: [0.07 * T.embers.size, 0.17 * T.embers.size], sprite: 'disc', soft: 0.1, halo: 0.5,
        flicker: 0.3, core: T.embers.core, grad: gr(FIRE.hot, FIRE.body, FIRE.red, FIRE.dark),
        alphaCurve: cv(0, 1, 0.7, 1, 1, 0), sizeCurve: cv(0, 0.5, 0.2, 1, 1, 0.3), intensity: T.embers.intensity, seed: 41 + i,
      });
      const smoke = new GpuParticles({
        start: hit + 0.04, count: SMOKE[i], emit: 'burst', burstSpread: 0.15, life: [1.2, 2], shape: 'sphere',
        radius: 0.8 * k + 0.2, speed: [0.3, 1], dir: [0, 1, 0], spread: 40, radial: [1, 3.5], drag: 1.8,
        size: [0.9 * T.smoke.size * (0.6 + 0.4 * k), 1.8 * T.smoke.size * (0.6 + 0.4 * k)], sprite: 'smoke', soft: 0.02,
        dissolve: 0.9, shade: 0.5, additive: 0, grad: gr('#4a2a22', '#2a1614', '#140b0c'),
        alphaCurve: cv(0, 0.9, 0.6, 0.7, 1, 0), sizeCurve: cv(0, 0.3, 0.3, 1, 1, 1), intensity: T.smoke.intensity, seed: 51 + i,
      });

      this.layers.push({ path, trail, edge, front, fallEmbers, dome, spikes, shock, molten, column, sparks, embers, smoke });
      this.meshes.push(front, dome, spikes, shock, molten, column);
      this.ribbons.push(trail, edge);
      this.particles.push(fallEmbers, sparks, embers, smoke);
    });

    // The dark smoke goes in first, so every light layer adds over it.
    for (const L of this.layers) this.group.add(L.smoke.obj);
    for (const m of this.meshes) this.group.add(m.obj);
    for (const r of this.ribbons) this.group.add(r.obj);
    for (const p of this.particles) if (!this.layers.some((L) => L.smoke === p)) this.group.add(p.obj);
  }

  cast(ctx: CastContext) {
    this.ctx = ctx;
    this.point.copy(ctx.point).setY(0);
    this.from.copy(ctx.from).setY(0);
    this.dir.copy(this.from).sub(this.point).setY(0);
    if (this.dir.lengthSq() < 1e-6) this.dir.set(0, 0, 1);
    this.dir.normalize();
    this.perp.set(-this.dir.z, 0, this.dir.x);
    const [m, a, b] = this.strikes;
    m.pos.copy(this.point);
    a.pos.copy(this.point).addScaledVector(this.tmpV.copy(this.perp).multiplyScalar(0.9).addScaledVector(this.dir, 0.44).normalize(), 3);
    b.pos.copy(this.point).addScaledVector(this.tmpV.copy(this.perp).multiplyScalar(-0.75).addScaledVector(this.dir, -0.66).normalize(), 3);
    this.screen.silhouettes = [ctx.caster.group, ...ctx.targets.map((e) => e.group)];
    this.screen.focus.copy(this.point).setY(1);

    this.casterSeal.obj.position.set(this.from.x, 0.04, this.from.z);
    this.targetSeal.obj.position.set(this.point.x, 0.05, this.point.z);

    this.strikes.forEach((s, i) => {
      const L = this.layers[i];
      // The descent as a path (the rock falls along it with e = v^2, which the ribbons' 'in' ease matches).
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 10; k++) pts.push(this.rockAtE(i, k / 10, new THREE.Vector3()));
      L.path.set(pts);
      const c = s.pos;
      L.dome.obj.position.set(c.x, 0, c.z);
      L.spikes.obj.position.set(c.x, 1, c.z);
      L.shock.obj.position.set(c.x, 0.06 + i * 0.004, c.z);
      L.molten.obj.position.set(c.x, 0.04 + i * 0.004, c.z);
      L.column.obj.position.set(c.x, 0, c.z);
      L.fallEmbers.emit(new THREE.Vector3(), L.path);
      L.sparks.emit(new THREE.Vector3(c.x, 0.4, c.z));
      L.embers.emit(new THREE.Vector3(c.x, 0.5, c.z));
      L.smoke.emit(new THREE.Vector3(c.x, 0.5, c.z));
    });
  }

  play() {
    this.reset();
    this.playing = true;
  }

  private reset() {
    this.time = 0;
    this.shake = 0;
    for (const s of this.strikes) s.done = false;
    clearScreenFx(this.screen);
    this.layout();
  }

  update(dt: number) {
    if (!this.playing) return;
    this.time += dt;
    if (this.time >= DURATION) {
      if (this.settings.loop) { this.play(); return; }
      this.playing = false;
      clearScreenFx(this.screen);
    }
    this.strikes.forEach((s, i) => { if (!s.done && this.time >= s.hit) this.onStrike(i); });
    this.layout();
  }

  /** Rock centre for strike i at descent progress e (0..1, linear along the line; e = v^2 of the fall time). */
  private rockAtE(i: number, e: number, out: THREE.Vector3) {
    const s = this.strikes[i];
    return out.copy(s.pos).addScaledVector(this.dir, s.back * (1 - e)).setY(this.rockRadius(i) * 0.8 + s.height * (1 - e));
  }

  private rockAt(i: number, v: number, out: THREE.Vector3) {
    return this.rockAtE(i, v * v, out);
  }

  private rockRadius(i: number) {
    return i === 0 ? this.settings.rockSize : this.settings.rockSize * this.strikes[i].rock;
  }

  private layout() {
    const t = this.time;
    const P = this.point;
    const after = t - HIT;
    const cast = !!this.ctx;

    // --- The stylized layers: every one a pure function of the clock. ---
    for (const m of this.meshes) if (cast) m.update(t); else m.hide();
    for (const r of this.ribbons) if (cast) r.update(t); else r.hide();
    for (const p of this.particles) if (cast) p.update(t); else p.hide();

    // --- Screen grade: slightly dark during the build-up, focus lines while the comet falls. ---
    this.screen.darken = t < HIT ? 0.3 * smoothstep(t / 0.35) : 0.3 * Math.exp(-after * 8);
    this.screen.speedLines = t > 0.55 && t < HIT ? 0.55 * smoothstep((t - 0.55) / 0.3) : 0;
    this.screen.impact = impactFrameAt(t, HIT, [2, 0, 2, 0, 2], STROBE_FRAME);

    // --- Per strike: shadow on the ground (the telegraph), the rock, the flame shell on its leading edge. ---
    let shake = 0;
    this.strikes.forEach((s, i) => {
      const age = t - s.hit;
      const rock = this.rocks[i], shadow = this.shadows[i], mat = this.shadowMats[i], L = this.layers[i];
      const R = this.rockRadius(i);
      const v = (t - s.fallStart) / s.fallDur;
      const falling = v >= 0 && t < s.hit;

      // Shadow: main slides in from the caster's side and grows, then follows the rock's ground point;
      // after the hit it stays as the scorched crater and fades. Aftershock shadows just grow on their spot.
      let sx = s.pos.x, sz = s.pos.z, radius = 0.01, op = 0;
      if (i === 0) {
        if (t < 0.55) {
          const u = smoothstep(t / 0.55);
          const d = 16 - 4 * u;
          sx += this.dir.x * d; sz += this.dir.z * d;
          radius = 1.8 * (0.6 + 0.6 * u);
          op = 0.3 + 0.4 * u;
        } else if (t < s.hit) {
          const e = clamp01(v) * clamp01(v);
          const d = s.back * (1 - e);
          sx += this.dir.x * d; sz += this.dir.z * d;
          radius = 1.8 * (1.2 + 0.4 * clamp01(v));
          op = 0.7 + 0.15 * clamp01(v);
        } else {
          radius = 2.4;
          op = 0.6 * (1 - smoothstep((t - 1.8) / 0.8));
        }
      } else if (t >= 0.9 && t < s.hit) {
        const u = (t - 0.9) / (s.hit - 0.9);
        radius = R * (0.5 + 0.7 * u);
        op = 0.2 + 0.45 * u;
      } else if (t >= s.hit) {
        radius = R * 1.3;
        op = 0.55 * (1 - smoothstep((t - s.hit) / 0.9));
      }
      shadow.position.set(sx, 0.03 + i * 0.002, sz);
      shadow.scale.set(Math.max(radius, 1e-3), Math.max(radius, 1e-3), 1);
      shadow.rotation.z = i * 1.3 + (t < s.hit ? t * 0.8 : 0.8 * s.hit);
      mat.opacity = op;
      shadow.visible = op > 0.01;

      if (falling) {
        this.rockAt(i, v, this.tmpP);
        this.rockAt(i, v + 0.03, this.tmpT);
        const travel = this.tmpT.sub(this.tmpP);
        if (travel.lengthSq() < 1e-9) travel.set(0, -1, 0);
        travel.normalize();
        rock.visible = true;
        rock.position.copy(this.tmpP);
        rock.scale.setScalar(Math.max(R, 1e-4));
        rock.rotation.set(t * 3 + i, t * 2.2, t * 1.4 + i * 2);
        // The flame shell rides just ahead of the rock's centre: fire only on the leading edge.
        L.front.obj.position.copy(this.tmpW.copy(this.tmpP).addScaledVector(travel, R * 0.4));
        shake = Math.max(shake, 0.03);
      } else {
        rock.visible = false;
      }

      // Impact shake.
      if (age >= 0) shake = Math.max(shake, (i === 0 ? 0.9 : i === 1 ? 0.35 : 0.5) * Math.exp(-age * (i === 0 ? 6 : 9)));
    });
    this.shake = shake;

    // --- Crater plates: big dark triangles tilt up around the crater, then sink. ---
    const a = after;
    const sink = smoothstep((t - 2.1) / 0.9);
    const rise = easeOut(a / 0.12);
    this.plateMat.emissiveIntensity = a >= 0 ? 0.6 * Math.exp(-a * 2.2) : 0;
    for (let i = 0; i < PLATES; i++) {
      const pl = this.plateSeed[i];
      let theta = 1.5, y = -5;
      if (a >= 0) {
        theta = 1.5 + (pl.tilt - 1.5) * rise;
        theta += (1.5 - theta) * sink;
        y = -0.1 - sink * 1.8;
      }
      this.tmpQ.setFromAxisAngle(this.UP, pl.a).multiply(this.tmpQ2.setFromAxisAngle(this.AX, theta));
      this.tmpP.set(P.x + Math.sin(pl.a) * pl.r, y, P.z + Math.cos(pl.a) * pl.r);
      this.tmpM.compose(this.tmpP, this.tmpQ, this.tmpS.setScalar(Math.max(1e-4, pl.s)));
      this.plates.setMatrixAt(i, this.tmpM);
    }
    this.plates.instanceMatrix.needsUpdate = true;

    // --- Aftershock spike crowns: black cones burst out around each small rock, later sink. ---
    for (let k = 0; k < 2; k++) {
      const s = this.strikes[k + 1];
      const ca = t - s.hit;
      const grow = easeOut(ca / 0.08);
      const crownSink = smoothstep((ca - 0.9) / 0.5);
      for (let j = 0; j < CROWN; j++) {
        const cs = this.crownSeed[k * CROWN + j];
        const rad = this.rockRadius(k + 1) * 0.55 + 0.25;
        const lift = ca >= 0 ? grow * (1 - crownSink) : 0;
        this.tmpQ.setFromAxisAngle(this.UP, cs.a).multiply(this.tmpQ2.setFromAxisAngle(this.AX, 0.5));
        this.tmpP.set(s.pos.x + Math.sin(cs.a) * rad, -0.05, s.pos.z + Math.cos(cs.a) * rad);
        const h = Math.max(1e-4, cs.h * (k === 1 ? 1.3 : 1) * lift);
        this.tmpM.compose(this.tmpP, this.tmpQ, this.tmpS.set(Math.max(1e-4, cs.w * (k === 1 ? 1.2 : 1)), h, Math.max(1e-4, cs.w)));
        this.crown.setMatrixAt(k * CROWN + j, this.tmpM);
      }
    }
    this.crown.instanceMatrix.needsUpdate = true;
  }

  private onStrike(i: number) {
    const s = this.strikes[i];
    s.done = true;
    const main = i === 0;
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.targets.forEach((e, k) => {
      const tp = ctx.targetPos[k];
      if (!tp) return;
      const dx = tp.x - s.pos.x, dz = tp.z - s.pos.z;
      if (!main && Math.hypot(dx, dz) > s.radius) return;
      // A target standing exactly on the spot gets a nudged source so the knockback direction is defined.
      const src = s.pos.clone();
      if (dx * dx + dz * dz < 1e-4) src.add(new THREE.Vector3(0.01, 0, 0.01));
      ctx.hit(e, { damage: s.damage, knock: main ? 9 : 5, from: src, color: main ? '#ffb040' : undefined });
    });
  }
}

export const emberCometStylizedModule: EffectModule = {
  label: 'ember comet (stylized)',
  category: 'targeted',
  targeting: { mode: 'ground', radius: 4 },
  create: () => new EmberCometStylized(),
  telegraphs(effect) {
    const e = effect as EmberCometStylized;
    if (!e.ctx) return [];
    const [m, a, b] = e.spots;
    return [
      { shape: { kind: 'circle' as const, x: m.x, z: m.z, radius: 4 }, start: 0.05, impact: 0.9 },
      { shape: { kind: 'circle' as const, x: a.x, z: a.z, radius: 2 }, start: 0.9, impact: 1.25 },
      { shape: { kind: 'circle' as const, x: b.x, z: b.z, radius: 2 }, start: 0.9, impact: 1.5 },
    ];
  },
  bloom: { enabled: true, strength: 0.6, radius: 0.5, threshold: 0.82 },
  frameCamera(camera, controls, effect) {
    const e = effect as EmberCometStylized;
    if (e.ctx) frameCast(camera, controls, e.ctx, 12);
  },
  buildGui(f, effect) {
    const s = (effect as EmberCometStylized).settings;
    f.add(s, 'loop');
    f.add(s, 'rockSize', 1, 4, 0.1).name('rock size');
    f.add(s, 'damage', 1, 150, 1);
  },
};
