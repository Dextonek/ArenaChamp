import { seeded } from '../../arenas/common';

/**
 * The places' ground, painted (2026-11-23, the user: "The places' ground"). Every place of the Climb stood on the same thing: a hard
 * circle of square stones on a dark joint, a ring drawn round it, so from above each place read as a coin. Here each kind of place gets
 * its own ground and none of them ends in a circle:
 * - `cobbles`: a town's small stones in staggered rows (a market, a village), mostly as a square;
 * - `flags`: long slabs in running bond (a fort's yard, a chapel, a hall);
 * - `rings`: stones laid in rings round a foot (a lighthouse, a beacon, a well, a monument);
 * and the outline is a wobbling round or a rounded square turned to the place. Near the edge the stones thin out, shrink and go astray,
 * the ground showing between them (grass creeping in where the land is green), over a halo of trodden soil; a few are missing inside,
 * and the old stone is stained here and there. The joint is drawn only round each stone, never as a filled disc. Each place draws on
 * its own random stream (from where it stands), so nothing else painted after it changes.
 */
export type RGB = [number, number, number];
export interface PlazaSpec {
  /** The middle, in the canvas's own pixels, and its pixels a metre. */
  px: number;
  pz: number;
  ppm: number;
  /** The paving's reach (m). */
  r: number;
  pattern: 'cobbles' | 'flags' | 'rings';
  shape: 'round' | 'square';
  /** The stone's size (m): a cobble's side, a slab's short side, a ring's width. */
  size: number;
  base: RGB;
  joint: RGB;
  /** The trodden soil round and under it (null: none). */
  soil: RGB | null;
  /** Grass creeping in at the edge (null: bare ground). */
  creep?: RGB | null;
  /** `rings`: the bare foot in the middle (m). */
  foot?: number;
  /** A band of coloured tiles inside its edge, following the outline and breaking with it (the Sands' turquoise; null: none). */
  border?: RGB | null;
  /** How much of it is gone (0 kept, 1 a ruin): stones missing inside. */
  wear?: number;
  /** For its own random stream and its turn. */
  seed: number;
}

const rgba = (c: RGB, a: number, k = 1) => `rgba(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)},${a})`;

export function paintPlaza(g: CanvasRenderingContext2D, o: PlazaSpec) {
  const rnd = seeded(9001 + Math.round(o.seed * 7.31) % 100000), ppm = o.ppm, R = o.r;
  // the outline: a round or a rounded square, turned, its reach wobbling by a few tenths
  const rot = o.shape === 'square' ? rnd() * Math.PI * 0.5 : 0, ca = Math.cos(rot), sa = Math.sin(rot);
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const wob = (a: number) => 1 + 0.07 * Math.sin(3 * a + ph[0]) + 0.05 * Math.sin(5 * a + ph[1]) + 0.03 * Math.sin(9 * a + ph[2]);
  /** Where (x, z) metres off the middle lies: 0 the middle, 1 the edge. */
  const q = (x: number, z: number) => {
    const a = Math.atan2(z, x);
    if (o.shape === 'round') return Math.hypot(x, z) / (R * wob(a));
    const u = (x * ca + z * sa) / R, v = (-x * sa + z * ca) / R;
    return Math.pow(Math.pow(Math.abs(u), 8) + Math.pow(Math.abs(v), 8), 1 / 8) / (0.86 * wob(a));
  };
  const P = (x: number, z: number) => [o.px + x * ppm, o.pz + z * ppm] as const;

  // the trodden soil it sits in: a soft wash, and blots of it out past the edge
  if (o.soil) {
    const grad = g.createRadialGradient(o.px, o.pz, 0, o.px, o.pz, (R + 2) * ppm);
    grad.addColorStop(0, rgba(o.soil, 0.55));
    grad.addColorStop(R / (R + 2) * 0.85, rgba(o.soil, 0.45));
    grad.addColorStop(1, rgba(o.soil, 0));
    g.fillStyle = grad;
    g.beginPath(); g.arc(o.px, o.pz, (R + 2) * ppm, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 9; k++) {
      const a = rnd() * 6.28, d = R * (0.85 + rnd() * 0.3), [bx, bz] = P(Math.cos(a) * d, Math.sin(a) * d), br = (0.8 + rnd() * 1.4) * ppm;
      const b = g.createRadialGradient(bx, bz, 0, bx, bz, br);
      b.addColorStop(0, rgba(o.soil, 0.32)); b.addColorStop(1, rgba(o.soil, 0));
      g.fillStyle = b; g.fillRect(bx - br, bz - br, br * 2, br * 2);
    }
  }

  // one stone: its joint a little wider round it, then the stone, its shade varied
  const stone = (cx: number, cz: number, w: number, h: number, ang: number, at: number) => {
    const edge = at > 0.6 ? (at - 0.6) / 0.4 : 0;
    if (rnd() < 0.9 * Math.pow(edge, 1.1)) return; // thinning out at the edge
    if (rnd() < 0.015 + 0.1 * (o.wear ?? 0)) return; // one gone here and there
    const s = 1 - 0.18 * edge, jx = edge * (rnd() - 0.5) * 0.3, jz = edge * (rnd() - 0.5) * 0.3;
    const [x, z] = P(cx + jx, cz + jz), t = 0.84 + 0.26 * rnd();
    g.save();
    g.translate(x, z);
    g.rotate(ang + edge * (rnd() - 0.5) * 0.5 + (rnd() - 0.5) * 0.06);
    const W = w * s * ppm, H = h * s * ppm, rr = Math.min(W, H) * 0.24;
    g.fillStyle = rgba(o.joint, 0.75 - 0.35 * edge);
    g.beginPath(); g.roundRect(-W / 2 - 0.05 * ppm, -H / 2 - 0.05 * ppm, W + 0.1 * ppm, H + 0.1 * ppm, rr); g.fill();
    g.fillStyle = rgba(o.base, 1, t);
    g.beginPath(); g.roundRect(-W / 2 + 0.04 * ppm, -H / 2 + 0.04 * ppm, W - 0.08 * ppm, H - 0.08 * ppm, rr); g.fill();
    // a lit top edge (the light comes from the south, the camera's side)
    g.fillStyle = 'rgba(255,248,230,0.08)';
    g.fillRect(-W / 2 + 0.06 * ppm, H / 2 - 0.12 * ppm, W - 0.12 * ppm, 0.07 * ppm);
    g.restore();
  };

  const ext = R * 1.25, S = o.size;
  if (o.pattern === 'rings') {
    // round a bare foot, ring after ring, each ring's stones as wide as they are deep, every other ring turned by half a stone
    const foot = o.foot ?? 1.2;
    for (let k = 0, rr = foot + S / 2; rr < ext; k++, rr += S) {
      const n = Math.max(6, Math.round((2 * Math.PI * rr) / (S * 1.15))), off = (k % 2) * 0.5 + rnd() * 0.2;
      for (let i = 0; i < n; i++) {
        const a = ((i + off) / n) * Math.PI * 2, x = Math.cos(a) * rr, z = Math.sin(a) * rr, at = q(x, z);
        if (at > 1) continue;
        stone(x, z, (2 * Math.PI * rr) / n * 0.96, S * 0.94, a + Math.PI / 2, at);
      }
    }
  } else {
    // rows along the outline's turn: cobbles near square, flags half again as long, each row shifted by half a stone
    const w = o.pattern === 'flags' ? S * 1.5 : S, h = S;
    for (let row = 0, v = -ext; v < ext; row++, v += h) {
      const shift = (row % 2) * w * 0.5 + (o.pattern === 'flags' ? rnd() * w * 0.3 : 0);
      for (let u = -ext - shift; u < ext; u += w) {
        const ww = o.pattern === 'cobbles' ? w * (0.85 + rnd() * 0.3) : w * (rnd() < 0.2 ? 0.5 : 1);
        const cu = u + ww / 2, cv = v + h / 2, x = cu * ca - cv * sa, z = cu * sa + cv * ca, at = q(x, z);
        // a town's square: two bands of big slabs cross it (its gutters), the cobbles in the four quarters
        const band = o.pattern === 'cobbles' && (Math.abs(cu) < S * 1.1 || Math.abs(cv) < S * 1.1);
        if (at <= 1 && !band) stone(x, z, ww * 0.97, h * 0.97, rot, at);
        if (ww < w) u -= w - ww; // a short slab: the next one closes up
      }
    }
  }

  if (o.pattern === 'cobbles') for (const along of [0, 1]) for (let t = -ext; t < ext; t += S * 2.2) {
    const cu = along ? 0 : t + S * 1.1, cv = along ? t + S * 1.1 : 0, x = cu * ca - cv * sa, z = cu * sa + cv * ca, at = q(x, z);
    if (at > 1 || (along && Math.abs(cv) < S * 1.2)) continue; // (the crossing laid once)
    stone(x, z, along ? S * 2.0 : S * 2.1, along ? S * 2.1 : S * 2.0, rot, at);
  }

  // the tiled band: square tiles along the outline at four fifths of its reach (a ray's `q` grows evenly with its length), a few gone
  if (o.border) {
    const t = S * 0.5, n = Math.round((2 * Math.PI * R * 0.8) / (t * 1.15));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, k = 0.8 / q(Math.cos(a), Math.sin(a)), x = Math.cos(a) * k, z = Math.sin(a) * k;
      if (rnd() < 0.18 + 0.3 * (o.wear ?? 0)) continue;
      const [bx, bz] = P(x, z), w = t * ppm;
      g.save(); g.translate(bx, bz); g.rotate(a + (rnd() - 0.5) * 0.15);
      g.fillStyle = rgba(o.joint, 0.7); g.fillRect(-w / 2 - 0.04 * ppm, -w / 2 - 0.04 * ppm, w + 0.08 * ppm, w + 0.08 * ppm);
      g.fillStyle = rgba(o.border, 1, 0.85 + 0.25 * rnd()); g.fillRect(-w / 2 + 0.03 * ppm, -w / 2 + 0.03 * ppm, w - 0.06 * ppm, w - 0.06 * ppm);
      g.restore();
    }
  }

  // grass creeping in between the edge's stones, and old stains on the stone
  if (o.creep) for (let k = 0; k < R * 14; k++) {
    const a = rnd() * 6.28, d = R * (0.7 + rnd() * 0.4), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (q(x, z) < 0.7) continue;
    const [bx, bz] = P(x, z);
    g.fillStyle = rgba(o.creep, 0.45 + rnd() * 0.3, 0.85 + rnd() * 0.3);
    g.beginPath(); g.ellipse(bx, bz, (0.12 + rnd() * 0.22) * ppm, (0.08 + rnd() * 0.14) * ppm, rnd() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let k = 0; k < 3 + R * 0.4; k++) {
    const a = rnd() * 6.28, d = R * Math.sqrt(rnd()) * 0.8, [bx, bz] = P(Math.cos(a) * d, Math.sin(a) * d), br = (0.8 + rnd() * 1.6) * ppm;
    const b = g.createRadialGradient(bx, bz, 0, bx, bz, br);
    b.addColorStop(0, 'rgba(30,34,24,0.13)'); b.addColorStop(1, 'rgba(30,34,24,0)');
    g.fillStyle = b; g.fillRect(bx - br, bz - br, br * 2, br * 2);
  }
}
