/*! Stylized layers: path ribbons ported from VFX.LAB (MIT, Copyright (c) 2026 Spellbound Labs). */
import * as THREE from 'three';
import { Ramp, clamp, cv, ease, fxMaterial, gr, lerp, type Curve, type EaseName } from './core';
import { G_PATH, G_SURF } from './glsl';
import { PathData } from './path';
import { SURF_DEFAULTS, applySurf, surfUniforms, type SurfaceLook } from './surface';

const R_SEG = 160, R_MAXSTRANDS = 24, FACES = ['camera', 'flat', 'upright'] as const;

const R_VS = /* glsl */ `
attribute float aS; attribute float aSide; attribute float aStrand;
uniform sampler2D uRamp;
uniform float uHead,uTail,uFrom,uTo,uLen,uWidth,uTime,uStrands,uHelixR,uHelixTurns,uHelixSpin,uJitAmp,uJitFreq,uJitRate,uPin,uStrandVar;
uniform int uFace;
varying vec2 vUv; varying float vU; varying float vStrand;
${G_PATH}
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(fract(sin(i*127.1)*43758.5453),fract(sin((i+1.)*127.1)*43758.5453),f); }
vec3 rpos(float u,float un){
  vec3 P,Tn,Nn; pathAt(u,P,Tn,Nn); vec3 B=normalize(cross(Tn,Nn));
  float env=mix(1.,sin(3.14159*clamp(un,0.,1.)),uPin);
  if(uHelixR>0.){ float ph=aStrand/uStrands*6.28318+un*uHelixTurns*6.28318+uTime*uHelixSpin; P+=(Nn*cos(ph)+B*sin(ph))*uHelixR*env; }
  if(uJitAmp>0.){
    float st=(uJitRate>0. ? floor(uTime*uJitRate) : 0.)*17.3+aStrand*31.7; float x=un*uJitFreq;
    vec2 j=vec2(n1(x+st)+.5*n1(x*2.3+st+5.)+.25*n1(x*5.1+st+9.),n1(x+st+50.)+.5*n1(x*2.3+st+55.)+.25*n1(x*5.1+st+59.))/1.75-.5;
    P+=(Nn*j.x+B*j.y)*2.*uJitAmp*env*(1.+aStrand*.25);
  }
  return P;
}
void main(){
  float hi=min(uHead,uTo), lo=max(max(uHead-uLen,uTail),uFrom);
  vUv=vec2(aS,aSide*.5+.5); vStrand=aStrand; vU=0.;
  if(hi<=lo+1e-5){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float u=mix(hi,lo,aS); float span=max(1e-5,uTo-uFrom); float un=(u-uFrom)/span; vU=un;
  float sg=(uClosed<.5 && u+.004>1.) ? -1. : 1.;
  vec3 P=rpos(u,un); vec3 P2=rpos(u+sg*.004,un+sg*.004/span);
  vec3 Tg=(P2-P)*sg; float tl=length(Tg);
  vec3 Pp,Tp,Np; pathAt(u,Pp,Tp,Np);
  Tg=tl>1e-6 ? Tg/tl : Tp;
  vec3 wp=P; vec3 side;
  if(uFace==0) side=cross(Tg,cameraPosition-wp); else if(uFace==1) side=cross(Tg,Np); else side=Np-Tg*dot(Np,Tg);
  float sl=length(side); side=sl>1e-6 ? side/sl : vec3(1.,0.,0.);
  float w=uWidth*texture2D(uRamp,vec2(aS,.75)).r*(1.-uStrandVar*fract(aStrand*.618+.31));
  wp+=side*aSide*w*.5;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
const R_FS = /* glsl */ `
uniform float uEdgePow,uBias,uTailErode,uAnchor;
varying vec2 vUv; varying float vU; varying float vStrand;
${G_SURF}
void main(){
  float y=pow(clamp(vUv.y,0.,1.),exp2(uBias*1.6));
  float across=1.-pow(abs(y*2.-1.),uEdgePow);
  vec2 uv=vec2(mix(vUv.x,vU,uAnchor)+vStrand*.37,vUv.y);
  float dissolve=1.-texture2D(uRamp,vec2(clamp(uT,.01,.99),.75)).g*(1.-uTailErode*vUv.x);
  gl_FragColor=stylize(uv,across,dissolve,vUv.x);
}`;

export interface RibbonOptions extends SurfaceLook {
  start: number;
  dur: number;
  /** 'travel': the head runs along the path and the tail follows; 'full': the whole span at once (beams, bolts). */
  mode: 'travel' | 'full';
  /** travel: fraction of `dur` the head takes from pathFrom to pathTo. */
  travel: number;
  /** travel: fraction of `dur` the tail waits before it follows (>= 1: the tail stays at the start). */
  tailDelay: number;
  pathEase: EaseName;
  pathFrom: number;
  pathTo: number;
  /** Longest stretch of path shown, in path units 0..1. */
  len: number;
  width: number;
  /** Width along the ribbon, head (0) to tail (1). Ramp row 1, so 0..1. */
  sizeCurve: Curve;
  face: typeof FACES[number];
  /** Several strands (helix threads, branching bolts). The art bible warns against equal strands as a body. */
  strands: number;
  strandVar: number;
  helixR: number;
  helixTurns: number;
  helixSpin: number;
  /** Lightning: jitter amplitude, frequency along the path, rerolls per second. */
  jitAmp: number;
  jitFreq: number;
  jitRate: number;
  /** 0..1 pins the jitter/helix to zero at both ends. */
  pin: number;
  /** Pattern fixed to the path instead of to the ribbon (a trail that stays where it was drawn). */
  anchor: boolean;
  edgePow: number;
  bias: number;
  /** The tail dissolves before the head. */
  tailErode: number;
}

export const RIBBON_DEFAULTS: RibbonOptions = {
  ...SURF_DEFAULTS,
  start: 0, dur: 1, mode: 'travel', travel: 0.6, tailDelay: 0.3, pathEase: 'inOut', pathFrom: 0, pathTo: 1,
  len: 4, width: 0.45, sizeCurve: cv(0, 0.9, 0.15, 1, 1, 0), face: 'camera',
  strands: 1, strandVar: 0, helixR: 0, helixTurns: 3, helixSpin: 0, jitAmp: 0, jitFreq: 7, jitRate: 18, pin: 0,
  anchor: false, edgePow: 2, bias: 0, tailErode: 0.5,
  noise: 'flames', tile: [2, 1], scroll: [2, 0], cut: 0.2, fill: 0.3, core: 0.6, edgeBoost: 0.8, gradMap: 'noise',
  grad: gr('#2a2bd6', '#3d8bff', '#9ff3ff', '#ffffff'),
};

let protoGeo: THREE.InstancedBufferGeometry | null = null;
function ribbonGeometry() {
  if (protoGeo) return protoGeo.clone();
  const g = new THREE.InstancedBufferGeometry(), nV = (R_SEG + 1) * 2;
  const s = new Float32Array(nV), side = new Float32Array(nV), idx: number[] = [];
  for (let i = 0; i <= R_SEG; i++) { s[i * 2] = s[i * 2 + 1] = i / R_SEG; side[i * 2] = -1; side[i * 2 + 1] = 1; }
  for (let i = 0; i < R_SEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nV * 3), 3));
  g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  g.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
  const st = new Float32Array(R_MAXSTRANDS);
  for (let i = 0; i < R_MAXSTRANDS; i++) st[i] = i;
  g.setAttribute('aStrand', new THREE.InstancedBufferAttribute(st, 1));
  g.setIndex(idx);
  protoGeo = g;
  return g.clone();
}

/** A stylized ribbon along a PathData: trails, slashes, beams, lightning. Positions come from the path (world). */
export class Ribbon {
  readonly o: RibbonOptions;
  readonly ramp = new Ramp();
  readonly mat: THREE.ShaderMaterial;
  readonly obj: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;

  constructor(public path: PathData, opts: Partial<RibbonOptions>) {
    this.o = { ...RIBBON_DEFAULTS, ...opts };
    const u = surfUniforms();
    u.uRamp.value = this.ramp.tex;
    Object.assign(u, {
      uPathTex: { value: path.tex }, uClosed: { value: 0 }, uHead: { value: 0 }, uTail: { value: 0 }, uFrom: { value: 0 },
      uTo: { value: 1 }, uLen: { value: 1 }, uWidth: { value: 0.3 }, uStrands: { value: 1 }, uHelixR: { value: 0 },
      uHelixTurns: { value: 0 }, uHelixSpin: { value: 0 }, uJitAmp: { value: 0 }, uJitFreq: { value: 6 }, uJitRate: { value: 0 },
      uPin: { value: 0 }, uStrandVar: { value: 0 }, uFace: { value: 0 }, uEdgePow: { value: 2 }, uBias: { value: 0 },
      uTailErode: { value: 0 }, uAnchor: { value: 0 },
    });
    this.mat = fxMaterial({ vertexShader: R_VS, fragmentShader: R_FS, uniforms: u });
    this.obj = new THREE.Mesh(ribbonGeometry(), this.mat);
    this.obj.frustumCulled = false;
    this.obj.visible = false;
    this.sync();
  }

  sync() {
    const o = this.o, u = this.mat.uniforms;
    this.ramp.bake(o);
    applySurf(u, o, false);
    u.uPathTex.value = this.path.tex; u.uClosed.value = this.path.closed ? 1 : 0;
    u.uFrom.value = Math.min(o.pathFrom, o.pathTo); u.uTo.value = Math.max(o.pathFrom, o.pathTo);
    u.uLen.value = o.len; u.uWidth.value = o.width;
    const n = clamp(Math.round(o.strands), 1, R_MAXSTRANDS);
    u.uStrands.value = n;
    this.obj.geometry.instanceCount = n;
    u.uHelixR.value = o.helixR; u.uHelixTurns.value = o.helixTurns; u.uHelixSpin.value = o.helixSpin;
    u.uJitAmp.value = o.jitAmp; u.uJitFreq.value = o.jitFreq; u.uJitRate.value = o.jitRate; u.uPin.value = o.pin;
    u.uStrandVar.value = o.strandVar; u.uFace.value = Math.max(0, FACES.indexOf(o.face));
    u.uEdgePow.value = Math.max(0.2, o.edgePow); u.uBias.value = o.bias; u.uTailErode.value = o.tailErode;
    u.uAnchor.value = o.anchor ? 1 : 0;
  }

  update(time: number): number {
    const o = this.o, t = time - o.start, u = this.mat.uniforms;
    const on = t >= 0 && t <= o.dur;
    this.obj.visible = on;
    if (!on) return -1;
    const tn = clamp(t / Math.max(1e-4, o.dur), 0, 1);
    u.uTime.value = t; u.uT.value = tn;
    const from = u.uFrom.value as number, to = u.uTo.value as number;
    if (o.mode === 'full') { u.uHead.value = to; u.uTail.value = from; u.uLen.value = 1e3; } else {
      const tr = Math.max(0.01, o.travel);
      u.uHead.value = lerp(from, to, ease(o.pathEase, tn / tr));
      u.uTail.value = o.tailDelay >= 1 ? from : lerp(from, to, ease(o.pathEase, (tn - o.tailDelay) / tr));
      u.uLen.value = o.len;
    }
    return tn;
  }

  hide() { this.obj.visible = false; }

  dispose() { this.obj.geometry.dispose(); this.mat.dispose(); this.ramp.dispose(); }
}
