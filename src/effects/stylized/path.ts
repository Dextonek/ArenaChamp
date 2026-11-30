/*! Stylized layers: ported from VFX.LAB (MIT, Copyright (c) 2026 Spellbound Labs). */
import * as THREE from 'three';
import { clamp, lerp } from './core';

export const PATH_N = 256;

/**
 * A 3D path the ribbons and particles follow: a centripetal Catmull-Rom through the points, resampled to 256 points
 * evenly spaced by length, with a tangent and a twist-free normal at each. Baked into a 256 x 3 float texture
 * (rows: position, tangent, normal) the shaders read with texelFetch; `sample()` gives the same on the CPU.
 * Rebuild it in cast() whenever the spell's line changes (the lance's arc toward each new target).
 */
export class PathData {
  readonly P = new Float32Array(PATH_N * 3);
  readonly Tn = new Float32Array(PATH_N * 3);
  readonly Nn = new Float32Array(PATH_N * 3);
  readonly tex = new THREE.DataTexture(new Float32Array(PATH_N * 3 * 4), PATH_N, 3, THREE.RGBAFormat, THREE.FloatType);
  closed = false;
  length = 1;

  constructor(points?: THREE.Vector3[], closed = false) {
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter;
    this.tex.generateMipmaps = false;
    this.tex.colorSpace = THREE.NoColorSpace;
    this.set(points ?? [new THREE.Vector3(), new THREE.Vector3(0, 1, 0)], closed);
  }

  set(points: THREE.Vector3[], closed = false) {
    let pts: THREE.Vector3[] = [];
    for (const p of points) if (!pts.length || pts[pts.length - 1].distanceToSquared(p) > 1e-8) pts.push(p.clone());
    if (!pts.length) pts = [new THREE.Vector3()];
    if (pts.length < 2) pts.push(pts[0].clone().add(new THREE.Vector3(0, 0.001, 0)));
    this.closed = closed && pts.length > 2;
    const curve = new THREE.CatmullRomCurve3(pts, this.closed, 'centripetal');
    curve.arcLengthDivisions = 600;
    const sp = curve.getSpacedPoints(PATH_N - 1);
    this.length = curve.getLength();
    const { P, Tn, Nn } = this;
    const v = new THREE.Vector3(), n = new THREE.Vector3(), tv = new THREE.Vector3();
    for (let i = 0; i < PATH_N; i++) { P[i * 3] = sp[i].x; P[i * 3 + 1] = sp[i].y; P[i * 3 + 2] = sp[i].z; }
    for (let i = 0; i < PATH_N; i++) {
      let a = i - 1, b = i + 1;
      if (this.closed) { a = (a + PATH_N - 1) % (PATH_N - 1); b = b % (PATH_N - 1); } else { a = Math.max(0, a); b = Math.min(PATH_N - 1, b); }
      v.subVectors(sp[b], sp[a]);
      if (v.lengthSq() < 1e-12) v.set(0, 1, 0);
      v.normalize();
      Tn[i * 3] = v.x; Tn[i * 3 + 1] = v.y; Tn[i * 3 + 2] = v.z;
    }
    // Parallel transport of the normal along the path (no sudden flips).
    tv.set(Tn[0], Tn[1], Tn[2]);
    n.set(0, 1, 0);
    if (Math.abs(tv.y) > 0.95) n.set(1, 0, 0);
    n.addScaledVector(tv, -n.dot(tv)).normalize();
    for (let i = 0; i < PATH_N; i++) {
      tv.set(Tn[i * 3], Tn[i * 3 + 1], Tn[i * 3 + 2]);
      n.addScaledVector(tv, -n.dot(tv));
      if (n.lengthSq() < 1e-8) n.set(1, 0, 0).addScaledVector(tv, -tv.x);
      n.normalize();
      Nn[i * 3] = n.x; Nn[i * 3 + 1] = n.y; Nn[i * 3 + 2] = n.z;
    }
    const d = this.tex.image.data as Float32Array;
    for (let i = 0; i < PATH_N; i++) for (let k = 0; k < 3; k++) {
      d[i * 4 + k] = P[i * 3 + k];
      d[(PATH_N + i) * 4 + k] = Tn[i * 3 + k];
      d[(2 * PATH_N + i) * 4 + k] = Nn[i * 3 + k];
    }
    this.tex.needsUpdate = true;
  }

  sample(u: number, oP: THREE.Vector3, oT?: THREE.Vector3, oN?: THREE.Vector3) {
    u = this.closed ? u - Math.floor(u) : clamp(u, 0, 1);
    const x = u * (PATH_N - 1), i = Math.min(Math.floor(x), PATH_N - 2), f = x - i, a = i * 3, b = a + 3;
    const { P, Tn, Nn } = this;
    oP.set(lerp(P[a], P[b], f), lerp(P[a + 1], P[b + 1], f), lerp(P[a + 2], P[b + 2], f));
    if (oT) oT.set(lerp(Tn[a], Tn[b], f), lerp(Tn[a + 1], Tn[b + 1], f), lerp(Tn[a + 2], Tn[b + 2], f)).normalize();
    if (oN) oN.set(lerp(Nn[a], Nn[b], f), lerp(Nn[a + 1], Nn[b + 1], f), lerp(Nn[a + 2], Nn[b + 2], f)).normalize();
    return oP;
  }

  dispose() { this.tex.dispose(); }
}
