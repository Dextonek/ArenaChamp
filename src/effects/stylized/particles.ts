/*! Stylized layers: GPU particles ported from VFX.LAB (MIT, Copyright (c) 2026 Spellbound Labs). */
import * as THREE from 'three';
import { Ramp, clamp, cv, ease, fxMaterial, gr, lerp, rng, type Curve, type EaseName, type Gradient } from './core';
import { G_NOISE, G_PATH } from './glsl';
import { PathData } from './path';

/** Sprite shapes, drawn as distance fields in the shader (no textures). 'square' fills the quad. */
export const SPRITES = ['glow', 'disc', 'ring', 'star', 'streak', 'smoke', 'flame', 'diamond', 'shard', 'cross', 'crescent', 'square', 'fill', 'heart', 'drop', 'vein', 'bang', 'spiral'] as const;
export type Sprite = typeof SPRITES[number];

const P_VS = /* glsl */ `
attribute vec3 aPos; attribute vec3 aVel; attribute vec3 aEmit; attribute vec3 aPath; attribute vec2 aBL; attribute vec4 aSeed;
uniform sampler2D uRamp;
uniform float uTime,uLoop,uDur,uGravity,uDrag,uOrbit,uConverge,uTurbAmp,uTurbFreq,uTurbSpeed,uStretch,uSpin,uRotRand,uPathTravel;
uniform int uMotion; uniform vec2 uSize; uniform vec3 uAxis;
varying vec2 vUv; varying float vT; varying vec4 vSeed;
${G_PATH}
vec3 rotAx(vec3 v,vec3 k,float a){ float c=cos(a),s=sin(a); return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c); }
vec3 sn3(vec3 p){ return vec3(sin(p.y*1.3+sin(p.z*1.7))+sin(p.z*2.1+p.x),sin(p.z*1.1+sin(p.x*1.9))+sin(p.x*2.3+p.y),sin(p.x*1.5+sin(p.y*1.3))+sin(p.y*1.9+p.z))*.5; }
vec3 ppos(float age,float life){
  float t=age/life; vec3 p; float k=uDrag;
  float e=k>1e-3 ? (1.-exp(-k*age))/k : age;
  if(uMotion==1){
    vec3 P,Tn,Nn; pathAt(aPath.x+uPathTravel*t,P,Tn,Nn); vec3 B=cross(Tn,Nn);
    float ang=aPath.z+uOrbit*age; float r=aPath.y*(1.-uConverge*t);
    p=P+(Nn*cos(ang)+B*sin(ang))*r+aVel*e;
  } else {
    vec3 d=aPos-aEmit+aVel*e;
    if(uOrbit!=0.) d=rotAx(d,uAxis,uOrbit*age);
    d*=(1.-uConverge*t);
    p=aEmit+d;
  }
  float ge=k>1e-3 ? (age-e)/k : .5*age*age;
  p.y-=uGravity*ge;
  if(uTurbAmp>0.) p+=sn3(aPos*uTurbFreq+aSeed.xyz*6.28+age*uTurbSpeed)*uTurbAmp*smoothstep(0.,.35,t);
  return p;
}
void main(){
  float birth=aBL.x, life=aBL.y;
  float age=uLoop>.5 ? mod(uTime-birth,uDur) : uTime-birth;
  vSeed=aSeed; vUv=position.xy; vT=0.;
  if(age<0.||age>life){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float t=age/life; vT=t;
  vec3 p=ppos(age,life);
  vec4 mv=viewMatrix*vec4(p,1.);
  float size=mix(uSize.x,uSize.y,aSeed.x)*texture2D(uRamp,vec2(t,.75)).r;
  vec2 q=position.xy; vec2 ax=vec2(1.,0.),ay=vec2(0.,1.); float sx=1.; bool st=false;
  if(uStretch>0.){
    vec3 p0=ppos(max(age-.02,0.),life); vec3 dv=(viewMatrix*vec4(p-p0,0.)).xyz/.02; float sp=length(dv.xy);
    if(sp>1e-4){ ax=dv.xy/sp; ay=vec2(-ax.y,ax.x); sx=1.+uStretch*sp/max(size,1e-4); st=true; }
  }
  if(!st){ float a=aSeed.y*6.2832*uRotRand+uSpin*age*(aSeed.z>.5?1.:-1.); ax=vec2(cos(a),sin(a)); ay=vec2(-ax.y,ax.x); }
  mv.xy+=(ax*q.x*sx+ay*q.y)*size;
  gl_Position=projectionMatrix*mv;
}`;
const P_FS = /* glsl */ `
uniform sampler2D uRamp; uniform int uShape;
uniform float uSoft,uHalo,uDissolve,uCore,uIntensity,uAdditive,uHueVar,uFlicker,uTime,uAlpha,uShade;
varying vec2 vUv; varying float vT; varying vec4 vSeed;
${G_NOISE}
vec3 hueRot(vec3 c,float a){ const vec3 k=vec3(.57735); float ca=cos(a),sa=sin(a); return c*ca+cross(k,c)*sa+k*dot(k,c)*(1.-ca); }
void main(){
  vec2 p=vUv; float r=length(p); float d; float a;
  if(uShape==0) d=r-.45;
  else if(uShape==1) d=r-.8;
  else if(uShape==2) d=abs(r-.72)-.1;
  else if(uShape==3) d=(sqrt(abs(p.x))+sqrt(abs(p.y))-.92)*.6;
  else if(uShape==4){ float w=.26*pow(clamp((p.x+1.)/1.75,0.,1.),1.4); d=max(abs(p.y)-w,(p.x-.75)*.8+abs(p.y)*.6-.1); }
  else if(uShape==5){ float nz=fbmP(p*1.4+vSeed.xy*17.+vec2(0.,-vT*.5),64.); d=r-.72+(nz-.5)*.6; }
  else if(uShape==6){ vec2 f=vec2(p.x*(1.+(p.y+1.)*.6),p.y*.9+.12); float nz=fbmP(vec2(p.x*2.,p.y*1.5-vT*2.)+vSeed.xy*9.,64.); d=length(f)-.7+(nz-.5)*.5; }
  else if(uShape==7) d=(abs(p.x)*1.7+abs(p.y)-.86)*.55;
  else if(uShape==8) d=max(max(dot(p,vec2(.9,.44))-.34,dot(p,vec2(-.75,.66))-.3),-p.y*.9-p.x*.25-.5);
  else if(uShape==9) d=min(max(abs(p.x)-.17,abs(p.y)-.85),max(abs(p.y)-.17,abs(p.x)-.85));
  else if(uShape==10) d=max(r-.86,.72-length(p-vec2(.38,0.)));
  else if(uShape==12) d=-.5;
  else if(uShape==13){ vec2 q=vec2(abs(p.x),p.y+.8)/1.6; float dd; if(q.y+q.x>1.) dd=length(q-vec2(.25,.75))-.35355; else { vec2 a2=q-vec2(0.,1.), b2=q-.5*max(q.x+q.y,0.); dd=sqrt(min(dot(a2,a2),dot(b2,b2)))*sign(q.x-q.y); } d=dd*1.6; }
  else if(uShape==14) d=p.y<-.3 ? length(p+vec2(0.,.3))-.45 : max(abs(p.x)-.45*(1.-(p.y+.3)/1.15),p.y-.85);
  else if(uShape==15){ vec2 q=abs(p); d=max(abs(length(q-vec2(.8))-.55)-.11,max(q.x-.8,q.y-.8)); }
  else if(uShape==16){ float w=.12+.11*clamp((p.y+.3)/1.15,0.,1.); d=min(max(abs(p.x)-w,abs(p.y-.28)-.58),length(p-vec2(0.,-.68))-.17); }
  else if(uShape==17){ float s2=r*2.4-atan(p.y,p.x)/6.28318; d=max((abs(fract(s2)-.5)-.2)*.32,r-.88); }
  else d=max(abs(p.x),abs(p.y))-.7;
  if(uShape==0) a=exp(-r*r*mix(9.,3.,uSoft))*(1.-smoothstep(.7,1.,r));
  else a=1.-smoothstep(-uSoft*.5-.012,uSoft*.5+.012,d);
  float box=1.-smoothstep(.72,1.,max(abs(p.x),abs(p.y)));
  a=clamp(a+uHalo*exp(-max(d,0.)*5.)*box*(1.-a)*.75,0.,1.);
  if(uDissolve>0.){ float n2=fbmP(p*2.2+vSeed.zw*23.,64.); float e=uDissolve*vT*1.1; a*=smoothstep(e-.06,e+.06,n2*.85+.15); }
  vec4 g=texture2D(uRamp,vec2(clamp(vT,.01,.99),.25));
  vec3 col=g.rgb;
  if(uHueVar>0.) col=max(hueRot(col,(vSeed.w-.5)*uHueVar*6.2832),0.);
  if(uShade>0.){ float sh=smoothstep(-.06,.06,dot(p,vec2(-.45,.6))+(fbmP(p*1.8+vSeed.xy*31.,64.)-.5)*.7+.12); col*=mix(1.-uShade,1.,sh); }
  float core=1.-smoothstep(-.03,.03,d+.38);
  col=mix(col,vec3(1.),core*uCore);
  a*=1.-uFlicker*step(.5,fract(vSeed.z*13.+uTime*17.));
  a*=g.a*uAlpha;
  if(a<.002) discard;
  gl_FragColor=vec4(col*uIntensity*a,a*(1.-uAdditive));
}`;

export interface ParticleOptions {
  /** Seconds after the effect's start. */
  start: number;
  count: number;
  /** 'stream': births spread over `dur`; 'burst': all within `burstSpread` seconds. */
  emit: 'stream' | 'burst';
  dur: number;
  burstSpread: number;
  loop: boolean;
  life: [number, number];
  seed: number;
  /** With a path: 'follow' emits at a point that moves along it over `dur` (pathEase); 'along' anywhere on it. */
  emitMode: 'follow' | 'along';
  /** With a path: 'path' keeps each particle riding the path (orbit/converge around it). */
  motion: 'free' | 'path';
  pathTravel: number;
  pathFrom: number;
  pathTo: number;
  pathEase: EaseName;
  /** Emission volume around the origin. */
  shape: 'point' | 'sphere' | 'ring' | 'box' | 'line';
  radius: number;
  /** 0..1: 1 fills the volume, smaller keeps to its shell. */
  thickness: number;
  shapeScale: [number, number, number];
  /** Initial speed along `dir` within `spread` degrees, plus `radial` speed out from the origin. */
  speed: [number, number];
  dir: [number, number, number];
  spread: number;
  radial: [number, number];
  gravity: number;
  drag: number;
  /** Radians per second about `dir` (free) or about the path (path motion). */
  orbit: number;
  /** 0..1: pulled back to the origin over the life (charge-ups). */
  converge: number;
  turbAmp: number;
  turbFreq: number;
  turbSpeed: number;
  /** World size range. */
  size: [number, number];
  /** Stretches the sprite along its screen velocity (streaks). */
  stretch: number;
  rotRand: number;
  spin: number;
  sprite: Sprite;
  soft: number;
  halo: number;
  core: number;
  dissolve: number;
  /** Toon shading across the sprite (smoke puffs). */
  shade: number;
  hueVar: number;
  flicker: number;
  grad: Gradient;
  alphaCurve: Curve;
  sizeCurve: Curve;
  intensity: number;
  additive: number;
  alpha: number;
}

export const PARTICLE_DEFAULTS: ParticleOptions = {
  start: 0, count: 240, emit: 'stream', dur: 1, burstSpread: 0, loop: false, life: [0.6, 1.2], seed: 1,
  emitMode: 'follow', motion: 'free', pathTravel: 0.3, pathFrom: 0, pathTo: 1, pathEase: 'linear',
  shape: 'point', radius: 0.3, thickness: 1, shapeScale: [1, 1, 1],
  speed: [1, 2.2], dir: [0, 1, 0], spread: 25, radial: [0, 0],
  gravity: 0, drag: 0, orbit: 0, converge: 0, turbAmp: 0, turbFreq: 1, turbSpeed: 0.6,
  size: [0.06, 0.14], stretch: 0, rotRand: 1, spin: 0,
  sprite: 'glow', soft: 0.15, halo: 0, core: 0, dissolve: 0, shade: 0, hueVar: 0, flicker: 0,
  grad: gr('#ffffff', '#59e0ff', '#2a5bff'), alphaCurve: cv(0, 1, 0.7, 1, 1, 0), sizeCurve: cv(0, 0.2, 0.2, 1, 1, 0.3),
  intensity: 1, additive: 1, alpha: 1,
};

const nullPath = () => new PathData();

/**
 * Particles whose every frame is a pure function of time: emit() lays out each particle's birth, life, origin and
 * velocity once (seeded, so the same every cast), and the vertex shader computes where it is at any moment. Nothing
 * runs per particle on the CPU, and scrubbing the timeline back and forth shows exactly the same frames.
 * Instanced camera-facing quads in world units: not an Emitter, so leave it out of `effect.emitters`.
 */
export class GpuParticles {
  readonly o: ParticleOptions;
  readonly ramp = new Ramp();
  readonly mat: THREE.ShaderMaterial;
  readonly obj: THREE.Mesh;
  private count = -1;
  private attrs!: Record<string, THREE.InstancedBufferAttribute>;
  private ownPath: PathData | null = null;

  constructor(opts: Partial<ParticleOptions>) {
    this.o = { ...PARTICLE_DEFAULTS, ...opts };
    this.mat = fxMaterial({
      vertexShader: P_VS, fragmentShader: P_FS,
      uniforms: {
        uPathTex: { value: null }, uClosed: { value: 0 }, uRamp: { value: this.ramp.tex },
        uTime: { value: -1e3 }, uLoop: { value: 0 }, uDur: { value: 1 }, uGravity: { value: 0 }, uDrag: { value: 0 }, uOrbit: { value: 0 },
        uConverge: { value: 0 }, uTurbAmp: { value: 0 }, uTurbFreq: { value: 1 }, uTurbSpeed: { value: 0 }, uStretch: { value: 0 },
        uSpin: { value: 0 }, uRotRand: { value: 1 }, uPathTravel: { value: 0 }, uMotion: { value: 0 },
        uSize: { value: new THREE.Vector2(0.1, 0.2) }, uAxis: { value: new THREE.Vector3(0, 1, 0) },
        uShape: { value: 0 }, uSoft: { value: 0.1 }, uHalo: { value: 0 }, uDissolve: { value: 0 }, uCore: { value: 0 },
        uIntensity: { value: 1 }, uAdditive: { value: 1 }, uHueVar: { value: 0 }, uFlicker: { value: 0 }, uAlpha: { value: 1 },
        uShade: { value: 0 },
      },
    });
    this.obj = new THREE.Mesh(new THREE.BufferGeometry(), this.mat);
    this.obj.frustumCulled = false;
    this.obj.visible = false;
    // The buffers of the final kind from the start: a fight's warm-up then compiles the shader the first cast draws with (on an
    // empty geometry it was built again at the first cast, mid-fight). The fallback path too: three draws a random number for
    // every texture it makes, and one made mid-fight moved the fight's dice (the perf scenes' prints, 2026-12-01).
    this.alloc(clamp(Math.round(this.o.count), 1, 40000));
    this.ownPath = nullPath();
  }

  private alloc(n: number) {
    this.obj.geometry.dispose();
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const A = (name: string, size: number) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size);
      g.setAttribute(name, a);
      return a;
    };
    this.attrs = { pos: A('aPos', 3), vel: A('aVel', 3), emit: A('aEmit', 3), path: A('aPath', 3), bl: A('aBL', 2), seed: A('aSeed', 4) };
    g.instanceCount = n;
    this.obj.geometry = g;
    this.count = n;
  }

  /**
   * Lays out the particles from `origin` (world), or along `path` when given (origin then offsets it).
   * Call in cast(): every cast gets the same seeded pattern at the new place.
   */
  emit(origin: THREE.Vector3, path?: PathData) {
    const l = this.o, u = this.mat.uniforms;
    const n = clamp(Math.round(l.count), 1, 40000);
    if (n !== this.count) this.alloc(n);
    this.ramp.bake(l);
    const R = rng((l.seed | 0) * 7919 + 13);
    const a = this.attrs;
    const pos = a.pos.array as Float32Array, vel = a.vel.array as Float32Array, em = a.emit.array as Float32Array;
    const pa = a.path.array as Float32Array, bl = a.bl.array as Float32Array, sd = a.seed.array as Float32Array;
    const P = new THREE.Vector3(), Tn = new THREE.Vector3(0, 1, 0), Nn = new THREE.Vector3(1, 0, 0), B = new THREE.Vector3(0, 0, 1);
    const L = new THREE.Vector3(), V = new THREE.Vector3(), O = new THREE.Vector3(), D = new THREE.Vector3();
    const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    const dir = new THREE.Vector3(...l.dir);
    if (dir.lengthSq() < 1e-6) dir.set(0, 1, 0);
    dir.normalize();
    e1.set(1, 0, 0);
    if (Math.abs(dir.x) > 0.9) e1.set(0, 0, 1);
    e1.addScaledVector(dir, -e1.dot(dir)).normalize();
    e2.crossVectors(dir, e1);
    const cosMax = Math.cos((clamp(l.spread, 0, 180) * Math.PI) / 180);
    const burst = l.emit === 'burst', dur = Math.max(1e-4, l.dur), inner = 1 - clamp(l.thickness, 0, 1);
    for (let i = 0; i < n; i++) {
      const birth = burst ? R() * l.burstSpread : ((i + R()) / n) * dur;
      const life = Math.max(0.02, lerp(l.life[0], l.life[1], R()));
      let uu = 0;
      P.copy(origin);
      if (path) {
        uu = l.emitMode === 'along' ? lerp(l.pathFrom, l.pathTo, R()) : lerp(l.pathFrom, l.pathTo, ease(l.pathEase, birth / dur));
        path.sample(uu, P, Tn, Nn);
        P.add(origin);
        B.crossVectors(Tn, Nn);
      }
      const r1 = R(), r2 = R(), r3 = R();
      switch (l.shape) {
        case 'sphere': {
          const z = r1 * 2 - 1, ph = r2 * 6.2832, s = Math.sqrt(1 - z * z), rr = Math.cbrt(lerp(inner * inner * inner, 1, r3));
          L.set(s * Math.cos(ph) * rr, z * rr, s * Math.sin(ph) * rr);
          break;
        }
        case 'ring': { const ph = r1 * 6.2832, rr = Math.sqrt(lerp(inner * inner, 1, r2)); L.set(Math.cos(ph) * rr, 0, Math.sin(ph) * rr); break; }
        case 'box': L.set(r1 * 2 - 1, r2 * 2 - 1, r3 * 2 - 1); break;
        case 'line': L.set(r1 * 2 - 1, 0, 0); break;
        default: L.set(0, 0, 0);
      }
      L.x *= l.radius * l.shapeScale[0]; L.y *= l.radius * l.shapeScale[1]; L.z *= l.radius * l.shapeScale[2];
      if (L.lengthSq() > 1e-8) O.copy(L).normalize(); else {
        const z = R() * 2 - 1, ph = R() * 6.2832, s = Math.sqrt(1 - z * z);
        O.set(s * Math.cos(ph), z, s * Math.sin(ph));
      }
      const ct = lerp(cosMax, 1, R()), st = Math.sqrt(Math.max(0, 1 - ct * ct)), ph2 = R() * 6.2832;
      D.copy(dir).multiplyScalar(ct).addScaledVector(e1, st * Math.cos(ph2)).addScaledVector(e2, st * Math.sin(ph2));
      V.copy(O).multiplyScalar(lerp(l.radial[0], l.radial[1], R())).addScaledVector(D, lerp(l.speed[0], l.speed[1], R()));
      const rad = Math.hypot(L.x, L.z), ang = Math.atan2(L.z, L.x);
      const j = i * 3;
      em[j] = P.x; em[j + 1] = P.y; em[j + 2] = P.z;
      pos[j] = P.x + L.x; pos[j + 1] = P.y + L.y; pos[j + 2] = P.z + L.z;
      vel[j] = V.x; vel[j + 1] = V.y; vel[j + 2] = V.z;
      pa[j] = uu; pa[j + 1] = rad; pa[j + 2] = ang;
      bl[i * 2] = birth; bl[i * 2 + 1] = life;
      sd[i * 4] = R(); sd[i * 4 + 1] = R(); sd[i * 4 + 2] = R(); sd[i * 4 + 3] = R();
    }
    for (const k in a) a[k].needsUpdate = true;
    if (!path) path = this.ownPath ??= nullPath();
    u.uPathTex.value = path.tex; u.uClosed.value = path.closed ? 1 : 0;
    u.uMotion.value = l.motion === 'path' && path !== this.ownPath ? 1 : 0;
    u.uPathTravel.value = l.pathTravel;
    u.uLoop.value = l.loop && !burst ? 1 : 0; u.uDur.value = dur;
    u.uGravity.value = l.gravity; u.uDrag.value = l.drag; u.uOrbit.value = l.orbit; u.uConverge.value = l.converge;
    u.uTurbAmp.value = l.turbAmp; u.uTurbFreq.value = l.turbFreq; u.uTurbSpeed.value = l.turbSpeed;
    u.uStretch.value = l.stretch; u.uSpin.value = l.spin; u.uRotRand.value = l.rotRand;
    u.uSize.value.set(l.size[0], l.size[1]);
    u.uAxis.value.copy(dir);
    u.uShape.value = Math.max(0, SPRITES.indexOf(l.sprite)); u.uSoft.value = l.soft; u.uHalo.value = l.halo;
    u.uDissolve.value = l.dissolve; u.uCore.value = l.core; u.uIntensity.value = l.intensity; u.uAdditive.value = l.additive;
    u.uHueVar.value = l.hueVar; u.uFlicker.value = l.flicker; u.uAlpha.value = l.alpha; u.uShade.value = l.shade;
  }

  /** `time`: seconds since the effect started. */
  update(time: number) {
    if (this.count < 0) { this.obj.visible = false; return; }
    const l = this.o, t = time - l.start;
    this.mat.uniforms.uTime.value = t;
    const end = (l.emit === 'burst' ? l.burstSpread : l.dur) + l.life[1];
    this.obj.visible = (l.loop && l.emit !== 'burst') || (t >= 0 && t <= end);
  }

  hide() { this.obj.visible = false; }

  dispose() { this.obj.geometry.dispose(); this.mat.dispose(); this.ramp.dispose(); this.ownPath?.dispose(); }
}
