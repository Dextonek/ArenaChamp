import * as THREE from 'three';
import type { Emitter } from '../../emitter';
import { smoothstep } from '../../effects/common';
import { frameCast, type CastContext } from '../../effects/targeting';
import type { Effect, EffectModule } from '../../effects/types';
import { CURVES, GpuParticles, PathData, Ribbon, SurfaceMesh, cv, gr, type Gradient } from '../../effects/stylized';
import { defaultAbyssalGaze, type AbyssalGazeSettings } from './abyssalGaze';

/**
 * Abyssal Gaze, stylized (2026-11-30): the void eye rebuilt with the stylized layers (src/effects/stylized) as a
 * second version beside `abyssalGaze.ts`. Same timeline, ticks, overload, lift, telegraphs and camera; only the look:
 * - the eye is a shell of drifting void (rim light on a dark-edged sphere) with a sigil iris and a thin pale slit,
 *   two sigil seals standing behind it; the target wears the same eye, turned back toward the caster;
 * - the beam is a held ribbon: a deep violet sleeve, a violet streaked sheath,
 *   a pale core, two helix strands and a forked, re-rolling arc bundle, with motes streaming along it;
 * - the overload is a small dome, a rim-lit shell, two shockwaves, a star of spikes, a ground sigil, a faint
 *   column and sparks; the void sphere that collapses is dark with a violet rim framing it, then pops (sparks).
 * Palette: ART_BIBLE §2 Void row (core #f4e8ff, body #a05aff, deep #6a2ac0, accent #8fe8ff, dark #1a0830).
 * Every layer is driven by update(time), so scrubbing and a second cast both work.
 */
const AFTERMATH = 1.6;
const TICK = 0.3;
const SNAP = 0.06;
const SWELL = 0.15;
const RETRACT = 0.2;
const SHAKE_CAP = 0.7;

const VOID = { core: '#f4e8ff', lilac: '#dcc2ff', body: '#a05aff', deep: '#6a2ac0', accent: '#8fe8ff', dark: '#1a0830' };

/** Every layer's strength in one place (intensity, white core, size multiplier). Tone here. */
const TONE = {
  ink: { intensity: 0.45, alpha: 0.6, size: 5.6 },
  sheath: { intensity: 0.6, core: 0, size: 3.4 },
  beamCore: { intensity: 0.65, core: 0.08, size: 1.0 },
  helixA: { intensity: 0.42, core: 0, size: 0.08 },
  helixB: { intensity: 0.38, core: 0, size: 0.07 },
  arcs: { intensity: 0.6, core: 0.05, size: 0.06 },
  eyeShell: { intensity: 0.75, core: 0, size: 1.15 },
  iris: { intensity: 0.7, core: 0, size: 0.95 },
  slit: { intensity: 0.6, core: 0.1 },
  runeA: { intensity: 0.7, size: 1.4 },
  runeB: { intensity: 0.5, size: 1.65 },
  muzzle: { intensity: 0.45, core: 0.15 },
  tgtShell: { intensity: 0.7, core: 0, size: 0.6 },
  tgtSlit: { intensity: 0.3, core: 0 },
  ground: { intensity: 0.75, size: 1.3 },
  flash: { intensity: 0.35, core: 0.1 },
  shell: { intensity: 0.55, core: 0 },
  shock: { intensity: 0.8, core: 0.15 },
  shock2: { intensity: 0.6, core: 0.1 },
  spikes: { intensity: 0.5, core: 0.15 },
  implode: { alpha: 0.85, size: 2.4 },
  implodeRim: { intensity: 0.9, core: 0 },
  rune: { intensity: 0.6, size: 2.6 },
  column: { intensity: 0.22, core: 0 },
  suck: { intensity: 1.0 },
  wisps: { intensity: 0.9 },
  chSparks: { intensity: 0.8 },
  sparks: { intensity: 0.85 },
  pop: { intensity: 0.8 },
  embers: { intensity: 0.75 },
};

/** Noise-mapped body gradient: deep violet in the holes, body colour in the middle, lilac at the densest spots. */
const vg = (c: string): Gradient => gr(0, '#2a0e55', 0.4, VOID.deep, 0.75, c, 1, VOID.lilac);
const hot = (c: string): Gradient => gr(c, VOID.lilac);

const WORLD_UP = new THREE.Vector3(0, 1, 0);

type Layer = SurfaceMesh | Ribbon | GpuParticles;

export class AbyssalGazeStylized implements Effect {
  readonly group = new THREE.Group();
  readonly settings: AbyssalGazeSettings;
  readonly emitters: Emitter[] = [];
  shake = 0;
  playing = false;

  ctx: CastContext | null = null;
  private time = 0;
  private detonated = false;
  private popped = false;
  private nextTick = 0;

  private eye = new THREE.Vector3(0, 1.6, 0);
  private fwd = new THREE.Vector3(0, 0, 1);
  private tgtFeet = new THREE.Vector3(0, 0, -6);
  private tgt = new THREE.Vector3();
  private dirV = new THREE.Vector3(0, 0, -1);
  private tmp = new THREE.Vector3();
  private tmp2 = new THREE.Vector3();
  private bx = new THREE.Vector3();
  private bz = new THREE.Vector3();
  private bm = new THREE.Matrix4();
  private qFace = new THREE.Quaternion();
  private qBack = new THREE.Quaternion();
  private path = new PathData();
  private pathPts = [new THREE.Vector3(), new THREE.Vector3(0, 0, 1)];

  // --- Stylized layers (start / duration are set from the settings in retime()). ---
  private ink!: Ribbon;
  private sheath!: Ribbon;
  private beamCore!: Ribbon;
  private helixA!: Ribbon;
  private helixB!: Ribbon;
  private arcs!: Ribbon;
  private eyeShell!: SurfaceMesh;
  private iris!: SurfaceMesh;
  private slit!: SurfaceMesh;
  private runeA!: SurfaceMesh;
  private runeB!: SurfaceMesh;
  private muzzle!: SurfaceMesh;
  private tgtShell!: SurfaceMesh;
  private tgtSlit!: SurfaceMesh;
  private ground!: SurfaceMesh;
  private flash!: SurfaceMesh;
  private shell!: SurfaceMesh;
  private shock!: SurfaceMesh;
  private shock2!: SurfaceMesh;
  private spikes!: SurfaceMesh;
  private implode!: SurfaceMesh;
  private implodeRim!: SurfaceMesh;
  private rune!: SurfaceMesh;
  private column!: SurfaceMesh;
  private suck!: GpuParticles;
  private wisps!: GpuParticles;
  private chSparks!: GpuParticles;
  private sparks!: GpuParticles;
  private pop!: GpuParticles;
  private embers!: GpuParticles;
  private meshes: SurfaceMesh[] = [];
  private ribbons: Ribbon[] = [];
  private particles: GpuParticles[] = [];
  /** Layers whose body colour follows settings.color: [layer, gradient maker]. */
  private tinted: [Layer, (c: string) => Gradient][] = [];

  constructor(settings: AbyssalGazeSettings = defaultAbyssalGaze()) {
    this.settings = settings;
    this.buildLayers();
    this.retime();
    this.applyStyle();
    this.reset();
  }

  get duration() { return this.detTime + AFTERMATH; }
  get releaseTime() { return this.settings.chargeTime; }
  get detTime() { return this.settings.chargeTime + this.settings.channelTime; }

  private tint<T extends Layer>(l: T, make: (c: string) => Gradient): T {
    this.tinted.push([l, make]);
    return l;
  }

  private buildLayers() {
    const T = TONE, c0 = this.settings.color;
    const sm = (o: ConstructorParameters<typeof SurfaceMesh>[0], make: (c: string) => Gradient = vg) => {
      const m = new SurfaceMesh({ ...o, grad: make(c0) });
      return this.tint(m, make);
    };
    const rb = (o: ConstructorParameters<typeof Ribbon>[1], make: (c: string) => Gradient = vg) => {
      const r = new Ribbon(this.path, { ...o, grad: make(c0) });
      return this.tint(r, make);
    };
    const pt = (o: ConstructorParameters<typeof GpuParticles>[0], make: (c: string) => Gradient) => {
      const p = new GpuParticles({ ...o, grad: make(c0) });
      return this.tint(p, make);
    };
    const flat = cv(0, 1, 1, 1);

    // --- The beam: a held ribbon, eye to target. ---
    this.ink = rb({
      mode: 'full', face: 'camera', width: 1, sizeCurve: cv(0, 0.6, 0.1, 1, 0.85, 1, 1, 0.5), noise: 'clouds', tile: [5, 1.5],
      scroll: [-1.2, 0.3], contrast: 1.6, cut: 0.15, fill: 0.55, soft: 0.1, core: 0, edgeBoost: 0, edgePow: 1.4,
      gradMap: 'noise', additive: 1, alpha: T.ink.alpha, intensity: T.ink.intensity, tailErode: 0,
    }, () => gr(VOID.dark, '#2a1050', VOID.deep));
    this.sheath = rb({
      mode: 'full', face: 'camera', width: 1, sizeCurve: cv(0, 0.5, 0.1, 1, 1, 1), noise: 'streaks', tile: [9, 1],
      scroll: [-5, 0], contrast: 1.5, cut: 0.2, fill: 0.3, soft: 0.06, edgeBoost: 0.7, core: T.sheath.core, edgePow: 1.3,
      gradMap: 'noise', intensity: T.sheath.intensity, tailErode: 0,
    });
    this.beamCore = rb({
      mode: 'full', face: 'camera', width: 1, sizeCurve: cv(0, 0.4, 0.06, 1, 1, 1), noise: 'none', fill: 1, cut: 0,
      core: T.beamCore.core, coreThr: 0.3, edgeBoost: 0, edgePow: 2.2, gradMap: 'life', intensity: T.beamCore.intensity,
      tailErode: 0,
    }, () => gr(VOID.body, VOID.lilac));
    this.helixA = rb({
      mode: 'full', face: 'camera', width: T.helixA.size, sizeCurve: cv(0, 0.4, 0.1, 1, 1, 1), helixR: 0.5, helixTurns: 2,
      helixSpin: 7, pin: 0.5, noise: 'none', fill: 1, cut: 0, core: T.helixA.core, edgePow: 1.6, gradMap: 'life',
      intensity: T.helixA.intensity, tailErode: 0,
    }, (c) => hot(c));
    this.helixB = rb({
      mode: 'full', face: 'camera', width: T.helixB.size, sizeCurve: cv(0, 0.4, 0.1, 1, 1, 1), helixR: 0.5, helixTurns: 2,
      helixSpin: -7, pin: 0.5, noise: 'none', fill: 1, cut: 0, core: T.helixB.core, edgePow: 1.6, gradMap: 'life',
      intensity: T.helixB.intensity, tailErode: 0,
    }, () => gr(VOID.accent, VOID.deep));
    this.arcs = rb({
      mode: 'full', face: 'camera', width: T.arcs.size, sizeCurve: cv(0, 0.5, 0.1, 1, 1, 1), strands: 3, strandVar: 0.3,
      jitAmp: 0.15, jitFreq: 5, jitRate: 20, pin: 1, noise: 'none', fill: 1, cut: 0, core: T.arcs.core, coreThr: 0.4,
      edgePow: 1.4, gradMap: 'life', intensity: T.arcs.intensity, tailErode: 0,
    }, () => gr(VOID.lilac, VOID.accent));

    // --- The eye (caster end) and its mirror on the target. ---
    const unit: [number, number, number] = [1, 1, 1];
    this.eyeShell = sm({
      prim: 'sphere', size: unit, sizeCurve: flat, noise: 'clouds', tile: [3, 2], scroll: [0.6, 0.2], contrast: 1.5,
      fill: 0.35, cut: 0.2, soft: 0.08, fresnel: 0.7, fresPow: 1.6, core: T.eyeShell.core, wobble: 0.04, wobTile: 3,
      wobSpeed: 1.5, gradMap: 'noise', fadeV0: 0, fadeV1: 0, intensity: T.eyeShell.intensity,
    });
    this.iris = sm({
      prim: 'disc', size: unit, sizeCurve: flat, spin: 40, noise: 'sigil', tile: [10, 1], scroll: [0, 0], fill: 0.1,
      cut: 0.15, soft: 0.08, core: T.iris.core, gradMap: 'life', fadeV0: 0, fadeV1: 0.35, intensity: T.iris.intensity,
    }, (c) => gr(c, VOID.lilac));
    this.slit = sm({
      prim: 'disc', size: unit, sizeCurve: flat, noise: 'none', fill: 1, cut: 0, soft: 0.1, core: T.slit.core, coreThr: 0.3,
      gradMap: 'life', fadeV0: 0, fadeV1: 0.5, intensity: T.slit.intensity,
    }, () => gr(VOID.lilac, VOID.core));
    this.runeA = sm({
      prim: 'disc', size: unit, sizeCurve: flat, spin: 80, noise: 'sigil', tile: [6, 1], scroll: [0, 0], fill: 0, cut: 0.1,
      soft: 0.08, core: 0, gradMap: 'life', fadeV0: 0, fadeV1: 0, intensity: T.runeA.intensity,
    }, (c) => gr(c, VOID.lilac));
    this.runeB = sm({
      prim: 'disc', size: unit, sizeCurve: flat, spin: -50, noise: 'sigil', tile: [12, 1], scroll: [0, 0], fill: 0, cut: 0.1,
      soft: 0.08, core: 0, gradMap: 'life', fadeV0: 0, fadeV1: 0, intensity: T.runeB.intensity,
    }, () => gr(VOID.accent, '#dff8ff'));
    this.muzzle = sm({
      prim: 'sphere', start: 0, dur: 0.18, size: [1.2, 1.2, 1.2], sizeCurve: cv(0, 0.5, 1, 1.4), visCurve: cv(0, 1, 0.3, 1, 1, 0),
      noise: 'none', fill: 1, cut: 0, fresnel: -0.5, fresPow: 1.3, core: T.muzzle.core, coreThr: 0.5, gradMap: 'life',
      fadeV0: 0, fadeV1: 0, intensity: T.muzzle.intensity,
    }, (c) => gr(VOID.lilac, c));
    this.tgtShell = sm({
      prim: 'sphere', size: unit, sizeCurve: flat, noise: 'clouds', tile: [3, 2], scroll: [-0.6, 0.2], contrast: 1.5,
      fill: 0.35, cut: 0.2, soft: 0.08, fresnel: 0.7, fresPow: 1.6, core: T.tgtShell.core, wobble: 0.04, wobTile: 3,
      wobSpeed: 1.5, gradMap: 'noise', fadeV0: 0, fadeV1: 0, intensity: T.tgtShell.intensity,
    });
    this.tgtSlit = sm({
      prim: 'disc', size: unit, sizeCurve: flat, noise: 'none', fill: 1, cut: 0, soft: 0.1, core: T.tgtSlit.core, coreThr: 0.3,
      gradMap: 'life', fadeV0: 0, fadeV1: 0.5, intensity: T.tgtSlit.intensity,
    }, () => gr(VOID.body, VOID.lilac));
    this.ground = sm({
      prim: 'ring', inner: 0.78, size: unit, sizeCurve: flat, spin: 60, noise: 'sigil', tile: [8, 1], scroll: [0, 0],
      fill: 0.05, cut: 0.1, soft: 0.08, core: 0, gradMap: 'life', fadeV0: 0.1, fadeV1: 0.2, intensity: T.ground.intensity,
    }, (c) => gr(c, VOID.lilac));

    // --- The overload. ---
    this.flash = sm({
      prim: 'dome', start: 0, dur: 0.18, size: [1.6, 1.4, 1.6], sizeCurve: cv(0, 0.3, 0.3, 1, 1, 1.2),
      visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0, fresnel: -0.5, fresPow: 1.2, core: TONE.flash.core,
      coreThr: 0.5, gradMap: 'life', fadeV0: 0, fadeV1: 0.2, intensity: TONE.flash.intensity,
    }, (c) => gr(VOID.lilac, c));
    this.shell = sm({
      prim: 'sphere', start: 0, dur: 0.5, size: [5, 5, 5], sizeCurve: cv(0, 0.15, 0.4, 0.8, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.8, 1, 0), noise: 'clouds', tile: [3, 2], scroll: [1, 0.6], fill: 0.3, cut: 0.25, fresnel: 0.8,
      fresPow: 1.5, core: TONE.shell.core, gradMap: 'noise', fadeV0: 0, fadeV1: 0, intensity: TONE.shell.intensity,
    });
    this.shock = sm({
      prim: 'ring', inner: 0.8, start: 0, dur: 0.6, size: [12, 1, 12], sizeCurve: cv(0, 0.05, 0.25, 0.7, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.9, 1, 0), tile: [14, 1], scroll: [0, 1.4], cut: 0.25, fill: 0.35, core: TONE.shock.core,
      edgeBoost: 1, gradMap: 'noise', intensity: TONE.shock.intensity,
    });
    this.shock2 = sm({
      prim: 'ring', inner: 0.86, start: 0, dur: 0.9, size: [9, 1, 9], sizeCurve: cv(0, 0.1, 0.35, 0.75, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.85, 1, 0), noise: 'cells', tile: [18, 1], scroll: [0, 0.8], contrast: 1.5, cut: 0.22,
      fill: 0.3, core: TONE.shock2.core, edgeBoost: 1, gradMap: 'noise', intensity: TONE.shock2.intensity,
    }, () => gr('#14082e', VOID.accent, '#dff8ff'));
    this.spikes = sm({
      prim: 'spikes', inner: 0.1, spikes: 30, seed: 6, start: 0, dur: 0.3, size: [3.5, 3.5, 3.5],
      sizeCurve: cv(0, 0.1, 0.25, 0.9, 1, 1.1), visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0,
      core: TONE.spikes.core, coreThr: 0.2, gradMap: 'v', fadeV0: 0, fadeV1: 0.6, intensity: TONE.spikes.intensity,
    }, (c) => gr(VOID.lilac, c, VOID.deep));
    // The one dark layer of the spell: a void sphere that collapses; the rim light frames it.
    this.implode = sm({
      prim: 'sphere', start: 0, dur: 0.3, size: [TONE.implode.size, TONE.implode.size, TONE.implode.size],
      sizeCurve: cv(0, 1, 1, 0.15), visCurve: cv(0, 1, 0.85, 1, 1, 0), noise: 'clouds', tile: [3, 2], scroll: [0.5, 0.8],
      contrast: 1.6, fill: 0.85, cut: 0.1, soft: 0.1, core: 0, additive: 0, alpha: TONE.implode.alpha, gradMap: 'noise',
      fadeV0: 0, fadeV1: 0, intensity: 1,
    }, () => gr('#05010a', '#14061f', '#2a1050'));
    this.implodeRim = sm({
      prim: 'sphere', start: 0, dur: 0.3, size: [TONE.implode.size * 1.06, TONE.implode.size * 1.06, TONE.implode.size * 1.06],
      sizeCurve: cv(0, 1, 1, 0.15), visCurve: cv(0, 1, 0.85, 1, 1, 0), noise: 'clouds', tile: [3, 2], scroll: [-0.5, 0.8],
      fill: 0.3, cut: 0.2, fresnel: 0.85, fresPow: 1.4, core: TONE.implodeRim.core, gradMap: 'noise', fadeV0: 0, fadeV1: 0,
      intensity: TONE.implodeRim.intensity,
    });
    this.rune = sm({
      prim: 'disc', start: 0, dur: 1.4, size: [TONE.rune.size, 1, TONE.rune.size], sizeCurve: cv(0, 0.8, 0.4, 1, 1, 1.1),
      visCurve: cv(0, 0, 0.2, 1, 0.6, 1, 1, 0), spin: 45, noise: 'sigil', tile: [6, 1], scroll: [0, 0], fill: 0, cut: 0.1,
      soft: 0.08, core: 0, gradMap: 'life', fadeV0: 0, fadeV1: 0, intensity: TONE.rune.intensity,
    }, () => gr(VOID.accent, '#dff8ff'));
    this.column = sm({
      prim: 'cylinder', taper: 0.55, start: 0, dur: 1.2, size: [0.9, 10, 0.9], sizeCurve: cv(0, 0.4, 0.15, 1, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.75, 1, 0), noise: 'clouds', tile: [10, 0.35], scroll: [0.2, 1.6], contrast: 1.6, cut: 0.38,
      fill: 0.05, soft: 0.05, bands: 3, twist: 0.6, gradMap: 'noise', core: TONE.column.core, edgeBoost: 0.4, fadeV0: 0.04,
      fadeV1: 0.9, intensity: TONE.column.intensity,
    });

    // --- Particles. ---
    this.suck = pt({
      start: 0, count: 150, emit: 'stream', life: [0.45, 0.8], shape: 'sphere', radius: 4, thickness: 0.4, shapeScale: [1, 0.8, 1],
      speed: [0, 0], converge: 0.97, orbit: 3, sprite: 'star', size: [0.07, 0.17], soft: 0.04, halo: 0.4, spin: 2,
      alphaCurve: cv(0, 0, 0.25, 1, 1, 1), sizeCurve: cv(0, 0.4, 0.6, 1, 1, 0.3), intensity: TONE.suck.intensity, seed: 21,
    }, (c) => gr(VOID.lilac, c, VOID.deep));
    this.wisps = pt({
      start: 0, count: 110, emit: 'stream', life: [0.4, 0.8], emitMode: 'along', motion: 'path', pathTravel: 0.6, shape: 'ring',
      radius: 0.6, thickness: 1, speed: [0, 0], orbit: 2.5, converge: 0.3, sprite: 'star', size: [0.05, 0.12], soft: 0.04,
      halo: 0.4, spin: 2, alphaCurve: cv(0, 0, 0.2, 1, 0.8, 1, 1, 0), sizeCurve: CURVES.bell, intensity: TONE.wisps.intensity,
      seed: 23,
    }, () => gr(VOID.accent, '#cfeeff', VOID.deep));
    this.chSparks = pt({
      start: 0, count: 170, emit: 'stream', life: [0.25, 0.55], shape: 'sphere', radius: 0.4, speed: [0, 0], radial: [2, 6],
      spread: 180, gravity: 6, drag: 1.4, size: [0.035, 0.08], stretch: 0.04, sprite: 'streak', core: 0.3,
      sizeCurve: CURVES.down, intensity: TONE.chSparks.intensity, seed: 25,
    }, (c) => gr(VOID.lilac, c, VOID.deep));
    this.sparks = pt({
      start: 0, count: 220, emit: 'burst', burstSpread: 0.02, life: [0.4, 0.9], speed: [1, 6], dir: [0, 1, 0], spread: 100,
      radial: [4, 10], gravity: 10, drag: 1.6, size: [0.04, 0.1], stretch: 0.045, sprite: 'streak', core: 0.4,
      sizeCurve: CURVES.down, intensity: TONE.sparks.intensity, seed: 27,
    }, (c) => gr(VOID.lilac, c, VOID.deep));
    this.pop = pt({
      start: 0, count: 90, emit: 'burst', burstSpread: 0.02, life: [0.3, 0.7], radial: [3, 8], spread: 180, gravity: 6, drag: 1.5,
      size: [0.035, 0.085], stretch: 0.04, sprite: 'streak', core: 0.3, sizeCurve: CURVES.down, intensity: TONE.pop.intensity,
      seed: 29,
    }, (c) => gr(VOID.lilac, c, VOID.deep));
    this.embers = pt({
      start: 0, count: 50, emit: 'burst', burstSpread: 0.3, life: [1, 1.5], shape: 'sphere', radius: 1.2, shapeScale: [1, 0.6, 1],
      speed: [0.1, 0.5], spread: 180, radial: [0.3, 1.4], drag: 2, gravity: -0.6, size: [0.08, 0.2], sprite: 'star', soft: 0.04,
      halo: 0.5, flicker: 0.4, spin: 2, sizeCurve: CURVES.bell, intensity: TONE.embers.intensity, seed: 31,
    }, (c) => gr(VOID.lilac, c, VOID.accent));

    this.meshes = [this.eyeShell, this.iris, this.slit, this.runeA, this.runeB, this.muzzle, this.tgtShell, this.tgtSlit,
      this.ground, this.flash, this.shell, this.shock, this.shock2, this.spikes, this.implode, this.implodeRim, this.rune,
      this.column];
    this.ribbons = [this.ink, this.sheath, this.beamCore, this.helixA, this.helixB, this.arcs];
    this.particles = [this.suck, this.wisps, this.chSparks, this.sparks, this.pop, this.embers];
    // The dark layers first so the light ones add over them.
    this.group.add(this.ink.obj, this.implode.obj);
    for (const m of this.meshes) if (m !== this.implode) this.group.add(m.obj);
    for (const r of this.ribbons) if (r !== this.ink) this.group.add(r.obj);
    for (const p of this.particles) this.group.add(p.obj);
  }

  /** Start times and durations from the settings (read at cast, so the sliders count). */
  private retime() {
    const C = this.settings.chargeTime, Ch = this.settings.channelTime, det = C + Ch;
    /** Window with a short fade-in and a fade-out of the visibility curve. */
    const win = (l: SurfaceMesh | Ribbon, start: number, dur: number, fi = 0, fo = 0.15) => {
      l.o.start = start; l.o.dur = dur;
      const a = fi / dur, b = Math.max(1 - fo / dur, a + 0.02);
      l.o.visCurve = fi > 0 ? cv(0, 0.15, a, 1, b, 1, 1, 0) : cv(0, 1, b, 1, 1, 0);
      l.sync();
    };
    const eyeDur = det + 0.9;
    for (const m of [this.eyeShell, this.iris, this.slit, this.runeA, this.runeB]) win(m, 0, eyeDur, 0.4, 0.3);
    for (const m of [this.tgtShell, this.tgtSlit]) win(m, C, Ch + 0.4, 0.15, 0.15);
    win(this.ground, C, Ch + 0.1, 0.15, 0.2);
    const beamDur = Ch + 0.05 + RETRACT + 0.03;
    for (const r of this.ribbons) win(r, C, beamDur, 0, 0.1);
    this.muzzle.o.start = C; this.muzzle.sync();
    for (const m of [this.flash, this.shell, this.shock, this.spikes, this.implode, this.implodeRim, this.rune, this.column]) {
      m.o.start = det; m.sync();
    }
    this.shock2.o.start = det + 0.12; this.shock2.sync();
    this.suck.o.start = 0; this.suck.o.dur = C * 0.85;
    this.wisps.o.start = C; this.wisps.o.dur = Math.max(0.3, Ch - 0.55);
    this.chSparks.o.start = C + 0.1; this.chSparks.o.dur = Math.max(0.3, Ch - 0.1);
    this.sparks.o.start = det;
    this.pop.o.start = det + 0.3;
    this.embers.o.start = det + 0.05;
  }

  applyStyle() {
    const c = this.settings.color;
    for (const [l, make] of this.tinted) {
      l.o.grad = make(c);
      if (l instanceof GpuParticles) l.ramp.bake(l.o); else l.sync();
    }
  }

  cast(ctx: CastContext) {
    this.ctx = ctx;
    this.retime();
    this.fwd.set(Math.sin(ctx.aim), 0, Math.cos(ctx.aim));
    this.tgtFeet.copy(ctx.targetPos[0] ?? ctx.point).setY(0);
    // The eye floats in front of the caster at chest height. If the target stands right on the caster, push it out.
    const dx = this.tgtFeet.x - ctx.from.x, dz = this.tgtFeet.z - ctx.from.z;
    const reach = Math.min(1.6, Math.max(0.5, Math.hypot(dx, dz) * 0.4));
    this.eye.copy(ctx.from).addScaledVector(this.fwd, reach).setY(1.6);
    this.tgt.copy(this.tgtFeet).setY(1.3);
    this.setPath();

    const f = this.tgtFeet, c = this.tmp.copy(f).setY(1.2);
    for (const m of [this.eyeShell, this.iris, this.muzzle]) m.obj.position.copy(this.eye);
    this.slit.obj.position.copy(this.eye);
    this.runeA.obj.position.copy(this.eye);
    this.runeB.obj.position.copy(this.eye);
    this.ground.obj.position.set(f.x, 0.05, f.z);
    this.flash.obj.position.set(f.x, 0, f.z);
    this.shell.obj.position.copy(c);
    this.shock.obj.position.set(f.x, 0.05, f.z);
    this.shock2.obj.position.set(f.x, 0.06, f.z);
    this.spikes.obj.position.copy(c);
    this.implode.obj.position.copy(c);
    this.implodeRim.obj.position.copy(c);
    this.rune.obj.position.set(f.x, 0.06, f.z);
    this.column.obj.position.set(f.x, 0, f.z);
    this.suck.emit(this.eye);
    this.wisps.emit(new THREE.Vector3(), this.path);
    this.chSparks.emit(new THREE.Vector3(f.x, 1.9, f.z));
    this.sparks.emit(new THREE.Vector3(c.x, 1.2, c.z));
    this.pop.emit(new THREE.Vector3(c.x, 1.2, c.z));
    this.embers.emit(new THREE.Vector3(c.x, 1.2, c.z));
  }

  play() {
    this.reset();
    this.playing = true;
  }

  private reset() {
    this.time = 0;
    this.detonated = false;
    this.popped = false;
    this.nextTick = 0;
    this.shake = 0;
    this.layout();
  }

  update(dt: number) {
    if (!this.playing) return;
    this.time += dt;
    if (this.time >= this.duration) {
      if (this.settings.loop) { this.play(); return; }
      this.playing = false;
    }
    // Damage ticks, one hit each, safe against long frames.
    while (this.ctx && this.nextTick < this.tickCount() && this.time >= this.releaseTime + TICK * (this.nextTick + 1)) {
      const target = this.ctx.targets[0];
      if (target) this.ctx.hit(target, { damage: this.settings.tickDamage + this.nextTick, knock: 0.6, from: this.eye, color: '#d8b8ff' });
      this.nextTick++;
    }
    if (!this.detonated && this.time >= this.detTime) this.onDetonate();
    if (this.detonated && !this.popped && this.time >= this.detTime + 0.3) this.onPop();
    this.layout();
  }

  private tickCount() {
    return Math.max(0, Math.ceil((this.settings.channelTime - 0.05) / TICK) - 1);
  }

  /** Beam reach 0..1: snaps out after the release, retracts toward the eye after the detonation. */
  private reachAt(t: number) {
    if (t < this.releaseTime) return 0;
    if (t < this.detTime + 0.05) return smoothstep((t - this.releaseTime) / SNAP);
    return 1 - smoothstep((t - this.detTime - 0.05) / RETRACT);
  }

  private setPath() {
    this.pathPts[0].copy(this.eye);
    this.pathPts[1].copy(this.tgt);
    this.path.set(this.pathPts);
  }

  /** Orientation with local Y along `dir` and local Z as close to world up as it gets (a disc then faces `dir`). */
  private face(dir: THREE.Vector3, out: THREE.Quaternion) {
    const x = this.bx.crossVectors(dir, WORLD_UP);
    if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
    x.normalize();
    const z = this.bz.crossVectors(x, dir).normalize();
    return out.setFromRotationMatrix(this.bm.makeBasis(x, dir, z));
  }

  private layout() {
    const s = this.settings, t = this.time;
    const rel = this.releaseTime, det = this.detTime, after = t - det;
    const ctx = this.ctx;
    if (!ctx) {
      for (const m of this.meshes) m.hide();
      for (const r of this.ribbons) r.hide();
      for (const p of this.particles) p.hide();
      return;
    }
    const channeling = t >= rel && t < det;
    const grow = smoothstep((t - rel) / s.channelTime);
    const reach = this.reachAt(t);

    // --- Target lift: rises during the channel, drops with a little bounce on the detonation. ---
    let lift = 0;
    if (t < det) lift = 1.2 * smoothstep((t - rel - 0.15) / (s.channelTime * 0.8));
    else lift = 1.2 * Math.pow(Math.max(0, 1 - after / 0.15), 2) + 0.3 * Math.abs(Math.sin(after * 8)) * Math.exp(-after * 3.5) * smoothstep(after / 0.15);
    const target = ctx.targets[0];
    if (target) ctx.displace(target, this.tmp.set(0, lift, 0));

    // Beam end: the target's chest, following the lift.
    this.tgt.copy(this.tgtFeet).setY(1.3 + lift);
    const to = this.tmp2.subVectors(this.tgt, this.eye);
    const fullLen = to.length();
    if (fullLen > 1e-4) this.dirV.copy(to).divideScalar(fullLen); else this.dirV.copy(this.fwd);
    const dir = this.dirV;
    this.setPath();
    this.face(dir, this.qFace);
    this.face(this.tmp.copy(dir).negate(), this.qBack);

    let swell = 1;
    if (t < det) swell = 1 + 2 * smoothstep((t - (det - SWELL)) / SWELL);
    else swell = 1 + 2 * (1 - smoothstep(after / RETRACT));
    const wob = 1 + 0.18 * Math.sin(t * Math.PI * 12);
    const ramp = 0.15 + 0.85 * grow;
    const coreHalf = (s.beamWidth / 2) * ramp * wob * swell;

    // --- Eye: opens during the anticipation, pulses while channelling, closes in the aftermath. ---
    const open = smoothstep(t / (rel * 0.8)) * (1 - smoothstep((t - (det + 0.25)) / 0.5));
    const pulse = channeling ? 1 + 0.12 * Math.sin(t * Math.PI * 12) : 1;
    const eyeR = Math.max(1e-4, (0.15 + 0.55 * open) * pulse);
    const put = (m: SurfaceMesh, q: THREE.Quaternion | null, x: number, y = x, z = x) => {
      if (m.update(t) < 0) return;
      if (q) m.baseQuat.copy(q);
      m.obj.scale.set(Math.max(1e-4, x), Math.max(1e-4, y), Math.max(1e-4, z));
    };
    const T = TONE;
    put(this.eyeShell, null, eyeR * T.eyeShell.size);
    put(this.iris, this.qFace, eyeR * T.iris.size, 1, eyeR * T.iris.size);
    this.iris.obj.position.copy(this.eye).addScaledVector(dir, 0.04);
    put(this.slit, this.qFace, eyeR * 0.22, 1, eyeR * 1.7);
    this.slit.obj.position.copy(this.eye).addScaledVector(dir, 0.08);
    const runeS = 0.9 + 0.9 * smoothstep(t / rel);
    put(this.runeA, this.qFace, runeS * T.runeA.size, 1, runeS * T.runeA.size);
    this.runeA.obj.position.copy(this.eye).addScaledVector(dir, -0.55);
    put(this.runeB, this.qFace, runeS * T.runeB.size, 1, runeS * T.runeB.size);
    this.runeB.obj.position.copy(this.eye).addScaledVector(dir, -0.62);
    if (this.muzzle.update(t) >= 0) this.muzzle.obj.scale.multiplyScalar(0.9);

    // --- Target end: mirrors the eye, plus a ground sigil. ---
    const tOpen = channeling ? smoothstep((t - rel) / 0.25) : t < rel ? 0 : Math.max(0, 1 - after / 0.25);
    const tPulse = 1 + 0.15 * Math.sin(t * Math.PI * 12 + 1);
    const tR = Math.max(1e-4, (0.4 + 0.6 * grow) * tOpen * tPulse * swell * T.tgtShell.size);
    this.tgtShell.obj.position.copy(this.tgt);
    this.tgtSlit.obj.position.copy(this.tgt).addScaledVector(dir, -0.06);
    put(this.tgtShell, null, tR);
    put(this.tgtSlit, this.qBack, tR * 0.22 / T.tgtShell.size, 1, tR * 1.7 / T.tgtShell.size);
    const gs = (T.ground.size + 0.9 * grow + 0.15 * Math.sin(t * 9)) * (1 + (t > det ? after * 2 : 0));
    put(this.ground, null, gs, 1, gs);

    // --- The beam: ribbons from eye to target, set from the time (reach, widths, helix, arcs). ---
    const beamOn = reach > 0.01;
    const to1 = Math.max(0.002, reach);
    const widthOf = (r: Ribbon, w: number) => { r.mat.uniforms.uWidth.value = w; };
    for (const r of this.ribbons) {
      r.mat.uniforms.uTo.value = to1;
      if (beamOn) r.update(t); else r.hide();
    }
    const helixR = Math.min(0.42, coreHalf * 1.25 + 0.1); // stays a tight coil when the beam swells
    const turns = Math.max(0.5, fullLen * reach * 4 / (Math.PI * 2));
    widthOf(this.ink, coreHalf * T.ink.size + 0.2);
    widthOf(this.sheath, coreHalf * T.sheath.size);
    widthOf(this.beamCore, coreHalf * T.beamCore.size);
    for (const h of [this.helixA, this.helixB]) { h.mat.uniforms.uHelixR.value = helixR; h.mat.uniforms.uHelixTurns.value = turns; }
    const arcAmp = ((0.22 + 0.35 * grow) * (0.6 + 0.4 * swell) + coreHalf) * 0.5;
    this.arcs.mat.uniforms.uJitAmp.value = arcAmp;

    // --- Particles and the rest of the overload (all by time). ---
    for (const m of [this.flash, this.shell, this.shock, this.shock2, this.spikes, this.implode, this.implodeRim, this.rune, this.column]) {
      m.update(t);
    }
    for (const p of this.particles) p.update(t);

    this.shake = after >= 0
      ? Math.min(SHAKE_CAP, 0.7 * Math.exp(-after * 6))
      : channeling ? 0.06 + 0.14 * grow + 0.1 * smoothstep((t - (det - SWELL)) / SWELL) : 0;
  }

  private onDetonate() {
    this.detonated = true;
    const ctx = this.ctx;
    const target = ctx?.targets[0];
    if (ctx && target) ctx.hit(target, { damage: this.settings.overloadDamage, knock: 9, from: this.eye, color: '#e6d2ff' });
  }

  /** The void sphere has collapsed: a second, smaller pop. */
  private onPop() {
    this.popped = true;
    this.shake = Math.max(this.shake, 0.35);
  }
}

export const abyssalGazeStylizedModule: EffectModule = {
  label: 'abyssal gaze (stylized)',
  category: 'targeted',
  targeting: { mode: 'enemy' },
  create: () => new AbyssalGazeStylized(),
  telegraphs(effect) {
    const e = effect as AbyssalGazeStylized;
    const ctx = e.ctx;
    if (!ctx) return [];
    const c = ctx.targetPos[0] ?? ctx.point;
    return [
      { shape: { kind: 'line', x1: ctx.from.x, z1: ctx.from.z, x2: c.x, z2: c.z, width: 1.6 }, start: 0.1, impact: e.releaseTime, until: e.detTime },
      { shape: { kind: 'circle', x: c.x, z: c.z, radius: 3 }, start: Math.max(0.2, e.detTime - 1), impact: e.detTime },
    ];
  },
  bloom: { enabled: true, strength: 0.6, radius: 0.5, threshold: 0.82 },
  frameCamera(camera, controls, effect) {
    const e = effect as AbyssalGazeStylized;
    if (e.ctx) frameCast(camera, controls, e.ctx, 4);
  },
  buildGui(f, effect) {
    const g = effect as AbyssalGazeStylized;
    const s = g.settings;
    f.add(s, 'loop');
    f.add(s, 'chargeTime', 0.3, 2.5, 0.05).name('charge time');
    f.add(s, 'channelTime', 0.9, 5, 0.1).name('channel time');
    f.add(s, 'beamWidth', 0.2, 1.4, 0.05).name('beam width');
    f.add(s, 'tickDamage', 1, 20, 1).name('tick damage');
    f.add(s, 'overloadDamage', 1, 150, 1).name('overload damage');
    f.addColor(s, 'color').onChange(() => g.applyStyle());
  },
};
