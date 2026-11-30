import * as THREE from 'three';
import type { Emitter } from '../../emitter';
import { smoothstep } from '../../effects/common';
import { clearScreenFx, createScreenFx, impactFrameAt } from '../../effects/parts';
import { frameCast, type CastContext } from '../../effects/targeting';
import type { Effect, EffectModule } from '../../effects/types';
import { CURVES, GpuParticles, PathData, Ribbon, SurfaceMesh, cv, gr } from '../../effects/stylized';
import { defaultTempestLattice, type TempestLatticeSettings } from './tempestLattice';

/**
 * Tempest Lattice, stylized (2026-11-30): the reference spell rebuilt with the stylized layers (src/effects/stylized),
 * as a side-by-side sample. Same timeline, hits, telegraphs, camera and screen grade as `tempestLattice.ts`; only the
 * look changes:
 * - the glow sphere and the two LightningArcs per link become ribbons with a jittering lightning shader: a fat
 *   violet sheath of three strands (the branches) and a thin white core, one pair per link, the head racing out
 *   along the link in one hop, the whole cage re-pulled inward by the implode;
 * - every target gets its own pool of layers: an arrival ring and spike star, a turning sigil that marks it while
 *   the cage holds, a dark scorch, a sky strike (a jagged ribbon from above) and a spike star with streak sparks on
 *   the detonation;
 * - the cage floor is a sigil that closes in on the centroid, two shock rings go out, glints and rising motes
 *   hang in the aftermath. The scorch marks are the one dark layer; the shock/aftermath stay lighter than the bolts.
 * Palette: ART_BIBLE §2 Thunder row (core #ffffff, hot #e6dcff, body #9b6bff, accent #5fe3ff, dark #120a24), plus the
 * original's storm blue.
 */
const MAX = 6;
const LINKS = MAX + 1; // caster -> t0, t0 -> t1 ... t(n-1) -> t0
const CHAIN_START = 0.35;
const IMPLODE = 0.35;
const FRAMES = 0.15; // three impact frames before the star bursts
const R_MAX = 14;
const AFTER = 2.0;

const TH = { core: '#ffffff', hot: '#e6dcff', body: '#9b6bff', accent: '#5fe3ff', dark: '#120a24', blue: '#4a8cff' };

/** Every layer's strength in one place: intensity, core (white heart) and size (world units, width or radius). */
const TONE = {
  seal: { intensity: 0.7, core: 0, size: 2.8 },
  orb: { intensity: 1.0, core: 0.2, size: 1.0 },
  motes: { intensity: 0.9, core: 0, size: 0.15 },
  boltSheath: { intensity: 0.7, core: 0.05, size: 0.3 },
  boltCore: { intensity: 0.85, core: 0.15, size: 0.08 },
  lock: { intensity: 0.8, core: 0.1, size: 9 },
  cage: { intensity: 0.6, core: 0, size: 1 },
  spit: { intensity: 0.9, core: 0.2, size: 0.1 },
  arrRing: { intensity: 0.8, core: 0.1, size: 3.0 },
  arrStar: { intensity: 0.45, core: 0.1, size: 1.8 },
  mark: { intensity: 0.65, core: 0, size: 1.5 },
  scorch: { intensity: 1.0, core: 0, size: 1.0 },
  strike: { intensity: 0.8, core: 0.1, size: 0.45 },
  star: { intensity: 0.4, core: 0, size: 3.0 },
  sparks: { intensity: 0.7, core: 0.15, size: 0.07 },
  shockA: { intensity: 0.85, core: 0.15, size: R_MAX * 0.65 },
  shockB: { intensity: 0.75, core: 0.15, size: R_MAX * 0.5 },
  glints: { intensity: 0.85, core: 0, size: 0.16 },
  embers: { intensity: 0.7, core: 0, size: 0.14 },
};

type Layer = { update(t: number): unknown; hide(): void };

const storm = gr(0, TH.dark, 0.3, TH.blue, 0.65, TH.body, 0.85, TH.hot, 1, TH.core);

export class TempestLatticeStylized implements Effect {
  readonly group = new THREE.Group();
  readonly settings: TempestLatticeSettings;
  readonly emitters: Emitter[] = [];
  readonly screen = createScreenFx();
  shake = 0;
  playing = false;
  ctx: CastContext | null = null;

  private time = 0;
  private count = 3;
  private arrived: boolean[] = [];
  private hitDone = false;
  private lastQ = 0;
  private hand = new THREE.Vector3();
  private centroid = new THREE.Vector3();
  private spread = 3;
  private nodes: THREE.Vector3[] = Array.from({ length: MAX }, () => new THREE.Vector3());
  private vis: THREE.Vector3[] = Array.from({ length: MAX }, () => new THREE.Vector3());

  // --- Stylized layers (times in seconds after play; set in retime() from the settings). ---
  private casterSeal!: SurfaceMesh;
  private handOrb!: SurfaceMesh;
  private motes!: GpuParticles;
  private lockRing!: SurfaceMesh;
  private cageFloor!: SurfaceMesh;
  private spits!: GpuParticles;
  private shockA!: SurfaceMesh;
  private shockB!: SurfaceMesh;
  private glints!: GpuParticles;
  private embers!: GpuParticles;
  // Per link (pool of LINKS): its own path and a sheath + core ribbon on it.
  private linkPaths: PathData[] = [];
  private sheaths: Ribbon[] = [];
  private cores: Ribbon[] = [];
  // Per target (pool of MAX).
  private strikePaths: PathData[] = [];
  private strikes: Ribbon[] = [];
  private arrRings: SurfaceMesh[] = [];
  private arrStars: SurfaceMesh[] = [];
  private marks: SurfaceMesh[] = [];
  private scorches: SurfaceMesh[] = [];
  private stars: SurfaceMesh[] = [];
  private sparks: GpuParticles[] = [];
  private fixed: Layer[] = [];
  private perLink: Layer[][] = [];
  private perNode: Layer[][] = [];

  constructor(settings: TempestLatticeSettings = defaultTempestLattice()) {
    this.settings = settings;
    this.screen.tint.set(0x1e2a5a);
    this.screen.impactColor.set(0x3aa8ff);
    this.screen.speedLineColor.set(0xbff4ff);
    this.buildLayers();
    this.reset();
  }

  /** Detonation start (first impact frame). */
  get detTime() { return this.closeTime() + this.settings.hold; }

  get duration() { return this.detTime + AFTER; }

  /** When the bolt reaches target i. */
  arriveTime(i: number) { return CHAIN_START + this.settings.hop * (i + 1); }

  /** When the cage is closed (last link finished). */
  closeTime() {
    return this.count >= 3 ? CHAIN_START + this.settings.hop * (this.count + 1) : this.arriveTime(this.count - 1) + 0.1;
  }

  /** Centroid and spread radius of the cast, for the telegraph. */
  get cageCenter() { return this.centroid; }

  get cageRadius() { return this.spread + 1.5; }

  private buildLayers() {
    const T = TONE;

    // Anticipation: a sigil under the caster, an orb that gathers in the hand, motes pulled into it.
    this.casterSeal = new SurfaceMesh({
      prim: 'disc', start: 0, dur: 1, size: [T.seal.size, 1, T.seal.size], sizeCurve: cv(0, 0.45, 0.5, 1, 1, 1.05),
      visCurve: cv(0, 1, 0.8, 1, 1, 0), spin: 60, noise: 'sigil', tile: [6, 1], scroll: [0, 0], fill: 0, soft: 0.08,
      cut: 0.1, core: T.seal.core, edgeBoost: 0, gradMap: 'life', grad: gr(TH.blue, TH.hot), fadeV0: 0, fadeV1: 0,
      intensity: T.seal.intensity,
    });
    this.handOrb = new SurfaceMesh({
      prim: 'sphere', start: 0, dur: 1, size: [T.orb.size / 2, T.orb.size / 2, T.orb.size / 2], sizeCurve: cv(0, 0.2, 0.5, 1, 1, 1),
      visCurve: cv(0, 1, 0.85, 1, 1, 0), noise: 'clouds', tile: [3, 2], scroll: [2, 0.6], fill: 0.7, cut: 0.15,
      fresnel: -0.45, fresPow: 1.5, core: T.orb.core, coreThr: 0.6, wobble: 0.08, wobTile: 3, wobSpeed: 4, gradMap: 'noise',
      grad: gr(TH.blue, TH.body, TH.hot), fadeV0: 0, fadeV1: 0, intensity: T.orb.intensity,
    });
    this.motes = new GpuParticles({
      start: 0, count: 120, emit: 'stream', dur: CHAIN_START * 0.9, life: [0.3, 0.55], shape: 'sphere', radius: 2.2,
      thickness: 0.4, speed: [0, 0], converge: 0.97, orbit: 4, sprite: 'star', size: [T.motes.size * 0.4, T.motes.size],
      soft: 0.04, halo: 0.4, spin: 2, grad: gr('#ffffff', TH.hot, TH.blue), alphaCurve: cv(0, 0, 0.25, 1, 1, 1),
      sizeCurve: cv(0, 0.4, 0.6, 1, 1, 0.3), intensity: T.motes.intensity, core: T.motes.core, seed: 3,
    });

    // The lattice: one sheath (three strands = the branches) and one thin core per link.
    for (let k = 0; k < LINKS; k++) {
      const path = new PathData();
      this.linkPaths.push(path);
      const sheath = new Ribbon(path, {
        start: 0, dur: 1, mode: 'travel', travel: 0.3, tailDelay: 1, pathEase: 'linear', len: 1, width: T.boltSheath.size,
        face: 'camera', strands: 3, strandVar: 0.5, jitAmp: 0.6, jitFreq: 11, jitRate: 18, pin: 1,
        noise: 'flames', tile: [4, 1], scroll: [5, 0], distort: 0.3, cut: 0.28, fill: 0.2, soft: 0.04, edgeBoost: 0.7,
        core: T.boltSheath.core, coreThr: 0.8, gradMap: 'noise', grad: storm, sizeCurve: cv(0, 1, 0.7, 1, 1, 0.6),
        visCurve: cv(0, 1, 0.9, 1, 1, 0), tailErode: 0, edgePow: 1.6, intensity: T.boltSheath.intensity,
      });
      const core = new Ribbon(path, {
        start: 0, dur: 1, mode: 'travel', travel: 0.3, tailDelay: 1, pathEase: 'linear', len: 1, width: T.boltCore.size,
        face: 'camera', strands: 1, jitAmp: 0.6, jitFreq: 11, jitRate: 18, pin: 1, noise: 'none', fill: 1, cut: 0,
        core: T.boltCore.core, coreThr: 0.3, edgeBoost: 0, gradMap: 'life', grad: gr('#ffffff', TH.hot),
        sizeCurve: cv(0, 1, 1, 0.8), visCurve: cv(0, 1, 0.9, 1, 1, 0), tailErode: 0, intensity: T.boltCore.intensity,
      });
      this.sheaths.push(sheath);
      this.cores.push(core);
      this.perLink.push([sheath, core]);
    }

    // Lock pulse when the cage closes, the cage floor sigil that closes in, sparks spat along the hold.
    this.lockRing = new SurfaceMesh({
      prim: 'ring', inner: 0.9, start: 0, dur: 0.4, size: [T.lock.size, 1, T.lock.size], sizeCurve: cv(0, 0.1, 0.4, 0.7, 1, 1),
      visCurve: cv(0, 1, 0.4, 0.9, 1, 0), tile: [12, 1], scroll: [0, 1.2], cut: 0.25, fill: 0.4, core: T.lock.core,
      edgeBoost: 1, gradMap: 'noise', grad: gr(TH.dark, TH.blue, TH.hot), intensity: T.lock.intensity,
    });
    this.cageFloor = new SurfaceMesh({
      prim: 'disc', start: 0, dur: 1, size: [1, 1, 1], sizeCurve: cv(0, 0.5, 0.5, 1, 1, 0.3), visCurve: cv(0, 1, 0.85, 1, 1, 0),
      spin: -40, noise: 'sigil', tile: [8, 1], scroll: [0, 0], fill: 0, soft: 0.08, cut: 0.1, core: T.cage.core, edgeBoost: 0,
      gradMap: 'life', grad: gr(TH.body, TH.hot, TH.accent), fadeV0: 0, fadeV1: 0, intensity: T.cage.intensity,
    });
    this.spits = new GpuParticles({
      start: 0, count: 150, emit: 'stream', dur: 1, life: [0.2, 0.45], shape: 'ring', radius: 3, thickness: 0.4,
      shapeScale: [1, 0.5, 1], speed: [0, 0], radial: [0.5, 2.2], gravity: 6, drag: 1.2, sprite: 'streak', stretch: 0.04,
      size: [T.spit.size * 0.5, T.spit.size], flicker: 0.4, core: T.spit.core, grad: gr('#ffffff', TH.hot, TH.blue),
      sizeCurve: CURVES.down, intensity: T.spit.intensity, seed: 21,
    });

    // Detonation, central parts: two shock rings, glints, rising embers.
    this.shockA = new SurfaceMesh({
      prim: 'ring', inner: 0.8, start: 0, dur: 0.6, size: [T.shockA.size, 1, T.shockA.size], sizeCurve: cv(0, 0.05, 0.25, 0.7, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.9, 1, 0), tile: [14, 1], scroll: [0, 1.4], cut: 0.25, fill: 0.35, core: T.shockA.core,
      edgeBoost: 1, gradMap: 'noise', grad: storm, intensity: T.shockA.intensity,
    });
    this.shockB = new SurfaceMesh({
      prim: 'ring', inner: 0.86, start: 0, dur: 0.9, size: [T.shockB.size, 1, T.shockB.size], sizeCurve: cv(0, 0.1, 0.35, 0.75, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.85, 1, 0), noise: 'cells', tile: [18, 1], scroll: [0, 0.8], contrast: 1.5, cut: 0.22, fill: 0.3,
      core: T.shockB.core, edgeBoost: 1, gradMap: 'noise', grad: gr(TH.dark, TH.body, TH.accent), intensity: T.shockB.intensity,
    });
    this.glints = new GpuParticles({
      start: 0, count: 70, emit: 'burst', burstSpread: 0.3, life: [0.6, 1.3], shape: 'sphere', radius: 3,
      shapeScale: [1, 0.5, 1], speed: [0.1, 0.6], spread: 180, radial: [0.3, 1.6], drag: 2, size: [T.glints.size * 0.5, T.glints.size],
      sprite: 'star', soft: 0.04, halo: 0.5, flicker: 0.4, spin: 2, core: T.glints.core, grad: gr('#ffffff', TH.hot, TH.accent),
      sizeCurve: CURVES.bell, intensity: T.glints.intensity, seed: 9,
    });
    this.embers = new GpuParticles({
      start: 0, count: 80, emit: 'burst', burstSpread: 0.25, life: [1, 1.8], shape: 'sphere', radius: 3, shapeScale: [1, 0.4, 1],
      speed: [0.3, 1], dir: [0, 1, 0], spread: 50, radial: [0.3, 1.2], gravity: -0.5, drag: 1.2, turbAmp: 0.3, turbFreq: 1,
      size: [T.embers.size * 0.5, T.embers.size], sprite: 'glow', soft: 0.2, core: T.embers.core, grad: gr(TH.hot, TH.body, TH.dark),
      alphaCurve: cv(0, 0, 0.12, 1, 1, 0), intensity: T.embers.intensity, seed: 13,
    });

    // Per target.
    for (let i = 0; i < MAX; i++) {
      const sp = new PathData();
      this.strikePaths.push(sp);
      const strike = new Ribbon(sp, {
        start: 0, dur: 0.3, mode: 'full', width: T.strike.size, face: 'camera', strands: 2, strandVar: 0.4, jitAmp: 0.3,
        jitFreq: 5, jitRate: 26, pin: 1, noise: 'flames', tile: [3, 1], scroll: [6, 0], cut: 0.25, fill: 0.3, soft: 0.04,
        edgeBoost: 0.7, core: T.strike.core, coreThr: 0.75, gradMap: 'noise', grad: storm, sizeCurve: cv(0, 1, 1, 0.3),
        visCurve: cv(0, 1, 0.5, 1, 1, 0), tailErode: 0, edgePow: 1.6, intensity: T.strike.intensity,
      });
      const arrRing = new SurfaceMesh({
        prim: 'ring', inner: 0.78, start: 0, dur: 0.35, size: [T.arrRing.size, 1, T.arrRing.size], sizeCurve: cv(0, 0.1, 0.3, 0.8, 1, 1),
        visCurve: cv(0, 1, 0.3, 0.9, 1, 0), tile: [10, 1], scroll: [0, 1.2], cut: 0.25, fill: 0.4, core: T.arrRing.core,
        edgeBoost: 1, gradMap: 'noise', grad: gr(TH.dark, TH.blue, TH.hot), intensity: T.arrRing.intensity,
      });
      const arrStar = new SurfaceMesh({
        prim: 'spikes', inner: 0.1, spikes: 14, seed: 20 + i, start: 0, dur: 0.2, size: [T.arrStar.size, T.arrStar.size, T.arrStar.size],
        sizeCurve: cv(0, 0.2, 0.3, 1, 1, 1.05), visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0,
        core: T.arrStar.core, coreThr: 0.2, edgeBoost: 0, gradMap: 'v', grad: gr(TH.hot, TH.accent, TH.accent), fadeV0: 0, fadeV1: 0.6,
        intensity: T.arrStar.intensity,
      });
      const mark = new SurfaceMesh({
        prim: 'disc', start: 0, dur: 1, size: [T.mark.size, 1, T.mark.size], sizeCurve: cv(0, 0.5, 0.15, 1, 1, 0.8),
        visCurve: cv(0, 1, 0.85, 1, 1, 0), spin: 90 * (i % 2 ? -1 : 1), noise: 'sigil', tile: [5, 1], scroll: [0, 0], fill: 0,
        soft: 0.08, cut: 0.1, core: T.mark.core, edgeBoost: 0, gradMap: 'life', grad: gr(TH.blue, TH.hot, TH.accent), fadeV0: 0,
        fadeV1: 0, intensity: T.mark.intensity,
      });
      // The one dark layer: scorch marks, pale in the hold, blown wider by the detonation.
      const scorch = new SurfaceMesh({
        prim: 'disc', start: 0, dur: 1, size: [T.scorch.size, 1, T.scorch.size], sizeCurve: cv(0, 0.3, 0.1, 1, 1, 1),
        visCurve: cv(0, 1, 0.6, 0.9, 1, 0), noise: 'clouds', tile: [5, 1.2], scroll: [0, 0], contrast: 1.8, cut: 0.32, fill: 0.1,
        soft: 0.08, core: T.scorch.core, edgeBoost: 0, additive: 0, alpha: 0.7, gradMap: 'noise',
        grad: gr('#05070a', '#0e1220', '#1c2438'), fadeV0: 0, fadeV1: 0.7, intensity: T.scorch.intensity,
      });
      const star = new SurfaceMesh({
        prim: 'spikes', inner: 0.1, spikes: 30, seed: 4 + i, start: 0, dur: 0.3, size: [T.star.size, T.star.size, T.star.size],
        sizeCurve: cv(0, 0.1, 0.25, 0.9, 1, 1.1), visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0,
        core: T.star.core, coreThr: 0.2, edgeBoost: 0, gradMap: 'v', grad: gr(TH.hot, TH.accent, TH.accent), fadeV0: 0, fadeV1: 0.6,
        intensity: T.star.intensity,
      });
      const spark = new GpuParticles({
        start: 0, count: 90, emit: 'burst', burstSpread: 0.02, life: [0.35, 0.8], speed: [1, 4], dir: [0, 1, 0], spread: 70,
        radial: [3, 8], gravity: 9, drag: 1.6, size: [T.sparks.size * 0.5, T.sparks.size * 1.3], stretch: 0.045, sprite: 'streak',
        core: T.sparks.core, grad: gr('#ffffff', TH.accent, TH.blue), sizeCurve: CURVES.down, intensity: T.sparks.intensity,
        seed: 30 + i,
      });
      this.strikes.push(strike); this.arrRings.push(arrRing); this.arrStars.push(arrStar); this.marks.push(mark);
      this.scorches.push(scorch); this.stars.push(star); this.sparks.push(spark);
      this.perNode.push([strike, arrRing, arrStar, mark, scorch, star, spark]);
    }

    this.fixed = [
      this.casterSeal, this.handOrb, this.motes, this.lockRing, this.cageFloor, this.spits, this.shockA, this.shockB,
      this.glints, this.embers,
    ];
    // Dark layer first so the light ones add over it.
    for (const s of this.scorches) this.group.add(s.obj);
    for (const l of this.fixed) this.group.add((l as SurfaceMesh | GpuParticles).obj);
    for (const k of this.perLink) for (const r of k) this.group.add((r as Ribbon).obj);
    for (const n of this.perNode) for (const l of n) if (!this.scorches.includes(l as SurfaceMesh)) this.group.add((l as SurfaceMesh).obj);
  }

  /** Sets every layer's times from the hop / hold settings and the target count (called by cast). */
  private retime() {
    const C = this.closeTime(), D = this.detTime, H = D + FRAMES, hop = Math.max(0.02, this.settings.hop);
    const n = this.count;

    this.casterSeal.o.dur = C + 0.3;
    this.handOrb.o.dur = C + 0.1;
    this.handOrb.o.sizeCurve = cv(0, 0.2, Math.min(0.9, CHAIN_START / this.handOrb.o.dur), 1, 1, 0.95);
    this.handOrb.sync();
    this.lockRing.o.start = C;
    this.spits.o.start = C;
    this.spits.o.dur = Math.max(0.1, D - C);
    this.cageFloor.o.start = C;
    this.cageFloor.o.dur = H - C + 0.2;
    const f = THREE.MathUtils.clamp((D - IMPLODE - C) / this.cageFloor.o.dur, 0.12, 0.9);
    this.cageFloor.o.sizeCurve = cv(0, 0.5, 0.1, 1, f, 1, (H - C) / this.cageFloor.o.dur, 0.3, 1, 0.25);
    this.cageFloor.sync();
    this.shockA.o.start = H;
    this.shockB.o.start = H + 0.12;
    this.glints.o.start = H + 0.05;
    this.embers.o.start = H + 0.04;

    for (let k = 0; k < LINKS; k++) {
      const start = CHAIN_START + hop * k, dur = Math.max(0.1, H - start + 0.05);
      for (const r of [this.sheaths[k], this.cores[k]]) { r.o.start = start; r.o.dur = dur; r.o.travel = hop / dur; }
    }
    for (let i = 0; i < MAX; i++) {
      const arr = this.arriveTime(i);
      this.arrRings[i].o.start = arr;
      this.arrStars[i].o.start = arr;
      this.marks[i].o.start = arr;
      this.marks[i].o.dur = Math.max(0.2, H - arr + 0.1);
      const sc = this.scorches[i];
      sc.o.start = arr + 0.1;
      sc.o.dur = Math.max(0.5, this.duration - sc.o.start - 0.05);
      const fr = THREE.MathUtils.clamp((H - sc.o.start) / sc.o.dur, 0.1, 0.9);
      sc.o.sizeCurve = cv(0, 0.2, 0.04, 0.55, fr, 0.6, fr + 0.04, 1, 1, 1.05);
      sc.sync();
      this.strikes[i].o.start = H;
      this.stars[i].o.start = H + i * 0.02;
      this.sparks[i].o.start = H + i * 0.02;
    }
    void n;
  }

  cast(ctx: CastContext) {
    this.ctx = ctx;
    const pts = (ctx.targetPos.length ? ctx.targetPos : [ctx.point]).slice(0, MAX);
    this.count = pts.length;
    this.hand.copy(ctx.from).setY(2.4);
    this.centroid.set(0, 0, 0);
    pts.forEach((p, i) => { this.nodes[i].copy(p).setY(1.3); this.centroid.add(p); });
    this.centroid.divideScalar(pts.length).setY(0);
    this.spread = 0;
    for (const p of pts) this.spread = Math.max(this.spread, Math.hypot(p.x - this.centroid.x, p.z - this.centroid.z));
    this.screen.silhouettes = [ctx.caster.group, ...ctx.targets.map((e) => e.group)];
    this.screen.focus.copy(this.centroid).setY(1.2);
    this.retime();

    const c = this.centroid, h = this.hand, R = this.spread + 1;
    this.casterSeal.obj.position.set(ctx.from.x, 0.04, ctx.from.z);
    this.handOrb.obj.position.copy(h);
    this.lockRing.obj.position.set(ctx.from.x, 0.05, ctx.from.z);
    this.cageFloor.obj.position.set(c.x, 0.06, c.z);
    this.cageFloor.o.size = [this.cageRadius, 1, this.cageRadius];
    this.shockA.obj.position.set(c.x, 0.07, c.z);
    this.shockB.obj.position.set(c.x, 0.08, c.z);
    this.motes.emit(h);
    this.spits.o.radius = R;
    this.spits.emit(new THREE.Vector3(c.x, 1.3, c.z));
    this.glints.o.radius = R;
    this.glints.emit(new THREE.Vector3(c.x, 1.3, c.z));
    this.embers.o.radius = R;
    this.embers.emit(new THREE.Vector3(c.x, 0.6, c.z));

    for (let i = 0; i < this.count; i++) {
      const p = this.nodes[i];
      this.arrRings[i].obj.position.set(p.x, 0.06, p.z);
      this.arrStars[i].obj.position.copy(p);
      this.marks[i].obj.position.set(p.x, 0.05, p.z);
      this.scorches[i].obj.position.set(p.x, 0.03, p.z);
      this.stars[i].obj.position.copy(p);
      this.strikePaths[i].set([new THREE.Vector3(p.x, 16, p.z), new THREE.Vector3(p.x, p.y, p.z)]);
      this.sparks[i].emit(new THREE.Vector3(p.x, 0.4, p.z));
    }
    this.rebuildLinks(0);
    this.lastQ = 0;
  }

  /** Link paths for an implode amount 0..1: the nodes are pulled 25% toward the centroid. */
  private rebuildLinks(imp: number) {
    const n = this.count;
    for (let i = 0; i < MAX; i++) {
      this.vis[i].copy(this.nodes[i]);
      this.vis[i].x += (this.centroid.x - this.vis[i].x) * 0.25 * imp;
      this.vis[i].z += (this.centroid.z - this.vis[i].z) * 0.25 * imp;
    }
    const links = n + (n >= 3 ? 1 : 0);
    for (let k = 0; k < links; k++) {
      const a = k === 0 ? this.hand : this.vis[k - 1];
      const b = k < n ? this.vis[k] : this.vis[0];
      this.linkPaths[k].set([a, b]);
    }
  }

  play() {
    this.reset();
    this.playing = true;
  }

  private reset() {
    this.time = 0;
    this.arrived = Array.from({ length: MAX }, () => false);
    this.hitDone = false;
    this.shake = 0;
    clearScreenFx(this.screen);
    this.layout();
  }

  update(dt: number) {
    if (!this.playing) return;
    this.time += dt;
    if (this.time >= this.duration) {
      if (this.settings.loop) { this.play(); return; }
      this.playing = false;
      clearScreenFx(this.screen);
    }
    const t = this.time, ctx = this.ctx;
    // Hop arrivals: hit confirm (the flash is the layers').
    for (let i = 0; i < this.count; i++) {
      if (this.arrived[i] || t < this.arriveTime(i)) continue;
      this.arrived[i] = true;
      const e = ctx?.targets[i];
      if (ctx && e) ctx.hit(e, { damage: 12, knock: 0.5, from: ctx.from });
    }
    if (!this.hitDone && t >= this.detTime + FRAMES) this.onHit();
    this.layout();
  }

  private layout() {
    const t = this.time, D = this.detTime, H = D + FRAMES, n = this.count, after = t - H;
    const cast = this.ctx !== null;
    const run = (l: Layer, on: boolean) => { if (cast && on) l.update(t); else l.hide(); };

    // 1. World grade: dark blue first, held through the lattice, released after the burst.
    const dim = 0.85 * smoothstep(t / 0.35);
    this.screen.darken = t < D + 0.3 ? dim : dim * (1 - smoothstep((t - D - 0.3) / 0.8));

    // 2. Implode: the links are re-laid toward the centroid, focus lines, impact frames.
    const imp = smoothstep((t - (D - IMPLODE)) / IMPLODE);
    const q = Math.round(THREE.MathUtils.clamp(imp, 0, 1) * 30) / 30;
    if (cast && q !== this.lastQ) { this.rebuildLinks(q); this.lastQ = q; }
    this.screen.speedLines = t < D ? 0.9 * imp : Math.max(0, 0.9 - (t - D) * 4);
    this.screen.impact = impactFrameAt(t, D, [1, 2, 1]);

    // 3. Layers.
    for (const l of this.fixed) run(l, true);
    const links = n + (n >= 3 ? 1 : 0);
    for (let k = 0; k < LINKS; k++) for (const r of this.perLink[k]) run(r, k < links && t < H);
    for (let i = 0; i < MAX; i++) for (const l of this.perNode[i]) run(l, i < n);

    // 4. Shake: light during the chain, heavy on the first normal frame after the impact frames.
    this.shake = after > 0 ? 0.9 * Math.exp(-after * 7)
      : t > CHAIN_START && t < D ? 0.03 + 0.05 * imp : 0;
  }

  private onHit() {
    this.hitDone = true;
    const ctx = this.ctx;
    if (!ctx) return;
    const c = this.centroid;
    ctx.targets.forEach((e, i) => {
      const p = ctx.targetPos[i];
      if (!p) return;
      // Knock away from the cage centre; a lone / central target is knocked away from the caster instead.
      const from = new THREE.Vector3(c.x, 0, c.z);
      if (Math.hypot(p.x - c.x, p.z - c.z) < 0.5) {
        const away = new THREE.Vector3(p.x - ctx.from.x, 0, p.z - ctx.from.z);
        if (away.lengthSq() < 1e-4) away.set(0, 0, -1);
        from.copy(p).addScaledVector(away.normalize(), -1);
      }
      ctx.hit(e, { damage: this.settings.damage, knock: 8, from, color: '#bff4ff' });
    });
  }
}

export const tempestLatticeStylizedModule: EffectModule = {
  label: 'tempest lattice (stylized)',
  category: 'targeted',
  targeting: { mode: 'enemies', maxTargets: MAX },
  create: () => new TempestLatticeStylized(),
  telegraphs(effect) {
    const e = effect as TempestLatticeStylized;
    const ctx = e.ctx;
    if (!ctx) return [];
    const pts = ctx.targetPos.length ? ctx.targetPos : [ctx.point];
    const out = pts.slice(0, MAX).map((p, i) => ({
      shape: { kind: 'circle' as const, x: p.x, z: p.z, radius: 1.6 }, start: 0.1, impact: e.arriveTime(i),
    }));
    const c = e.cageCenter;
    out.push({ shape: { kind: 'circle' as const, x: c.x, z: c.z, radius: e.cageRadius }, start: e.closeTime(), impact: e.detTime + FRAMES });
    return out;
  },
  bloom: { enabled: true, strength: 0.6, radius: 0.5, threshold: 0.82 },
  frameCamera(camera, controls, effect) {
    const e = effect as TempestLatticeStylized;
    if (e.ctx) frameCast(camera, controls, e.ctx, 5);
  },
  buildGui(f, effect) {
    const s = (effect as TempestLatticeStylized).settings;
    f.add(s, 'loop');
    f.add(s, 'hop', 0.05, 0.5, 0.01).name('hop time');
    f.add(s, 'hold', 0.4, 3, 0.05).name('cage hold');
    f.add(s, 'damage', 1, 150, 1);
  },
};
