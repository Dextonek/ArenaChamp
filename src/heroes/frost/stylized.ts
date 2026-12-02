import * as THREE from 'three';
import { CURVES, GpuParticles, PathData, Ribbon, SurfaceMesh, cv, gr } from '../../effects/stylized';
import { tunedBuilt } from '../../effects/stylized/look';

/**
 * Isolde's stylized look (2026-12-01): the pieces her four spells draw with when `settings.look` is 'stylized' (the default;
 * `?fx=old` brings back the older drawing). Built from the stylized layers (src/effects/stylized) and toned like the tool
 * page's frost samples (Starbreaker Lance, Glacial Ricochet, docs/spells/stylized/): white only in a thin core, one dark layer
 * (the frost scorch), her pink accent only in small glints. Her own ice (IceCrystals, FrostFerns, RimeSleeves in `parts.ts`)
 * stays; these replace the generic pop stars, streaks and flashes around it.
 *
 * Every piece is placed at run time (`fire(at, t)`: `t` is the effect's clock, the moment it starts) and drawn by `update(t)`
 * from the clock alone. A ring on the floor reads as a hit area in the game, so a burst is sized by the radius the spell
 * hits (`radius`), never wider.
 */
export const FS = { core: '#f6fcff', hot: '#c9efff', body: '#4fb4e8', accent: '#ff9ec4', dark: '#081626', deep: '#1d5a8c' };

const frostGrad = () => gr(0, FS.dark, 0.3, FS.body, 0.72, FS.hot, 1, FS.core);

/** One stylized layer of any kind. */
type Layer = SurfaceMesh | Ribbon | GpuParticles;

/** A set of layers that hides and shows together. */
abstract class Piece {
  protected layers: Layer[] = [];
  protected on = false;
  /** Every object, the dark ones first (add them to the effect's group in this order). */
  get objects(): THREE.Object3D[] { return this.layers.map((l) => l.obj); }
  update(t: number) { for (const l of this.layers) if (this.on) l.update(t); else l.hide(); }
  hide() { this.on = false; for (const l of this.layers) l.hide(); }
}

/**
 * Gathering frost at the hand: a small cloudy orb that swells and motes that spiral in. `fire(hand, t, dur)`; follow a moving
 * hand with `move(hand)`.
 */
export class FrostGather extends Piece {
  readonly orb: SurfaceMesh;
  readonly motes: GpuParticles;
  constructor(o: { size?: number; motes?: number; radius?: number; intensity?: number } = {}) {
    super();
    const s = o.size ?? 0.42, k = o.intensity ?? 1;
    this.orb = new SurfaceMesh({
      prim: 'sphere', size: [s, s, s], sizeCurve: cv(0, 0.2, 0.85, 1, 1, 1.25), visCurve: cv(0, 1, 0.8, 1, 1, 0),
      noise: 'clouds', tile: [3, 2], scroll: [1.5, 0.4], fill: 0.55, cut: 0.2, fresnel: -0.45, fresPow: 1.5, core: 0.04,
      coreThr: 0.7, wobble: 0.08, wobTile: 3, wobSpeed: 3, gradMap: 'noise', grad: gr(FS.deep, FS.body, FS.hot), fadeV0: 0,
      fadeV1: 0, intensity: 0.8 * k,
    });
    this.motes = new GpuParticles({
      count: o.motes ?? 60, emit: 'stream', life: [0.3, 0.55], shape: 'sphere', radius: o.radius ?? 1.4, thickness: 0.35,
      speed: [0, 0], converge: 0.97, orbit: 4, dir: [0, 1, 0], sprite: 'diamond', size: [0.05, 0.12], soft: 0.04, halo: 0.4,
      spin: 2, core: 0, grad: gr(FS.hot, FS.body, FS.deep), alphaCurve: cv(0, 0, 0.25, 1, 1, 1), sizeCurve: cv(0, 0.4, 0.6, 1, 1, 0.3),
      intensity: 0.9 * k, seed: 3,
    });
    this.layers = [this.orb, this.motes];
  }
  fire(hand: THREE.Vector3, t: number, dur: number) {
    this.on = true;
    this.orb.o.start = t; this.orb.o.dur = dur + 0.06;
    this.motes.o.start = t; this.motes.o.dur = Math.max(0.05, dur * 0.85);
    this.orb.obj.position.copy(hand);
    this.motes.emit(hand);
  }
  /** The motes are laid out at `fire`; the orb follows the hand. */
  move(hand: THREE.Vector3) { this.orb.obj.position.copy(hand); }
}

/**
 * A frost trail down a straight line: a ribbon whose head travels from `a` to `b` in `travel` seconds and whose tail burns away
 * after, with star dust shed along it.
 */
export class FrostTrail extends Piece {
  readonly path = new PathData();
  readonly ribbon: Ribbon;
  readonly dust: GpuParticles;
  constructor(o: { width?: number; len?: number; dust?: number; intensity?: number } = {}) {
    super();
    const k = o.intensity ?? 1;
    this.ribbon = new Ribbon(this.path, {
      mode: 'travel', pathEase: 'linear', len: o.len ?? 0.3, width: o.width ?? 0.5, face: 'camera', noise: 'flames', tile: [2.2, 1],
      scroll: [3, 0], distort: 0.35, tile2: [1.5, 1], scroll2: [1.2, 0.3], cut: 0.2, fill: 0.3, soft: 0.03, edgeBoost: 0.8,
      core: 0, coreThr: 0.8, gradMap: 'noise', grad: gr(0, FS.dark, 0.35, FS.body, 1, FS.hot), sizeCurve: cv(0, 0.5, 0.08, 1, 1, 0), tailErode: 0.7,
      edgePow: 1.6, intensity: 0.9 * k,
    });
    this.dust = new GpuParticles({
      count: o.dust ?? 40, emit: 'stream', emitMode: 'follow', pathEase: 'linear', life: [0.25, 0.6], speed: [0, 0],
      radial: [0.15, 0.8], drag: 2.2, turbAmp: 0.15, turbFreq: 1.4, sprite: 'diamond', size: [0.07, 0.16], soft: 0.04, halo: 0.4,
      spin: 2.5, core: 0, grad: gr(FS.hot, FS.body, FS.deep), sizeCurve: cv(0, 0, 0.15, 1, 1, 0), intensity: 0.85 * k, seed: 5,
    });
    this.layers = [this.ribbon, this.dust];
  }
  /** Head from `a` to `b` in `travel` s starting at `t`; the tail burns away over `linger` s after. */
  fire(a: THREE.Vector3, b: THREE.Vector3, t: number, travel: number, linger = 0.35) {
    this.on = true;
    this.path.set([a.clone(), b.clone()]);
    const dur = Math.max(0.05, travel + linger);
    this.ribbon.o.start = t; this.ribbon.o.dur = dur; this.ribbon.o.travel = Math.max(0.01, travel / dur);
    this.ribbon.sync();
    this.dust.o.start = t; this.dust.o.dur = Math.max(0.05, travel);
    this.dust.emit(new THREE.Vector3(), this.path);
  }
}

/** Which layers a burst has, and how big and bright it is. */
export interface BurstOptions {
  /** The hit's reach on the floor (m): the sigil and the ring stay inside it. */
  radius: number;
  /** Seconds the sigil and the scorch stay. */
  linger?: number;
  sigil?: boolean;
  ring?: boolean;
  dome?: boolean;
  /** Ice blades out of the floor (a 'burst' of spikes). */
  blades?: boolean;
  /** A star of spikes at chest height, and its size (m). */
  star?: boolean;
  starSize?: number;
  scorch?: boolean;
  /** A light column, for the big hits. */
  column?: boolean;
  sparks?: number;
  glints?: number;
  intensity?: number;
  seed?: number;
}

/**
 * A frost hit: a turning sigil, a crystal ring that runs out to the reach, a small dome, ice blades, a star at the chest,
 * the dark frost scorch, streak sparks and pink-tipped ice glints. `fire(feet, t)`; `follow(feet)` keeps the floor pieces
 * under a moving body.
 */
export class FrostBurst extends Piece {
  readonly o: Required<BurstOptions>;
  sigil?: SurfaceMesh; ring?: SurfaceMesh; dome?: SurfaceMesh; blades?: SurfaceMesh; star?: SurfaceMesh;
  scorch?: SurfaceMesh; column?: SurfaceMesh; sparks?: GpuParticles; glints?: GpuParticles;
  /** The 'tuned' look's floor glow: a soft light the hit throws on the floor for a few frames (built only for `?fx=tuned`). */
  glow?: SurfaceMesh;
  private floor: SurfaceMesh[] = [];
  /** Whether the sigil's ramp is baked for the 'tuned' look (it cools to deep blue and fades sooner). */
  private tunedNow = false;
  constructor(opts: BurstOptions) {
    super();
    const o = (this.o = {
      linger: 1.2, sigil: true, ring: true, dome: true, blades: true, star: false, scorch: true, column: false, sparks: 60,
      glints: 18, intensity: 1, seed: 1, starSize: 1.3, ...opts,
    });
    const R = o.radius, k = o.intensity;
    if (o.scorch) {
      // The one dark layer: normal-blended, so the light ones have something to read against.
      this.scorch = new SurfaceMesh({
        prim: 'disc', size: [R * 0.85, 1, R * 0.85], sizeCurve: cv(0, 0.4, 0.1, 1, 1, 1), visCurve: cv(0, 1, 0.6, 0.9, 1, 0),
        noise: 'clouds', tile: [6, 1.2], scroll: [0, 0], contrast: 1.8, cut: 0.32, fill: 0.1, soft: 0.08, core: 0, edgeBoost: 0,
        additive: 0, alpha: 0.7, gradMap: 'noise', grad: gr('#07101e', '#12233d', '#2a4468'), fadeV0: 0, fadeV1: 0.7, intensity: 1,
      });
      this.layers.push(this.scorch); this.floor.push(this.scorch);
    }
    if (tunedBuilt() && (o.ring || o.star || o.column)) {
      // Light on the floor for a few frames at the hit (VFX Apprentice: a beam that lights nothing feels wrong; fake the light
      // with a flat card, not a lamp). Soft to the edge and inside the reach, so it reads as light, not as a second ring.
      this.glow = new SurfaceMesh({
        prim: 'disc', size: [R * 0.9, 1, R * 0.9], sizeCurve: cv(0, 0.7, 0.3, 1, 1, 1.05), visCurve: cv(0, 1, 0.35, 0.6, 1, 0),
        noise: 'none', fill: 1, cut: 0, soft: 0, core: 0, edgeBoost: 0, gradMap: 'v', grad: gr(FS.hot, FS.body, FS.deep),
        fadeV0: 0, fadeV1: 1, intensity: 0.45 * k,
      });
      this.layers.push(this.glow); this.floor.push(this.glow);
    }
    if (o.sigil) {
      this.sigil = new SurfaceMesh({
        prim: 'disc', size: [R * 0.95, 1, R * 0.95], sizeCurve: cv(0, 0.5, 0.2, 1, 1, 1.03), visCurve: cv(0, 1, 0.65, 1, 1, 0),
        spin: 40, noise: 'sigil', tile: [6, 1], scroll: [0, 0], fill: 0, soft: 0.08, cut: 0.1, core: 0, edgeBoost: 0,
        gradMap: 'life', grad: gr(FS.body, FS.hot), fadeV0: 0, fadeV1: 0, intensity: 0.75 * k,
      });
      this.layers.push(this.sigil); this.floor.push(this.sigil);
    }
    if (o.ring) {
      this.ring = new SurfaceMesh({
        prim: 'ring', inner: 0.78, size: [R, 1, R], sizeCurve: cv(0, 0.1, 0.25, 0.85, 1, 1), visCurve: cv(0, 1, 0.3, 0.9, 1, 0),
        noise: 'cells', tile: [16, 1], scroll: [0, 0.8], contrast: 1.5, cut: 0.25, fill: 0.3, core: 0.1, edgeBoost: 1,
        gradMap: 'noise', grad: frostGrad(), intensity: 0.75 * k,
      });
      this.layers.push(this.ring); this.floor.push(this.ring);
    }
    if (o.blades) {
      const b = Math.min(R, 2.2) * 0.9;
      this.blades = new SurfaceMesh({
        prim: 'burst', inner: 0.15, spikes: 18, seed: 4 + o.seed, size: [b, b * 0.9, b], sizeCurve: cv(0, 0.15, 0.2, 1, 1, 1.1),
        visCurve: cv(0, 1, 0.35, 1, 1, 0), noise: 'none', fill: 1, cut: 0, core: 0, coreThr: 0.2, edgeBoost: 0, gradMap: 'v',
        grad: gr(FS.hot, FS.body, FS.body), fadeV0: 0, fadeV1: 0.5, intensity: 0.4 * k,
      });
      this.layers.push(this.blades); this.floor.push(this.blades);
    }
    if (o.dome) {
      const d = Math.min(R, 2) * 0.45;
      this.dome = new SurfaceMesh({
        prim: 'dome', size: [d, d * 0.9, d], sizeCurve: cv(0, 0.25, 0.25, 1, 1, 1.25), visCurve: cv(0, 1, 0.3, 1, 1, 0),
        noise: 'none', fill: 1, cut: 0, fresnel: -0.6, fresPow: 1.2, core: 0.05, coreThr: 0.5, edgeBoost: 0, gradMap: 'life',
        grad: gr(FS.hot, FS.body), fadeV0: 0, fadeV1: 0.2, intensity: 0.2 * k,
      });
      this.layers.push(this.dome); this.floor.push(this.dome);
    }
    if (o.column) {
      this.column = new SurfaceMesh({
        prim: 'cylinder', taper: 0.55, size: [0.6, 7, 0.6], sizeCurve: cv(0, 0.4, 0.15, 1, 1, 1), visCurve: cv(0, 1, 0.3, 0.75, 1, 0),
        noise: 'clouds', tile: [10, 0.35], scroll: [0.2, 1.6], contrast: 1.6, cut: 0.38, fill: 0.05, soft: 0.05, bands: 3, twist: 0.6,
        gradMap: 'noise', grad: gr(FS.body, FS.hot, FS.core), core: 0, edgeBoost: 0.4, fadeV0: 0.04, fadeV1: 0.9, intensity: 0.32 * k,
      });
      this.layers.push(this.column); this.floor.push(this.column);
    }
    if (o.star) {
      this.star = new SurfaceMesh({
        prim: 'spikes', inner: 0.1, spikes: 26, seed: 4 + o.seed, size: [o.starSize, o.starSize, o.starSize], sizeCurve: cv(0, 0.1, 0.25, 0.9, 1, 1.1),
        visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0, core: 0, coreThr: 0.2, edgeBoost: 0, gradMap: 'v',
        grad: gr(FS.hot, FS.body, FS.body), fadeV0: 0, fadeV1: 0.6, intensity: 0.28 * k,
      });
      this.layers.push(this.star);
    }
    if (o.sparks > 0) {
      this.sparks = new GpuParticles({
        count: o.sparks, emit: 'burst', burstSpread: 0.02, life: [0.25, 0.7], speed: [1, 4], dir: [0, 1, 0], spread: 70,
        radial: [1.5, 5.5], gravity: 9, drag: 1.6, size: [0.035, 0.08], stretch: 0.045, sprite: 'streak', core: 0,
        grad: gr(FS.hot, FS.body, FS.deep), sizeCurve: CURVES.down, intensity: 0.55 * k, seed: 7 + o.seed,
      });
      this.layers.push(this.sparks);
    }
    if (o.glints > 0) {
      this.glints = new GpuParticles({
        count: o.glints, emit: 'burst', burstSpread: 0.1, life: [0.5, 1.0], shape: 'sphere', radius: 0.5, shapeScale: [1, 0.6, 1],
        speed: [0.5, 2.5], dir: [0, 1, 0], spread: 80, radial: [1, 3], gravity: 6, drag: 1.2, size: [0.07, 0.17], sprite: 'shard',
        soft: 0.04, halo: 0.3, flicker: 0.3, spin: 3, core: 0.05, grad: gr(FS.hot, FS.body, FS.accent), sizeCurve: CURVES.bell,
        intensity: 0.8 * k, seed: 9 + o.seed,
      });
      this.layers.push(this.glints);
    }
  }

  /**
   * Starts the burst at `feet` (on the floor) at clock `t`; `chest` is where the star and the sparks come from. `tuned` (the
   * 'tuned' look, an experiment): the hit plays in steps instead of all on one frame (the star and the floor glow on the hit
   * frame, the ring and blades two frames later, the scorch and sparks after them, the glints only once the main hit is over),
   * and a hit's sigil cools to deep blue and is gone 0.4 s after, so it no longer reads as a live hit area.
   */
  fire(feet: THREE.Vector3, t: number, chest = 1.0, tuned = false) {
    this.on = true;
    const o = this.o;
    if (tuned !== this.tunedNow) this.tune(tuned);
    const f = tuned ? 1 / 30 : 0; // two frames at 60 fps
    const set = (m: SurfaceMesh | undefined, dur: number, y: number, delay = 0) => {
      if (!m) return;
      m.o.start = t + delay; m.o.dur = dur;
      m.obj.position.set(feet.x, y, feet.z);
    };
    const hit = !!(this.ring || this.star || this.column);
    set(this.scorch, o.linger, 0.03, 2 * f);
    set(this.sigil, tuned && hit ? Math.min(o.linger, 0.4) : o.linger, 0.05);
    set(this.ring, 0.5, 0.07, f);
    set(this.blades, 0.5, 0.04, f);
    set(this.dome, 0.16, 0, f);
    set(this.column, 0.9, 0);
    set(this.star, 0.28, chest);
    if (this.glow) { if (tuned) set(this.glow, 0.14, 0.06); else this.glow.o.start = -1e9; }
    if (this.sparks) { this.sparks.o.start = t + 1.5 * f; this.sparks.emit(new THREE.Vector3(feet.x, chest * 0.5, feet.z)); }
    if (this.glints) { this.glints.o.start = t + (tuned ? 0.12 : 0); this.glints.emit(new THREE.Vector3(feet.x, chest * 0.85, feet.z)); }
  }

  /**
   * The 'tuned' look: the warning sigil under a target (a sigil-only burst fired at the cast) is gone soon after the hit at `t`
   * instead of lingering, fading over its last 40% from the hit on.
   */
  endAt(t: number) {
    if (!this.sigil) return;
    const s = this.sigil.o, a = t - s.start;
    if (a > 0) s.dur = Math.min(a / 0.6, a + 0.3);
  }

  /** Bakes the sigil's ramp for one look or the other (only when the look changes: no object is made). */
  private tune(on: boolean) {
    this.tunedNow = on;
    const s = this.sigil;
    if (!s) return;
    s.o.grad = on ? gr(0, FS.body, 0.6, FS.body, 1, FS.deep) : gr(FS.body, FS.hot);
    s.o.visCurve = on ? cv(0, 1, 0.6, 1, 1, 0) : cv(0, 1, 0.65, 1, 1, 0);
    s.sync();
  }

  /** Keeps the floor pieces under `feet` (a body that moves while the burst plays). */
  follow(feet: THREE.Vector3) {
    for (const m of this.floor) m.obj.position.set(feet.x, m.obj.position.y, feet.z);
  }

  /** When the burst is over (for a pool). */
  get end() {
    let e = 0;
    for (const l of this.layers) if (l instanceof SurfaceMesh) e = Math.max(e, l.o.start + l.o.dur);
    return e;
  }
}

/** A pool of bursts with the same options: `next()` hands out the one that started longest ago. */
export class BurstPool {
  readonly list: FrostBurst[];
  private i = 0;
  constructor(n: number, o: BurstOptions) {
    this.list = Array.from({ length: n }, (_, k) => new FrostBurst({ ...o, seed: (o.seed ?? 1) + k * 3 }));
  }
  get objects() { return this.list.flatMap((b) => b.objects); }
  next() { const b = this.list[this.i]; this.i = (this.i + 1) % this.list.length; return b; }
  update(t: number) { for (const b of this.list) b.update(t); }
  hide() { for (const b of this.list) b.hide(); this.i = 0; }
}
