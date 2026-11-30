import * as THREE from 'three';
import type { Emitter } from '../../emitter';
import { mergeParts, smoothstep } from '../../effects/common';
import { frameCast, type CastContext } from '../../effects/targeting';
import type { Effect, EffectModule } from '../../effects/types';
import { CURVES, GpuParticles, PathData, Ribbon, SurfaceMesh, cv, gr } from '../../effects/stylized';
import { defaultGlacialRicochet, type GlacialRicochetSettings } from './glacialRicochet';

/**
 * Glacial Ricochet, stylized (2026-11-30): the reference spell rebuilt with the stylized layers (src/effects/stylized)
 * as a side-by-side sample. Same targeting, timeline, hits, telegraphs and camera as `glacialRicochet.ts`; the solid
 * ice (the spiky orb, the spike crown at each target, the tumbling shards) stays, only the light around it changes:
 * - glow spheres and flat rings become shader meshes whose noise burns away: a sigil and a counter-ring under the
 *   caster, a cloudy shell round the orb, and at every hit a frost sigil, a cell-patterned crystal ring, a small dome,
 *   a ground burst of crystal blades and a dark frosty scorch (the one dark layer); the last hit adds a star of
 *   spikes, a second ring (accent colour) and a light column;
 * - the soft emitters become GPU particles (motes converging on the hand, star dust shed along each hop, streak
 *   sparks and ice-shard glints at each hit);
 * - each hop gets its own ribbon (a trail whose tail burns away first) and, just before it lands, a jittering
 *   frost-lightning tether, in place of the line segments.
 * Pools sized to MAX_TARGETS: a ribbon has one path and a particle buffer one origin, so every hop and every hit owns
 * its layers; cast() lays them out, update(time) only reads the clock.
 * Palette: ART_BIBLE §2 Frost / lily row (core #f4fbff, hot #bfe8ff, body #5ab8f0, accent #8a7cff, dark #0e1f3a).
 */
const FROST = { core: '#f4fbff', hot: '#bfe8ff', body: '#5ab8f0', accent: '#8a7cff', dark: '#0e1f3a' };

/** Every layer's brightness (and base size) in one place: tone the spell here. White comes only from `core`. */
const TONE = {
  casterSeal: { intensity: 0.8, core: 0, size: 2.8 },
  casterRing: { intensity: 0.6, core: 0, size: 3.6 },
  handOrb: { intensity: 1.0, core: 0.2, size: 0.85 },
  motes: { intensity: 1.0, core: 0, size: 0.15 },
  muzzle: { intensity: 0.5, core: 0.2, size: 1.0 },
  orbAura: { intensity: 0.55, core: 0.05, size: 1.05 },
  trail: { intensity: 1.0, core: 0.2, size: 0.7 },
  dust: { intensity: 0.9, core: 0, size: 0.13 },
  tether: { intensity: 1.0, core: 0.3, size: 0.18 },
  sigil: { intensity: 0.8, core: 0, size: 3.0 },
  ring: { intensity: 0.8, core: 0.15, size: 4.2 },
  dome: { intensity: 0.28, core: 0.05, size: 0.8 },
  crystals: { intensity: 0.4, core: 0, size: 2.6 },
  scorch: { intensity: 1.0, core: 0, size: 2.4 },
  sparks: { intensity: 0.6, core: 0.1, size: 0.09 },
  shards: { intensity: 0.85, core: 0.15, size: 0.2 },
  finalDome: { intensity: 0.28, core: 0.05, size: 1.4 },
  finalStar: { intensity: 0.4, core: 0, size: 3.4 },
  finalShock: { intensity: 0.8, core: 0.2, size: 8.5 },
  finalColumn: { intensity: 0.35, core: 0, size: 8 },
};

/** Lit instances must never get a zero scale: a singular matrix gives NaN normals, which bloom spreads to a black frame. */
const MIN_SCALE = 1e-4;
const MIN_VEC = new THREE.Vector3(MIN_SCALE, MIN_SCALE, MIN_SCALE);

const MAX_TARGETS = 7;
const MIN_HOP = 0.2;
const AFTERMATH = 1.4;
const TETHER_WINDOW = 0.12;
const SPIKES = 8;
const SHARDS = 180;
const CHEST = 1.1;
const ARC = 14;

interface Spike { pos: THREE.Vector3; quat: THREE.Quaternion; height: number; width: number; delay: number }
interface Shard { p: THREE.Vector3; v: THREE.Vector3; r: THREE.Euler; w: THREE.Vector3; size: number; age: number; live: boolean }

/** What one target owns: frost sigil, crystal ring, dome, crystal burst, dark scorch, sparks and shard glints. */
interface HitLayers {
  sigil: SurfaceMesh; ring: SurfaceMesh; dome: SurfaceMesh; crystals: SurfaceMesh; scorch: SurfaceMesh;
  sparks: GpuParticles; glints: GpuParticles;
}
/** What one hop owns: its path, the trail ribbon, star dust along it, the tether path and the lightning ribbon. */
interface HopLayers { path: PathData; trail: Ribbon; dust: GpuParticles; tetherPath: PathData; tether: Ribbon }

const easeOutBack = (x: number) => {
  const k = THREE.MathUtils.clamp(x, 0, 1) - 1;
  return 1 + 2.70158 * k * k * k + 1.70158 * k * k;
};

/** A spiky ice orb: a small icosahedron with a cone on every vertex. */
function createSpikyOrbGeometry(): THREE.BufferGeometry {
  const core = new THREE.IcosahedronGeometry(0.3, 0);
  const parts: THREE.BufferGeometry[] = [core];
  const pos = core.attributes.position;
  const seen: THREE.Vector3[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i).normalize();
    if (seen.some((s) => s.distanceToSquared(v) < 1e-4)) continue;
    seen.push(v);
    const cone = new THREE.ConeGeometry(0.1, 0.5, 5).translate(0, 0.25 + 0.2, 0);
    cone.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, v));
    parts.push(cone);
  }
  return mergeParts(parts);
}

const frost = () => gr(0, FROST.dark, 0.3, FROST.body, 0.72, FROST.hot, 1, FROST.core);

export class GlacialRicochetStylized implements Effect {
  readonly group = new THREE.Group();
  readonly settings: GlacialRicochetSettings;
  readonly emitters: Emitter[] = [];
  shake = 0;
  playing = false;

  /** Last cast; frameCamera and telegraphs read it. Null until the first cast(). */
  ctx: CastContext | null = null;
  /** Feet positions of the chain (or the aim point when no enemy is in range) and the time each hop lands. */
  waypoints: THREE.Vector3[] = [];
  arrivals: number[] = [];

  private time = 0;
  private hitsDone = 0;
  private hitTimes: number[] = [];
  private hitShake = 0;
  private lastHitT = -10;

  private hand = new THREE.Vector3();
  private chests: THREE.Vector3[] = [];

  // Solid ice (the spell's identity): the orb, the spike crown at each target, the shards.
  private orbMat = new THREE.MeshStandardMaterial({
    color: 0xcdeeff, metalness: 0.2, roughness: 0.3, emissive: 0x58b8f0, emissiveIntensity: 0.7, flatShading: true,
  });
  private orb = new THREE.Mesh(createSpikyOrbGeometry(), this.orbMat);
  private spikeMat = new THREE.MeshStandardMaterial({
    color: 0x7fc4e8, metalness: 0.1, roughness: 0.25, emissive: 0x3ab0ff, emissiveIntensity: 0.4,
  });
  private spikeMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 1, 6).translate(0, 0.5, 0), this.spikeMat, MAX_TARGETS * SPIKES);
  private spikes: Spike[] = Array.from({ length: MAX_TARGETS * SPIKES }, () => ({
    pos: new THREE.Vector3(), quat: new THREE.Quaternion(), height: 0, width: 1, delay: 0,
  }));
  private shardMat = new THREE.MeshStandardMaterial({
    color: 0xcfeaff, roughness: 0.2, metalness: 0.1, emissive: 0x58b8f0, emissiveIntensity: 0.4, flatShading: true,
  });
  private shards = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.2), this.shardMat, SHARDS);
  private shardState: Shard[] = Array.from({ length: SHARDS }, () => ({
    p: new THREE.Vector3(0, -50, 0), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), size: 1, age: 0, live: false,
  }));
  private shardCursor = 0;

  // --- Stylized layers (times are seconds after play; set in cast() from the settings and the chain). ---
  private casterSeal!: SurfaceMesh;
  private casterRing!: SurfaceMesh;
  private handOrb!: SurfaceMesh;
  private muzzle!: SurfaceMesh;
  private orbAura!: SurfaceMesh;
  private motes!: GpuParticles;
  private hops: HopLayers[] = [];
  private hitLayers: HitLayers[] = [];
  private finalDome!: SurfaceMesh;
  private finalStar!: SurfaceMesh;
  private finalShock!: SurfaceMesh;
  private finalColumn!: SurfaceMesh;
  private meshes: SurfaceMesh[] = [];
  private ribbons: Ribbon[] = [];
  private particles: GpuParticles[] = [];

  private tmpP = new THREE.Vector3();

  constructor(settings: GlacialRicochetSettings = defaultGlacialRicochet()) {
    this.settings = settings;
    for (const o of [this.shards, this.spikeMesh]) o.frustumCulled = false;
    this.group.add(this.orb, this.spikeMesh, this.shards);
    this.buildLayers();
    this.applyStyle();
    this.reset();
  }

  private buildLayers() {
    const T = TONE;
    // Anticipation: a sigil and a counter-turning rune ring under the caster, an orb of cloud in the hand, motes.
    this.casterSeal = new SurfaceMesh({
      prim: 'disc', size: [T.casterSeal.size, 1, T.casterSeal.size], sizeCurve: cv(0, 0.45, 0.6, 1, 1, 1.1),
      visCurve: cv(0, 1, 0.7, 1, 1, 0), spin: 60, noise: 'sigil', tile: [6, 1], scroll: [0, 0], fill: 0, soft: 0.08,
      cut: 0.1, core: T.casterSeal.core, edgeBoost: 0, gradMap: 'life', grad: gr(FROST.body, FROST.hot), fadeV0: 0, fadeV1: 0,
      intensity: T.casterSeal.intensity,
    });
    this.casterRing = new SurfaceMesh({
      prim: 'ring', inner: 0.86, size: [T.casterRing.size, 1, T.casterRing.size], sizeCurve: cv(0, 0.4, 0.6, 1, 1, 1.1),
      visCurve: cv(0, 1, 0.7, 1, 1, 0), spin: -90, noise: 'dots', tile: [24, 1], scroll: [0, 0], fill: 0.1, soft: 0.06,
      cut: 0.2, core: T.casterRing.core, edgeBoost: 0.5, gradMap: 'life', grad: gr(FROST.accent, FROST.hot), fadeV0: 0.1,
      fadeV1: 0.1, intensity: T.casterRing.intensity,
    });
    this.handOrb = new SurfaceMesh({
      prim: 'sphere', size: [T.handOrb.size, T.handOrb.size, T.handOrb.size], sizeCurve: cv(0, 0.2, 0.9, 1, 1, 1.4),
      visCurve: cv(0, 1, 0.85, 1, 1, 0), noise: 'clouds', tile: [3, 2], scroll: [1.5, 0.4], fill: 0.75, cut: 0.15,
      fresnel: -0.45, fresPow: 1.5, core: T.handOrb.core, coreThr: 0.6, wobble: 0.08, wobTile: 3, wobSpeed: 3, gradMap: 'noise',
      grad: gr(FROST.body, FROST.hot, FROST.core), fadeV0: 0, fadeV1: 0, intensity: T.handOrb.intensity,
    });
    this.motes = new GpuParticles({
      count: 150, emit: 'stream', life: [0.45, 0.8], shape: 'sphere', radius: 2.6, thickness: 0.35, speed: [0, 0],
      converge: 0.97, orbit: 4, dir: [0, 1, 0], sprite: 'diamond', size: [T.motes.size * 0.4, T.motes.size], soft: 0.04,
      halo: 0.4, spin: 2, core: T.motes.core, grad: gr('#ffffff', FROST.hot, FROST.body), alphaCurve: cv(0, 0, 0.25, 1, 1, 1),
      sizeCurve: cv(0, 0.4, 0.6, 1, 1, 0.3), intensity: T.motes.intensity, seed: 3,
    });
    // Release: a small quick bloom at the hand; the orb's cloudy shell for the flight.
    this.muzzle = new SurfaceMesh({
      prim: 'sphere', dur: 0.16, size: [T.muzzle.size, T.muzzle.size, T.muzzle.size], sizeCurve: cv(0, 0.3, 0.3, 1, 1, 1.4),
      visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0, fresnel: 0.5, fresPow: 1.5, core: T.muzzle.core,
      coreThr: 0.5, edgeBoost: 0, gradMap: 'life', grad: gr(FROST.hot, FROST.body), fadeV0: 0, fadeV1: 0,
      intensity: T.muzzle.intensity,
    });
    this.orbAura = new SurfaceMesh({
      prim: 'sphere', size: [T.orbAura.size, T.orbAura.size, T.orbAura.size], sizeCurve: CURVES.flat,
      visCurve: cv(0, 1, 0.9, 1, 1, 0.2), noise: 'flames', tile: [3, 2], scroll: [2.5, 1], fill: 0.2, cut: 0.3, soft: 0.05,
      fresnel: 0.55, fresPow: 1.4, core: T.orbAura.core, coreThr: 0.7, edgeBoost: 0.6, gradMap: 'noise', grad: frost(),
      fadeV0: 0, fadeV1: 0, intensity: T.orbAura.intensity,
    });

    // Per hop: the path, a ribbon whose tail burns away first, star dust shed along it, a frost-lightning tether.
    for (let h = 0; h < MAX_TARGETS; h++) {
      const path = new PathData();
      const tetherPath = new PathData();
      const trail = new Ribbon(path, {
        mode: 'travel', pathEase: 'linear', len: 0.5, width: T.trail.size, face: 'camera', noise: 'flames', tile: [2.2, 1],
        scroll: [3, 0], distort: 0.35, tile2: [1.5, 1], scroll2: [1.2, 0.3], cut: 0.24, fill: 0.2, soft: 0.03, edgeBoost: 0.8,
        core: T.trail.core, coreThr: 0.78, gradMap: 'noise', grad: frost(), sizeCurve: cv(0, 0.55, 0.08, 1, 1, 0),
        tailErode: 0.7, edgePow: 1.6, intensity: T.trail.intensity,
      });
      const dust = new GpuParticles({
        count: 70, emit: 'stream', emitMode: 'follow', pathEase: 'linear', life: [0.3, 0.7], speed: [0, 0], radial: [0.15, 0.8],
        drag: 2.2, turbAmp: 0.15, turbFreq: 1.4, sprite: 'diamond', size: [T.dust.size * 0.4, T.dust.size], soft: 0.04,
        halo: 0.4, spin: 2.5, core: T.dust.core, grad: gr('#ffffff', FROST.hot, FROST.accent), sizeCurve: cv(0, 0, 0.15, 1, 1, 0),
        intensity: T.dust.intensity, seed: 5 + h,
      });
      const tether = new Ribbon(tetherPath, {
        mode: 'full', face: 'camera', strands: 3, strandVar: 0.35, jitAmp: 0.3, jitFreq: 6, jitRate: 24, pin: 1,
        width: T.tether.size, noise: 'none', fill: 1, cut: 0, core: T.tether.core, coreThr: 0.3, edgeBoost: 0.4,
        gradMap: 'life', grad: gr(FROST.core, FROST.hot, FROST.body), sizeCurve: cv(0, 1, 1, 1), edgePow: 1.4,
        intensity: T.tether.intensity,
      });
      this.hops.push({ path, trail, dust, tetherPath, tether });
    }

    // Per hit: a frost sigil, a crystal ring, a small dome, ground crystal blades, a dark scorch, sparks and shards.
    for (let h = 0; h < MAX_TARGETS; h++) {
      const sigil = new SurfaceMesh({
        prim: 'disc', size: [T.sigil.size, 1, T.sigil.size], sizeCurve: cv(0, 0.5, 0.2, 1, 1, 1.05),
        visCurve: cv(0, 1, 0.65, 1, 1, 0), spin: 40, noise: 'sigil', tile: [6, 1], scroll: [0, 0], fill: 0, soft: 0.08,
        cut: 0.1, core: T.sigil.core, edgeBoost: 0, gradMap: 'life', grad: gr(FROST.body, FROST.hot), fadeV0: 0, fadeV1: 0,
        intensity: T.sigil.intensity,
      });
      const ring = new SurfaceMesh({
        prim: 'ring', inner: 0.74, size: [T.ring.size, 1, T.ring.size], sizeCurve: cv(0, 0.1, 0.25, 0.8, 1, 1),
        visCurve: cv(0, 1, 0.3, 0.9, 1, 0), noise: 'cells', tile: [16, 1], scroll: [0, 0.8], contrast: 1.5, cut: 0.25,
        fill: 0.3, core: T.ring.core, edgeBoost: 1, gradMap: 'noise', grad: frost(), intensity: T.ring.intensity,
      });
      const dome = new SurfaceMesh({
        prim: 'dome', size: [T.dome.size, T.dome.size * 0.9, T.dome.size], sizeCurve: cv(0, 0.25, 0.25, 1, 1, 1.25),
        visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0, fresnel: -0.6, fresPow: 1.2, core: T.dome.core,
        coreThr: 0.5, edgeBoost: 0, gradMap: 'life', grad: gr(FROST.hot, FROST.body), fadeV0: 0, fadeV1: 0.2,
        intensity: T.dome.intensity,
      });
      const crystals = new SurfaceMesh({
        prim: 'burst', inner: 0.15, spikes: 22, seed: 4 + h, size: [T.crystals.size, T.crystals.size, T.crystals.size],
        sizeCurve: cv(0, 0.15, 0.2, 1, 1, 1.1), visCurve: cv(0, 1, 0.35, 1, 1, 0), noise: 'none', fill: 1, cut: 0,
        core: T.crystals.core, coreThr: 0.2, edgeBoost: 0, gradMap: 'v', grad: gr(FROST.hot, FROST.body, FROST.body),
        fadeV0: 0, fadeV1: 0.5, intensity: T.crystals.intensity,
      });
      // The one dark layer: a frosty scorch, normal-blended, so the bright hits have something to read against.
      const scorch = new SurfaceMesh({
        prim: 'disc', size: [T.scorch.size, 1, T.scorch.size], sizeCurve: cv(0, 0.4, 0.1, 1, 1, 1),
        visCurve: cv(0, 1, 0.6, 0.9, 1, 0), noise: 'clouds', tile: [6, 1.2], scroll: [0, 0], contrast: 1.8, cut: 0.32,
        fill: 0.1, soft: 0.08, core: T.scorch.core, edgeBoost: 0, additive: 0, alpha: 0.7, gradMap: 'noise',
        grad: gr('#07101e', '#12233d', '#2a4468'), fadeV0: 0, fadeV1: 0.7, intensity: T.scorch.intensity,
      });
      const sparks = new GpuParticles({
        count: 90, emit: 'burst', burstSpread: 0.02, life: [0.3, 0.8], speed: [1, 4], dir: [0, 1, 0], spread: 70, radial: [2, 7],
        gravity: 9, drag: 1.6, size: [T.sparks.size * 0.4, T.sparks.size], stretch: 0.045, sprite: 'streak', core: T.sparks.core,
        grad: gr('#ffffff', FROST.hot, FROST.body), sizeCurve: CURVES.down, intensity: T.sparks.intensity, seed: 7 + h,
      });
      const glints = new GpuParticles({
        count: 26, emit: 'burst', burstSpread: 0.1, life: [0.6, 1.1], shape: 'sphere', radius: 0.6, shapeScale: [1, 0.6, 1],
        speed: [0.5, 2.5], dir: [0, 1, 0], spread: 80, radial: [1, 3.5], gravity: 6, drag: 1.2,
        size: [T.shards.size * 0.4, T.shards.size], sprite: 'shard', soft: 0.04, halo: 0.3, flicker: 0.3, spin: 3,
        core: T.shards.core, grad: gr('#ffffff', FROST.hot, FROST.accent), sizeCurve: CURVES.bell,
        intensity: T.shards.intensity, seed: 9 + h,
      });
      this.hitLayers.push({ sigil, ring, dome, crystals, scorch, sparks, glints });
    }

    // The last hit adds: a bigger flash, a star of spikes, an accent-coloured second ring, a light column.
    this.finalDome = new SurfaceMesh({
      prim: 'dome', dur: 0.2, size: [T.finalDome.size, T.finalDome.size * 0.9, T.finalDome.size], sizeCurve: cv(0, 0.25, 0.25, 1, 1, 1.25),
      visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0, fresnel: -0.6, fresPow: 1.2, core: T.finalDome.core,
      coreThr: 0.5, edgeBoost: 0, gradMap: 'life', grad: gr(FROST.hot, FROST.body), fadeV0: 0, fadeV1: 0.2,
      intensity: T.finalDome.intensity,
    });
    this.finalStar = new SurfaceMesh({
      prim: 'spikes', inner: 0.1, spikes: 34, seed: 4, dur: 0.3, size: [T.finalStar.size, T.finalStar.size, T.finalStar.size],
      sizeCurve: cv(0, 0.1, 0.25, 0.9, 1, 1.1), visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0,
      core: T.finalStar.core, coreThr: 0.2, edgeBoost: 0, gradMap: 'v', grad: gr(FROST.hot, FROST.body, FROST.body),
      fadeV0: 0, fadeV1: 0.6, intensity: T.finalStar.intensity,
    });
    this.finalShock = new SurfaceMesh({
      prim: 'ring', inner: 0.86, dur: 0.9, size: [T.finalShock.size, 1, T.finalShock.size], sizeCurve: cv(0, 0.1, 0.35, 0.75, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.85, 1, 0), noise: 'cells', tile: [18, 1], scroll: [0, 0.8], contrast: 1.5, cut: 0.22,
      fill: 0.3, core: T.finalShock.core, edgeBoost: 1, gradMap: 'noise', grad: gr('#221c5c', FROST.accent, FROST.hot),
      intensity: T.finalShock.intensity,
    });
    this.finalColumn = new SurfaceMesh({
      prim: 'cylinder', taper: 0.55, dur: 1.0, size: [0.8, T.finalColumn.size, 0.8], sizeCurve: cv(0, 0.4, 0.15, 1, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.75, 1, 0), noise: 'clouds', tile: [10, 0.35], scroll: [0.2, 1.6], contrast: 1.6,
      cut: 0.38, fill: 0.05, soft: 0.05, bands: 3, twist: 0.6, gradMap: 'noise', grad: gr(FROST.body, FROST.hot, FROST.core),
      core: T.finalColumn.core, edgeBoost: 0.4, fadeV0: 0.04, fadeV1: 0.9, intensity: T.finalColumn.intensity,
    });

    this.meshes = [
      this.casterSeal, this.casterRing, this.handOrb, this.muzzle, this.finalDome, this.finalStar,
      this.finalShock, this.finalColumn,
    ];
    this.particles = [this.motes];
    for (const h of this.hops) { this.ribbons.push(h.trail, h.tether); this.particles.push(h.dust); }
    const hitMeshes: SurfaceMesh[] = [];
    for (const h of this.hitLayers) {
      hitMeshes.push(h.sigil, h.ring, h.dome, h.crystals);
      this.particles.push(h.sparks, h.glints);
    }
    // Dark layers first so the light ones add over them.
    for (const h of this.hitLayers) this.group.add(h.scorch.obj);
    for (const m of [...this.meshes, this.orbAura, ...hitMeshes]) this.group.add(m.obj);
    for (const r of this.ribbons) this.group.add(r.obj);
    for (const p of this.particles) this.group.add(p.obj);
  }

  applyStyle() {
    const c = this.settings.color;
    this.orbMat.emissive.set(c);
  }

  private get count() {
    return this.waypoints.length;
  }

  private get lastArrival() {
    return this.arrivals[this.count - 1] ?? this.settings.chargeTime;
  }

  get duration() {
    return this.lastArrival + AFTERMATH;
  }

  get impactTime() {
    return this.lastArrival;
  }

  /** The hop's arc from its start to the target's chest: the orb, the trail and the dust all follow it. */
  private buildHopPath(hop: number) {
    const a = hop === 0 ? this.hand : this.chests[hop - 1];
    const b = this.chests[hop];
    const peak = 1.5 + 0.15 * a.distanceTo(b);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= ARC; i++) {
      const u = i / ARC;
      const p = new THREE.Vector3().lerpVectors(a, b, u);
      p.y += peak * Math.sin(Math.PI * u);
      pts.push(p);
    }
    this.hops[hop].path.set(pts);
  }

  cast(ctx: CastContext) {
    this.ctx = ctx;
    const s = this.settings;
    const C = s.chargeTime;
    const fwd = new THREE.Vector3(Math.sin(ctx.aim), 0, Math.cos(ctx.aim));
    this.hand.copy(ctx.from).addScaledVector(fwd, 0.5).setY(2.7);
    const src = ctx.targetPos.length > 0 ? ctx.targetPos : [ctx.point];
    this.waypoints = src.slice(0, MAX_TARGETS).map((p) => p.clone().setY(0));
    this.chests = this.waypoints.map((p) => p.clone().setY(CHEST));
    this.arrivals = [];
    let t = C;
    let hop = s.hopTime;
    for (let i = 0; i < this.waypoints.length; i++) {
      t += Math.max(MIN_HOP, hop);
      this.arrivals.push(t);
      hop *= s.hopSpeedup;
    }
    const n = this.count, last = this.lastArrival, total = this.duration, from = ctx.from;
    const T = TONE;

    // Anticipation.
    this.casterSeal.o.start = 0; this.casterSeal.o.dur = C + 0.5;
    this.casterRing.o.start = 0; this.casterRing.o.dur = C + 0.5;
    this.casterSeal.obj.position.set(from.x, 0.04, from.z);
    this.casterRing.obj.position.set(from.x, 0.05, from.z);
    this.handOrb.o.start = 0; this.handOrb.o.dur = C + 0.08;
    this.handOrb.obj.position.copy(this.hand);
    this.muzzle.o.start = C;
    this.muzzle.obj.position.copy(this.hand);
    this.motes.o.start = 0; this.motes.o.dur = C * 0.85;
    this.motes.emit(this.hand);
    this.orbAura.o.start = C; this.orbAura.o.dur = Math.max(0.05, last - C);

    for (let h = 0; h < n; h++) {
      const L = this.hops[h];
      const depart = h === 0 ? C : this.arrivals[h - 1];
      const H = this.arrivals[h] - depart;
      this.buildHopPath(h);
      const grow = Math.pow(1.12, h) * s.orbSize;
      // Trail: the head reaches the target at the arrival; the tail dissolves after.
      const trailDur = H + 0.4;
      L.trail.o.start = depart; L.trail.o.dur = trailDur; L.trail.o.travel = H / trailDur; L.trail.o.width = T.trail.size * grow;
      L.trail.sync();
      L.dust.o.start = depart; L.dust.o.dur = H;
      L.dust.emit(new THREE.Vector3(), L.path);
      // Tether: from the arc a moment before landing to the target's chest.
      const a = L.path.sample(1 - TETHER_WINDOW / H, new THREE.Vector3());
      const b = this.chests[h];
      L.tetherPath.set([a, b]);
      const len = a.distanceTo(b);
      L.tether.o.start = this.arrivals[h] - TETHER_WINDOW; L.tether.o.dur = TETHER_WINDOW + 0.04;
      L.tether.o.jitAmp = Math.min(0.7, 0.12 + len * 0.1);
      L.tether.sync();
    }

    for (let h = 0; h < n; h++) {
      const L = this.hitLayers[h], c = this.waypoints[h], at = this.arrivals[h];
      const isLast = h === n - 1;
      const k = (1 + 0.06 * h) * (isLast ? 1.35 : 1);
      const room = total - at;
      // yMul 0: flat (height 1); otherwise the height is base * yMul.
      const place = (m: SurfaceMesh, base: number, y: number, yMul: number, dur: number) => {
        m.o.start = at; m.o.dur = Math.max(0.05, Math.min(dur, room));
        m.o.size = [base * k, yMul === 0 ? 1 : base * yMul * k, base * k];
        m.obj.position.set(c.x, y, c.z);
      };
      place(L.sigil, T.sigil.size, 0.05, 0, 1.5);
      place(L.ring, T.ring.size, 0.07, 0, 0.55);
      place(L.dome, T.dome.size, 0, 0.9, isLast ? 0.2 : 0.16);
      place(L.crystals, T.crystals.size, 0.04, 1, 0.55);
      place(L.scorch, T.scorch.size, 0.03, 0, 1.4);
      L.sparks.o.start = at; L.sparks.o.count = isLast ? 260 : 90;
      L.sparks.emit(new THREE.Vector3(c.x, 0.5, c.z));
      L.glints.o.start = at; L.glints.o.count = isLast ? 70 : 26;
      L.glints.emit(new THREE.Vector3(c.x, 0.9, c.z));
    }
    if (n > 0) {
      const c = this.waypoints[n - 1], chest = this.chests[n - 1];
      this.finalDome.o.start = last; this.finalDome.obj.position.set(c.x, 0, c.z);
      this.finalStar.o.start = last; this.finalStar.obj.position.copy(chest);
      this.finalShock.o.start = last + 0.12; this.finalShock.o.dur = Math.max(0.05, Math.min(0.9, total - last - 0.12));
      this.finalShock.obj.position.set(c.x, 0.08, c.z);
      this.finalColumn.o.start = last + 0.04; this.finalColumn.obj.position.set(c.x, 0, c.z);
    }
  }

  play() {
    this.reset();
    this.playing = true;
  }

  private reset() {
    this.time = 0;
    this.hitsDone = 0;
    this.hitTimes = [];
    this.lastHitT = -10;
    this.hitShake = 0;
    this.shake = 0;
    for (const sh of this.shardState) { sh.live = false; sh.p.set(0, -50, 0); }
    this.shardCursor = 0;
    this.layout(0);
  }

  update(dt: number) {
    if (!this.playing) return;
    this.time += dt;
    if (this.time >= this.duration) {
      if (this.settings.loop) { this.play(); return; }
      this.playing = false;
    }
    while (this.hitsDone < this.count && this.time >= this.arrivals[this.hitsDone]) this.onHit(this.hitsDone);
    this.layout(dt);
  }

  private spawnShards(c: THREE.Vector3, n: number, speed: number, sizeMul = 1) {
    for (let i = 0; i < n; i++) {
      const sh = this.shardState[this.shardCursor];
      this.shardCursor = (this.shardCursor + 1) % SHARDS;
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.4 + Math.random() * 0.8);
      sh.p.set(c.x, Math.max(0.3, c.y), c.z);
      sh.v.set(Math.cos(a) * sp, 3 + Math.random() * speed * 0.7, Math.sin(a) * sp);
      sh.w.set(Math.random() * 10, Math.random() * 10, Math.random() * 10);
      sh.size = (0.5 + Math.random() * 0.7) * sizeMul;
      sh.age = 0;
      sh.live = true;
    }
  }

  private layout(dt: number) {
    const s = this.settings;
    const t = this.time;
    const n = this.count;
    const last = this.lastArrival;
    const after = t - last;
    const cast = !!this.ctx;

    // Every layer reads the clock; layers of unused pool slots stay hidden.
    for (const m of this.meshes) if (cast) m.update(t); else m.hide();
    for (let h = 0; h < MAX_TARGETS; h++) {
      const on = cast && h < n;
      const hop = this.hops[h], hit = this.hitLayers[h];
      for (const m of [hit.sigil, hit.ring, hit.dome, hit.crystals, hit.scorch]) if (on) m.update(t); else m.hide();
      for (const r of [hop.trail, hop.tether]) if (on) r.update(t); else r.hide();
      for (const p of [hop.dust, hit.sparks, hit.glints]) if (on) p.update(t); else p.hide();
    }
    if (cast) this.motes.update(t); else this.motes.hide();
    if (!cast) { this.orb.visible = false; }

    // --- The orb: held above the hand, then ricocheting hop by hop along each hop's path. ---
    const charge = smoothstep(t / s.chargeTime);
    const released = t >= s.chargeTime;
    const p = this.tmpP;
    let hop = -1;
    let orbOn = cast;
    let orbScale = s.orbSize;
    if (!released) {
      p.copy(this.hand);
      orbScale = s.orbSize * (0.2 + 0.8 * charge);
    } else {
      for (let k = 0; k < n; k++) if (t < this.arrivals[k]) { hop = k; break; }
      if (hop < 0) {
        orbOn = false;
      } else {
        const start = hop === 0 ? s.chargeTime : this.arrivals[hop - 1];
        const u = THREE.MathUtils.clamp((t - start) / (this.arrivals[hop] - start), 0, 1);
        this.hops[hop].path.sample(u, p);
        orbScale = s.orbSize * Math.pow(1.12, hop);
      }
    }
    const pulse = 1 + 0.06 * Math.sin(t * 30);
    this.orb.visible = cast && orbOn && orbScale > 0.01;
    this.orb.position.copy(p);
    this.orb.scale.setScalar(orbScale * pulse);
    this.orb.rotation.set(t * 3, t * Math.PI * 8, 0);
    this.orbMat.emissiveIntensity = 0.6 + 0.4 * charge + 1.2 * Math.exp(-(t - this.lastHitT) * 10);
    // The cloudy shell rides the orb (visible from the release to the last landing).
    this.orbAura.obj.position.copy(p);
    const as = TONE.orbAura.size * orbScale;
    this.orbAura.o.size = [as, as, as];
    if (!orbOn || !released) this.orbAura.hide();
    else this.orbAura.update(t);

    // --- Spike crowns: a tall centre spike plus a ring of shorter ones at each landing, sinking at the end. ---
    this.spikeMat.emissiveIntensity = 0.25 + 0.45 * Math.exp(-(t - this.lastHitT) * 6); // the stylized layers carry the flash
    const m = new THREE.Matrix4();
    const sc = new THREE.Vector3();
    for (let h = 0; h < MAX_TARGETS; h++) {
      const sink = smoothstep((t - (last + 0.2 + h * 0.1)) / 0.4);
      for (let k = 0; k < SPIKES; k++) {
        const i = h * SPIKES + k;
        const sp = this.spikes[i];
        if (h >= this.hitsDone) { m.makeScale(MIN_SCALE, MIN_SCALE, MIN_SCALE); this.spikeMesh.setMatrixAt(i, m); continue; }
        const grow = easeOutBack((t - this.hitTimes[h] - sp.delay) / 0.08);
        const g = Math.max(0, t - this.hitTimes[h] - sp.delay) > 0 ? grow : 0;
        sc.set(sp.width * (1 - sink * 0.5), sp.height * g * (1 - sink), sp.width * (1 - sink * 0.5)).max(MIN_VEC);
        m.compose(sp.pos, sp.quat, sc);
        this.spikeMesh.setMatrixAt(i, m);
      }
    }
    this.spikeMesh.instanceMatrix.needsUpdate = true;

    if (this.hitsDone >= n && n > 0) this.shardMat.emissiveIntensity = 0.3 + 0.3 * Math.exp(-after * 2);

    // Camera shake: a kick per hit, decaying quickly.
    this.shake = this.hitShake * Math.exp(-(t - this.lastHitT) * 8);

    // --- Shards (instanced, gravity), shrinking after a while on the ground. ---
    const q = new THREE.Quaternion();
    for (let i = 0; i < SHARDS; i++) {
      const sh = this.shardState[i];
      if (sh.live && dt > 0) {
        sh.age += dt;
        if (sh.p.y > 0.1 || sh.v.y > 0) {
          sh.v.y -= 20 * dt;
          sh.p.addScaledVector(sh.v, dt);
          sh.r.set(sh.r.x + sh.w.x * dt, sh.r.y + sh.w.y * dt, sh.r.z + sh.w.z * dt);
          if (sh.p.y < 0.1) { sh.p.y = 0.1; sh.v.set(0, 0, 0); sh.w.set(0, 0, 0); }
        }
      }
      const vis = sh.live ? sh.size * (1 - smoothstep((sh.age - 1.6) / 0.7)) : 0;
      m.compose(sh.p, q.setFromEuler(sh.r), sc.setScalar(Math.max(vis, MIN_SCALE)));
      this.shards.setMatrixAt(i, m);
    }
    this.shards.instanceMatrix.needsUpdate = true;
  }

  private onHit(i: number) {
    this.hitsDone = i + 1;
    const s = this.settings;
    const t = this.arrivals[i];
    this.hitTimes[i] = t;
    this.lastHitT = t;
    const isLast = i === this.count - 1;
    const c = this.waypoints[i];
    const chest = this.chests[i];

    // Ice-spike crown: a tall centre spike plus a ring of shorter ones, tilted outward.
    const up = new THREE.Vector3(0, 1, 0);
    for (let k = 0; k < SPIKES; k++) {
      const sp = this.spikes[i * SPIKES + k];
      const centre = k === 0;
      const a = (k / (SPIKES - 1)) * Math.PI * 2 + Math.random() * 0.4;
      const r = centre ? 0 : 0.8 + Math.random() * 0.5;
      sp.pos.set(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r);
      const tilt = centre ? 0 : 0.2 + Math.random() * 0.2;
      const dir = new THREE.Vector3(Math.sin(tilt) * Math.cos(a), Math.cos(tilt), Math.sin(tilt) * Math.sin(a));
      sp.quat.setFromUnitVectors(up, dir);
      sp.height = centre ? 3 : 1.5 + Math.random() * 0.9;
      sp.width = centre ? 1.5 : 0.9 + Math.random() * 0.4;
      sp.delay = centre ? 0 : 0.01 + k * 0.012;
    }

    this.spawnShards(chest, isLast ? 54 : 14, isLast ? 10 : 8, isLast ? 1.2 : 1);
    this.hitShake = isLast ? 0.5 : 0.18;

    const ctx = this.ctx;
    const target = ctx?.targets[i];
    if (ctx && target) {
      let damage = s.damage + s.damageStep * i;
      if (isLast) damage = Math.max(40, damage + 12);
      ctx.hit(target, { damage, knock: isLast ? 6 : 3, from: chest, color: '#8fd8ff' });
    }
  }
}

export const glacialRicochetStylizedModule: EffectModule = {
  label: 'glacial ricochet (stylized)',
  category: 'targeted',
  targeting: { mode: 'enemies', maxTargets: MAX_TARGETS },
  create: () => new GlacialRicochetStylized(),
  telegraphs(effect) {
    const e = effect as GlacialRicochetStylized;
    if (!e.ctx) return [];
    return e.waypoints.map((c, i) => ({
      shape: { kind: 'circle' as const, x: c.x, z: c.z, radius: 1.8 },
      start: 0.1,
      impact: e.arrivals[i],
    }));
  },
  bloom: { enabled: true, strength: 0.6, radius: 0.5, threshold: 0.82 },
  frameCamera(camera, controls, effect) {
    const e = effect as GlacialRicochetStylized;
    if (e.ctx) frameCast(camera, controls, e.ctx, 5);
  },
  buildGui(f, effect) {
    const g = effect as GlacialRicochetStylized;
    const s = g.settings;
    f.add(s, 'loop');
    f.add(s, 'chargeTime', 0.3, 2.5, 0.05).name('charge time');
    f.add(s, 'hopTime', 0.2, 1.2, 0.01).name('first hop time');
    f.add(s, 'hopSpeedup', 0.6, 1, 0.01).name('hop speed-up');
    f.add(s, 'orbSize', 0.4, 2.5, 0.05).name('orb size');
    f.add(s, 'damage', 1, 100, 1);
    f.add(s, 'damageStep', 0, 20, 1).name('damage per hop');
    f.addColor(s, 'color').onChange(() => g.applyStyle());
  },
};
