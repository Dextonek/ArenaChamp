import * as THREE from 'three';
import type { Emitter } from '../../emitter';
import { createSpearGeometry, smoothstep } from '../../effects/common';
import { frameCast, type CastContext } from '../../effects/targeting';
import type { Effect, EffectModule } from '../../effects/types';
import { CURVES, GpuParticles, PathData, Ribbon, SurfaceMesh, cv, gr } from '../../effects/stylized';
import { defaultStarbreakerLance, type StarbreakerLanceSettings } from './starbreakerLance';

/**
 * Starbreaker Lance, stylized (2026-11-30): the reference spell rebuilt with the stylized layers ported from VFX.LAB
 * (src/effects/stylized), as a side-by-side sample for the user. The same timeline, hits, telegraph and camera as
 * `starbreakerLance.ts` (which stays the reference the brief tells agents to copy); only the look changes:
 * - glow balls and flat rings become shader meshes whose noise burns away (sigil seals under caster and target, a
 *   charge orb, an impact dome, a star of spikes, two shockwaves, a light column, a dark scorch);
 * - the CPU emitters become GPU particles (charge motes that converge on the hand, star dust shed along the arc,
 *   streak sparks, glints, toon dust): every frame a pure function of time;
 * - the comet trail is a ribbon along the flight arc, its tail dissolving first, with a thin bright edge line.
 * Palette: ART_BIBLE §2 Frost / lily row (core #f4fbff, hot #bfe8ff, body #5ab8f0, accent #8a7cff, dark #0e1f3a).
 */
const AFTERMATH = 2.4;
const SHARDS = 36;

const FROST = { core: '#f4fbff', hot: '#bfe8ff', body: '#5ab8f0', accent: '#8a7cff', dark: '#0e1f3a' };

export class StarbreakerLanceStylized implements Effect {
  readonly group = new THREE.Group();
  readonly settings: StarbreakerLanceSettings;
  readonly emitters: Emitter[] = [];
  shake = 0;
  playing = false;

  ctx: CastContext | null = null;
  private time = 0;
  private impacted = false;

  private hand = new THREE.Vector3(0, 2.9, 14);
  private impactAt = new THREE.Vector3();
  private control = new THREE.Vector3();
  private path = new PathData();

  private lanceMat = new THREE.MeshStandardMaterial({
    color: 0x8fb6e0, metalness: 0.6, roughness: 0.3, emissive: 0x6ab8ff, emissiveIntensity: 0.8, transparent: true,
  });
  private lance = new THREE.Mesh(createSpearGeometry(), this.lanceMat);
  private shardMat = new THREE.MeshStandardMaterial({ color: 0x4a4650, roughness: 0.9, emissive: 0x6ab8ff, emissiveIntensity: 0 });
  private shards = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.22), this.shardMat, SHARDS);
  private shardState = Array.from({ length: SHARDS }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3() }));

  // --- Stylized layers (times are seconds after play; set in buildLayers from the settings). ---
  private casterSeal!: SurfaceMesh;
  private lockSeal!: SurfaceMesh;
  private handOrb!: SurfaceMesh;
  private flashDome!: SurfaceMesh;
  private spikes!: SurfaceMesh;
  private shock!: SurfaceMesh;
  private shock2!: SurfaceMesh;
  private column!: SurfaceMesh;
  private scorch!: SurfaceMesh;
  private trail!: Ribbon;
  private edge!: Ribbon;
  private motes!: GpuParticles;
  private dust!: GpuParticles;
  private sparks!: GpuParticles;
  private glints!: GpuParticles;
  private smoke!: GpuParticles;
  private meshes: SurfaceMesh[] = [];
  private ribbons: Ribbon[] = [];
  private particles: GpuParticles[] = [];

  constructor(settings: StarbreakerLanceSettings = defaultStarbreakerLance()) {
    this.settings = settings;
    this.shards.frustumCulled = false;
    this.group.add(this.lance, this.shards);
    this.buildLayers();
    this.reset();
  }

  get duration() { return this.settings.chargeTime + this.settings.flightTime + AFTERMATH; }
  get impactTime() { return this.settings.chargeTime + this.settings.flightTime; }

  private buildLayers() {
    const C = this.settings.chargeTime, F = this.settings.flightTime, I = C + F;
    const frost = gr(0, FROST.dark, 0.3, FROST.body, 0.72, FROST.hot, 1, FROST.core);

    // Anticipation: a sigil under the caster, a four-fold lock-on sigil closing on the target, an orb in the hand.
    this.casterSeal = new SurfaceMesh({
      prim: 'disc', start: 0, dur: C + 0.5, size: [2.8, 1, 2.8], sizeCurve: cv(0, 0.45, 0.6, 1, 1, 1.1),
      visCurve: cv(0, 1, 0.7, 1, 1, 0), spin: 60, noise: 'sigil', tile: [6, 1], scroll: [0, 0], fill: 0, soft: 0.08,
      cut: 0.1, core: 0, edgeBoost: 0, gradMap: 'life', grad: gr(FROST.body, FROST.hot), fadeV0: 0, fadeV1: 0, intensity: 0.8,
    });
    const lockDur = I - 0.1 + 0.7, f = (I - 0.1) / lockDur;
    this.lockSeal = new SurfaceMesh({
      prim: 'disc', start: 0.1, dur: lockDur, size: [4.2, 1, 4.2],
      sizeCurve: cv(0, 1, f * 0.8, 0.55, f, 0.5, f + 0.06, 0.72, 1, 0.78), visCurve: cv(0, 1, f, 1, 1, 0), spin: -45,
      noise: 'sigil', tile: [4, 1], scroll: [0, 0], fill: 0, soft: 0.08, cut: 0.1, core: 0, edgeBoost: 0, gradMap: 'life',
      grad: gr(FROST.body, FROST.hot, FROST.accent), fadeV0: 0, fadeV1: 0, intensity: 0.8,
    });
    this.handOrb = new SurfaceMesh({
      prim: 'sphere', start: 0, dur: C + 0.08, size: [0.5, 0.5, 0.5], sizeCurve: cv(0, 0.2, 0.9, 1, 1, 1.6),
      visCurve: cv(0, 1, 0.85, 1, 1, 0), noise: 'clouds', tile: [3, 2], scroll: [1.5, 0.4], fill: 0.75, cut: 0.15,
      fresnel: -0.45, fresPow: 1.5, core: 0.7, coreThr: 0.6, wobble: 0.08, wobTile: 3, wobSpeed: 3, gradMap: 'noise',
      grad: gr(FROST.body, FROST.hot, FROST.core), fadeV0: 0, fadeV1: 0, intensity: 1.1,
    });
    this.motes = new GpuParticles({
      start: 0, count: 170, emit: 'stream', dur: C * 0.85, life: [0.45, 0.8], shape: 'sphere', radius: 2.8, thickness: 0.35,
      speed: [0, 0], converge: 0.97, orbit: 4, dir: [0, 1, 0], sprite: 'star', size: [0.06, 0.15], soft: 0.04, halo: 0.4,
      spin: 2, grad: gr('#ffffff', FROST.hot, FROST.body), alphaCurve: cv(0, 0, 0.25, 1, 1, 1),
      sizeCurve: cv(0, 0.4, 0.6, 1, 1, 0.3), intensity: 1.1, seed: 3,
    });

    // Flight: a ribbon along the arc whose tail burns away first, a thin bright edge line, star dust shed behind.
    const trailDur = F + 0.45;
    this.trail = new Ribbon(this.path, {
      start: C, dur: trailDur, mode: 'travel', travel: F / trailDur, tailDelay: 0.22, pathEase: 'linear', len: 0.55,
      width: 0.8, face: 'camera', noise: 'flames', tile: [2.2, 1], scroll: [3, 0], distort: 0.35, tile2: [1.5, 1],
      scroll2: [1.2, 0.3], cut: 0.24, fill: 0.2, soft: 0.03, edgeBoost: 0.8, core: 0.45, coreThr: 0.78, gradMap: 'noise',
      grad: frost, sizeCurve: cv(0, 0.55, 0.08, 1, 1, 0), tailErode: 0.7, edgePow: 1.6, intensity: 1.0,
    });
    const edgeDur = F + 0.25;
    this.edge = new Ribbon(this.path, {
      start: C, dur: edgeDur, mode: 'travel', travel: F / edgeDur, tailDelay: 0.18, pathEase: 'linear', len: 0.35,
      width: 0.12, noise: 'none', fill: 1, cut: 0, core: 0.8, coreThr: 0.3, edgeBoost: 0, gradMap: 'life',
      grad: gr('#ffffff', FROST.hot), sizeCurve: cv(0, 0, 0.25, 1, 1, 0), visCurve: CURVES.fade, tailErode: 0, intensity: 1.2,
    });
    this.dust = new GpuParticles({
      start: C, count: 230, emit: 'stream', dur: F, emitMode: 'follow', pathEase: 'linear', life: [0.35, 0.8],
      speed: [0, 0], radial: [0.15, 0.9], drag: 2.2, turbAmp: 0.15, turbFreq: 1.4, sprite: 'star', size: [0.05, 0.14],
      soft: 0.04, halo: 0.45, spin: 2.5, grad: gr('#ffffff', FROST.hot, FROST.accent), sizeCurve: cv(0, 0, 0.15, 1, 1, 0),
      intensity: 1.0, seed: 5,
    });

    // Impact: a hot dome, a star of spikes, two shockwaves (the second in the accent), a column, a dark scorch,
    // sparks, glints and toon dust (the dark, normal-blended layer the bright burst reads against).
    this.flashDome = new SurfaceMesh({
      prim: 'dome', start: I, dur: 0.2, size: [1.3, 1.2, 1.3], sizeCurve: cv(0, 0.25, 0.25, 1, 1, 1.25),
      visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0, fresnel: -0.6, fresPow: 1.2, core: 0.25,
      coreThr: 0.5, edgeBoost: 0, gradMap: 'life', grad: gr(FROST.hot, FROST.body), fadeV0: 0, fadeV1: 0.2, intensity: 0.6,
    });
    this.spikes = new SurfaceMesh({
      prim: 'spikes', inner: 0.1, spikes: 34, seed: 4, start: I, dur: 0.3, size: [3.2, 3.2, 3.2],
      sizeCurve: cv(0, 0.1, 0.25, 0.9, 1, 1.1), visCurve: cv(0, 1, 0.3, 1, 1, 0), noise: 'none', fill: 1, cut: 0,
      core: 0.2, coreThr: 0.2, edgeBoost: 0, gradMap: 'v', grad: gr(FROST.core, FROST.hot, FROST.body), fadeV0: 0,
      fadeV1: 0.6, intensity: 0.6,
    });
    this.shock = new SurfaceMesh({
      prim: 'ring', inner: 0.8, start: I, dur: 0.6, size: [9, 1, 9], sizeCurve: cv(0, 0.05, 0.25, 0.7, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.9, 1, 0), tile: [14, 1], scroll: [0, 1.4], cut: 0.25, fill: 0.35, core: 0.2,
      edgeBoost: 1, gradMap: 'noise', grad: frost, intensity: 0.9,
    });
    this.shock2 = new SurfaceMesh({
      prim: 'ring', inner: 0.86, start: I + 0.12, dur: 0.9, size: [6.5, 1, 6.5], sizeCurve: cv(0, 0.1, 0.35, 0.75, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.85, 1, 0), noise: 'cells', tile: [18, 1], scroll: [0, 0.8], contrast: 1.5, cut: 0.22,
      fill: 0.3, core: 0.3, edgeBoost: 1, gradMap: 'noise', grad: gr('#221c5c', FROST.accent, FROST.hot), intensity: 0.8,
    });
    this.column = new SurfaceMesh({
      prim: 'cylinder', taper: 0.55, start: I + 0.04, dur: 1.1, size: [0.8, 9, 0.8], sizeCurve: cv(0, 0.4, 0.15, 1, 1, 1),
      visCurve: cv(0, 1, 0.3, 0.75, 1, 0), noise: 'clouds', tile: [10, 0.35], scroll: [0.2, 1.6], contrast: 1.6,
      cut: 0.38, fill: 0.05, soft: 0.05, bands: 3, twist: 0.6, gradMap: 'noise', grad: gr(FROST.body, FROST.hot, FROST.core),
      core: 0, edgeBoost: 0.4, fadeV0: 0.04, fadeV1: 0.9, intensity: 0.45,
    });
    this.scorch = new SurfaceMesh({
      prim: 'disc', start: I, dur: 2.2, size: [2.6, 1, 2.6], sizeCurve: cv(0, 0.4, 0.1, 1, 1, 1),
      visCurve: cv(0, 1, 0.6, 0.9, 1, 0), noise: 'clouds', tile: [6, 1.2], scroll: [0, 0], contrast: 1.8, cut: 0.32,
      fill: 0.1, soft: 0.08, core: 0, edgeBoost: 0, additive: 0, alpha: 0.7, gradMap: 'noise',
      grad: gr('#07090e', '#141a26', '#2a3242'), fadeV0: 0, fadeV1: 0.7, intensity: 1,
    });
    this.sparks = new GpuParticles({
      start: I, count: 180, emit: 'burst', burstSpread: 0.02, life: [0.35, 0.85], speed: [1, 5], dir: [0, 1, 0],
      spread: 65, radial: [3, 9], gravity: 9, drag: 1.6, size: [0.035, 0.09], stretch: 0.045, sprite: 'streak', core: 0.5,
      grad: gr('#ffffff', FROST.hot, FROST.body), sizeCurve: CURVES.down, intensity: 0.85, seed: 7,
    });
    this.glints = new GpuParticles({
      start: I + 0.05, count: 44, emit: 'burst', burstSpread: 0.3, life: [0.6, 1.3], shape: 'sphere', radius: 1.4,
      shapeScale: [1, 0.6, 1], speed: [0.1, 0.6], spread: 180, radial: [0.3, 1.6], drag: 2, size: [0.08, 0.2],
      sprite: 'star', soft: 0.04, halo: 0.5, flicker: 0.4, spin: 2, grad: gr('#ffffff', FROST.hot, FROST.accent),
      sizeCurve: CURVES.bell, intensity: 0.9, seed: 9,
    });
    this.smoke = new GpuParticles({
      start: I + 0.04, count: 40, emit: 'burst', burstSpread: 0.12, life: [1, 1.8], shape: 'sphere', radius: 0.8,
      speed: [0.2, 0.8], dir: [0, 1, 0], spread: 40, radial: [1, 3], drag: 1.8, size: [0.7, 1.4], sprite: 'smoke',
      soft: 0.02, dissolve: 0.9, shade: 0.45, additive: 0, grad: gr('#6c7890', '#2a3448', FROST.dark),
      alphaCurve: cv(0, 0.9, 0.6, 0.7, 1, 0), sizeCurve: cv(0, 0.3, 0.3, 1, 1, 1), intensity: 1, seed: 11,
    });

    this.meshes = [this.casterSeal, this.lockSeal, this.handOrb, this.flashDome, this.spikes, this.shock, this.shock2, this.column, this.scorch];
    this.ribbons = [this.trail, this.edge];
    this.particles = [this.motes, this.dust, this.sparks, this.glints, this.smoke];
    // Dark layers first so the light ones add over them.
    this.group.add(this.scorch.obj, this.smoke.obj);
    for (const m of this.meshes) if (m !== this.scorch) this.group.add(m.obj);
    for (const r of this.ribbons) this.group.add(r.obj);
    for (const p of this.particles) if (p !== this.smoke) this.group.add(p.obj);
  }

  applyStyle() {
    this.lanceMat.emissive.set(this.settings.color);
  }

  cast(ctx: CastContext) {
    this.ctx = ctx;
    const fwd = new THREE.Vector3(Math.sin(ctx.aim), 0, Math.cos(ctx.aim));
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    this.hand.copy(ctx.from).addScaledVector(right, 0.5).addScaledVector(fwd, 0.3).setY(2.9);
    const target = ctx.targetPos[0] ?? ctx.point;
    this.impactAt.copy(target).setY(0);
    this.control.copy(this.hand).lerp(this.impactAt, 0.5).setY(Math.max(this.hand.y, 1) + this.settings.arcHeight);
    // The flight arc as a path the trail, the dust and the lance all follow.
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) pts.push(this.bezier(i / 24, new THREE.Vector3()));
    this.path.set(pts);

    const c = this.impactAt, from = ctx.from;
    this.casterSeal.obj.position.set(from.x, 0.04, from.z);
    this.lockSeal.obj.position.set(c.x, 0.05, c.z);
    this.handOrb.obj.position.copy(this.hand);
    this.flashDome.obj.position.set(c.x, 0, c.z);
    this.spikes.obj.position.set(c.x, 1, c.z);
    this.shock.obj.position.set(c.x, 0.06, c.z);
    this.shock2.obj.position.set(c.x, 0.07, c.z);
    this.column.obj.position.set(c.x, 0, c.z);
    this.scorch.obj.position.set(c.x, 0.03, c.z);
    this.motes.emit(this.hand);
    this.dust.emit(new THREE.Vector3(), this.path);
    this.sparks.emit(new THREE.Vector3(c.x, 0.4, c.z));
    this.glints.emit(new THREE.Vector3(c.x, 1, c.z));
    this.smoke.emit(new THREE.Vector3(c.x, 0.5, c.z));
  }

  play() {
    this.reset();
    this.playing = true;
  }

  private reset() {
    this.time = 0;
    this.impacted = false;
    this.shake = 0;
    for (const s of this.shardState) s.p.set(0, -50, 0);
    this.layout(0);
  }

  update(dt: number) {
    if (!this.playing) return;
    this.time += dt;
    if (this.time >= this.duration) {
      if (this.settings.loop) { this.play(); return; }
      this.playing = false;
    }
    if (!this.impacted && this.time >= this.impactTime) this.onImpact();
    this.layout(dt);
  }

  private bezier(u: number, out: THREE.Vector3) {
    const a = this.hand, b = this.control, c = this.impactAt.clone().setY(1.1);
    const k = 1 - u;
    return out.set(
      k * k * a.x + 2 * k * u * b.x + u * u * c.x,
      k * k * a.y + 2 * k * u * b.y + u * u * c.y,
      k * k * a.z + 2 * k * u * b.z + u * u * c.z,
    );
  }

  private layout(dt: number) {
    const s = this.settings, t = this.time, after = t - this.impactTime;
    const fade = 1 - smoothstep((t - (this.duration - 0.8)) / 0.8);
    const cast = !!this.ctx;
    for (const m of this.meshes) if (cast) m.update(t); else m.hide();
    for (const r of this.ribbons) if (cast) r.update(t); else r.hide();
    for (const p of this.particles) if (cast) p.update(t); else p.hide();

    // The lance: held above the hand while it forms, then along the path, then standing in the crater.
    const charge = smoothstep(t / s.chargeTime);
    const released = t >= s.chargeTime;
    const p = new THREE.Vector3(), ahead = new THREE.Vector3();
    if (!released) {
      p.copy(this.hand).add(new THREE.Vector3(0, 0.6, 0));
      this.path.sample(0.06, ahead);
      this.lance.scale.setScalar(s.lanceSize * (0.3 + 0.7 * charge));
      this.lanceMat.opacity = smoothstep(t / (s.chargeTime * 0.5));
      this.shake = 0;
    } else if (!this.impacted) {
      const u = Math.min(1, (t - s.chargeTime) / s.flightTime);
      this.path.sample(u, p);
      this.path.sample(Math.min(1, u + 0.05), ahead);
      if (u > 0.95) ahead.copy(p).add(new THREE.Vector3().subVectors(p, this.path.sample(u - 0.05, new THREE.Vector3())));
      this.lance.scale.setScalar(s.lanceSize);
      this.lanceMat.opacity = 1;
      this.shake = 0.05;
    } else {
      p.copy(this.impactAt).add(new THREE.Vector3(0, 0.1, 0));
      ahead.copy(p).add(new THREE.Vector3(0.15, -1, 0.1));
      this.lanceMat.opacity = Math.exp(-Math.max(0, after - 0.8) * 2) * fade;
      this.shake = 0.65 * Math.exp(-after * 6);
    }
    this.lance.position.copy(p);
    const dir = ahead.sub(p);
    if (dir.lengthSq() > 1e-6) this.lance.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize());
    this.lance.visible = cast && this.lanceMat.opacity > 0.01;
    this.lanceMat.emissiveIntensity = this.impacted ? 0.4 + 2 * Math.exp(-after * 5) : 0.6 + 0.6 * charge;
    if (this.impacted) this.shardMat.emissiveIntensity = 0.9 * Math.exp(-after * 2);

    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    for (let i = 0; i < SHARDS; i++) {
      const sh = this.shardState[i];
      if (dt > 0 && sh.p.y > -10) {
        sh.v.y -= 22 * dt;
        sh.p.addScaledVector(sh.v, dt);
        if (sh.p.y < 0.1) { sh.p.y = 0.1; sh.v.set(0, 0, 0); sh.w.multiplyScalar(0); }
        sh.r.set(sh.r.x + sh.w.x * dt, sh.r.y + sh.w.y * dt, sh.r.z + sh.w.z * dt);
      }
      // Never a zero scale on a lit instance: NaN normals turn the whole bloomed frame black.
      m.compose(sh.p, q.setFromEuler(sh.r), sc.setScalar(Math.max(1e-4, (0.6 + (i % 5) * 0.25) * fade)));
      this.shards.setMatrixAt(i, m);
    }
    this.shards.instanceMatrix.needsUpdate = true;
  }

  private onImpact() {
    this.impacted = true;
    const c = this.impactAt;
    for (const sh of this.shardState) {
      const a = Math.random() * Math.PI * 2;
      const sp = 4 + Math.random() * 7;
      sh.p.set(c.x, 0.3, c.z);
      sh.v.set(Math.cos(a) * sp, 6 + Math.random() * 8, Math.sin(a) * sp);
      sh.w.set(Math.random() * 10, Math.random() * 10, Math.random() * 10);
    }
    const ctx = this.ctx;
    if (ctx) ctx.targets.forEach((e, i) => ctx.hit(e, { damage: i === 0 ? this.settings.damage : 15, knock: 7, from: c }));
  }
}

export const starbreakerLanceStylizedModule: EffectModule = {
  label: 'starbreaker lance (stylized)',
  category: 'targeted',
  targeting: { mode: 'enemy' },
  create: () => new StarbreakerLanceStylized(),
  telegraphs(effect) {
    const e = effect as StarbreakerLanceStylized;
    const c = e.ctx?.targetPos[0] ?? e.ctx?.point;
    if (!c) return [];
    return [{ shape: { kind: 'circle', x: c.x, z: c.z, radius: 2.6 }, start: 0.1, impact: e.impactTime }];
  },
  bloom: { enabled: true, strength: 0.6, radius: 0.5, threshold: 0.82 },
  frameCamera(camera, controls, effect) {
    const e = effect as StarbreakerLanceStylized;
    if (e.ctx) frameCast(camera, controls, e.ctx, e.settings.arcHeight + 4);
  },
  buildGui(f, effect) {
    const l = effect as StarbreakerLanceStylized;
    const s = l.settings;
    f.add(s, 'loop');
    f.add(s, 'damage', 1, 150, 1);
    f.addColor(s, 'color').onChange(() => l.applyStyle());
  },
};
