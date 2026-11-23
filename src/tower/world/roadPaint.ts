import { seeded } from '../../arenas/common';
import { along, offsetLine } from './roads';
import { paintPlaza } from './plazas';

/**
 * The roads, painted as roads people and carts have worn (2026-11-23, the user: "i also hate the roads", then: how they look). They
 * were four clean stripes laid one over another (a verge, an edge, the dirt, a lighter middle), the same width all along, like lines
 * on a map. Here a dirt road is laid in dabs, so its width breathes and its edge is ragged; two wheel ruts run along it, darker and
 * broken, a crown of grass between them in places; puddles stand in the ruts here and there, flat stones show through, and the grass
 * creeps over its edges. Same course and the same width on the whole (the roadside props stand where they stood). Each layer is drawn
 * for every road before the next, so the roads run into each other at a junction. Its own random stream.
 */
export type RGB = [number, number, number];
type Pt = [number, number];
export interface DirtRoadSpec {
  X: (dx: number) => number;
  Z: (dz: number) => number;
  ppm: number;
  /** Half the road's width on the whole (m). */
  half: number;
  dirt: RGB;
  edge: RGB;
  /** The light, trodden middle. */
  mid: RGB;
  /** The ground beside it (its grass), which creeps over the edges and grows on the crown. */
  grass: RGB;
  /** Puddles in the ruts (null: a dry land). */
  water: RGB | null;
  seed: number;
}

const rgba = (c: RGB, a: number, k = 1) => `rgba(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)},${a})`;

export function paintDirtRoads(g: CanvasRenderingContext2D, net: Pt[][], o: DirtRoadSpec) {
  const { X, Z, ppm } = o, rnd = seeded(7700 + o.seed);
  // each road its own slow waves: its width, where its ruts are deep, where grass takes the crown
  const waves = net.map(() => [0, 1, 2, 3, 4, 5].map(() => rnd() * 6.28));
  const wave = (k: number, s: number, j: number, f: number) => 0.6 * Math.sin(s * f + waves[k][j]) + 0.4 * Math.sin(s * f * 2.7 + waves[k][j + 1]);
  const halfAt = (k: number, s: number) => o.half * (1 + 0.13 * wave(k, s, 0, 0.11));
  const dot = (x: number, z: number, r: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.arc(X(x), Z(z), r * ppm, 0, Math.PI * 2); g.fill(); };
  const each = (step: number, fn: (k: number, x: number, z: number, ux: number, uz: number, s: number) => void) => net.forEach((p, k) => along(p, step, (x, z, ux, uz, s) => fn(k, x, z, ux, uz, s)));

  // 1. the trodden verge: a soft shade on the grass either side
  each(0.8, (k, x, z, _ux, _uz, s) => {
    const r = (halfAt(k, s) + 1.1) * ppm, gr = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r);
    gr.addColorStop(0, rgba(o.edge, 0.16)); gr.addColorStop(1, rgba(o.edge, 0));
    g.fillStyle = gr; g.fillRect(X(x) - r, Z(z) - r, r * 2, r * 2);
  });
  // 2. the edge, darker, ragged: dabs pushed off the line now one side, now the other
  each(0.32, (k, x, z, ux, uz, s) => {
    const off = (rnd() - 0.5) * 0.5;
    dot(x - uz * off, z + ux * off, halfAt(k, s) + 0.18 + rnd() * 0.22, rgba(o.edge, 0.85, 0.92 + rnd() * 0.16));
  });
  // 3. the dirt, its shade varying in patches
  // (each dab its own shade drew rings across the road, like wood's grain: the dabs one shade that changes slowly, the patches soft on top)
  each(0.3, (k, x, z, ux, uz, s) => {
    const off = (rnd() - 0.5) * 0.3, t = 0.96 + 0.05 * wave(k, s, 2, 0.12);
    dot(x - uz * off, z + ux * off, halfAt(k, s) - 0.1 - rnd() * 0.15, rgba(o.dirt, 1, t));
  });
  each(1.3, (k, x, z, ux, uz, s) => {
    const off = (rnd() - 0.5) * 1.6, r = (0.6 + rnd() * 1.0) * ppm, px = X(x - uz * off), pz = Z(z + ux * off), dark = rnd() < 0.5;
    const gr = g.createRadialGradient(px, pz, 0, px, pz, r);
    gr.addColorStop(0, dark ? rgba(o.edge, 0.16) : rgba(o.mid, 0.2)); gr.addColorStop(1, dark ? rgba(o.edge, 0) : rgba(o.mid, 0));
    g.fillStyle = gr; g.fillRect(px - r, pz - r, r * 2, r * 2);
  });
  // 4. the wheels' two ruts, darker and broken, and the light ground beside them where feet go; grass on the crown between them
  each(0.18, (k, x, z, ux, uz, s) => {
    const deep = wave(k, s, 3, 0.23);
    for (const side of [-1, 1]) {
      const w = side * (0.62 + 0.06 * wave(k, s, 1, 0.5));
      // (a first try drew them sharp, a light line beside each: four stripes, a railway more than a cart road)
      if (deep > -0.1) dot(x - uz * w, z + ux * w, 0.24 + 0.04 * deep, rgba(o.edge, 0.12 + 0.16 * deep, 0.85));
    }
    if (wave(k, s, 4, 0.17) > 0.15 && rnd() < 0.7) {
      const c = (rnd() - 0.5) * 0.25;
      g.fillStyle = rgba(o.grass, 0.5 + rnd() * 0.3, 0.85 + rnd() * 0.3);
      g.beginPath(); g.ellipse(X(x - uz * c), Z(z + ux * c), (0.1 + rnd() * 0.12) * ppm, (0.07 + rnd() * 0.08) * ppm, rnd() * 3, 0, Math.PI * 2); g.fill();
    }
  });
  // 5. puddles in the ruts: a dark wet rim, the water, a glint
  const water = o.water;
  if (water) each(1, (k, x, z, ux, uz, s) => {
    if (rnd() > 0.035 || wave(k, s, 3, 0.23) < 0) return;
    const side = rnd() < 0.5 ? -0.62 : 0.62, px = X(x - uz * side), pz = Z(z + ux * side), ang = Math.atan2(uz, ux), L = (0.5 + rnd() * 0.9) * ppm, W = (0.28 + rnd() * 0.18) * ppm;
    g.save(); g.translate(px, pz); g.rotate(ang);
    g.fillStyle = rgba(o.edge, 0.7, 0.7); g.beginPath(); g.ellipse(0, 0, L + 0.12 * ppm, W + 0.1 * ppm, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = rgba(water, 0.92); g.beginPath(); g.ellipse(0, 0, L, W, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(235,240,235,0.25)'; g.beginPath(); g.ellipse(-L * 0.25, -W * 0.3, L * 0.35, W * 0.2, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  });
  // 6. flat stones showing through the dirt, and pebbles thrown to the edges
  each(0.5, (k, x, z, ux, uz, s) => {
    if (rnd() < 0.12) {
      const w = (rnd() - 0.5) * 2 * (halfAt(k, s) - 0.4), sz = (0.16 + rnd() * 0.18) * ppm;
      g.save(); g.translate(X(x - uz * w), Z(z + ux * w)); g.rotate(rnd() * 3);
      g.fillStyle = rgba(o.edge, 0.6, 0.8); g.beginPath(); g.roundRect(-sz / 2 - 0.03 * ppm, -sz * 0.35 - 0.03 * ppm, sz + 0.06 * ppm, sz * 0.7 + 0.06 * ppm, sz * 0.25); g.fill();
      g.fillStyle = rgba([150, 142, 128], 0.85, 0.85 + rnd() * 0.25); g.beginPath(); g.roundRect(-sz / 2, -sz * 0.35, sz, sz * 0.7, sz * 0.25); g.fill();
      g.restore();
    }
    if (rnd() < 0.5) {
      const side = (rnd() < 0.5 ? -1 : 1) * (halfAt(k, s) - 0.1 + rnd() * 0.4);
      dot(x - uz * side, z + ux * side, 0.05 + rnd() * 0.06, rnd() < 0.5 ? rgba(o.mid, 0.75, 1.1) : rgba(o.edge, 0.65, 0.9));
    }
  });
  // 7. the grass creeping over the edges, in tufts
  each(0.22, (k, x, z, ux, uz, s) => {
    if (rnd() < 0.35) return;
    const side = (rnd() < 0.5 ? -1 : 1) * (halfAt(k, s) + 0.05 + (rnd() - 0.6) * 0.45);
    g.fillStyle = rgba(o.grass, 0.55 + rnd() * 0.35, 0.8 + rnd() * 0.35);
    g.beginPath(); g.ellipse(X(x - uz * side), Z(z + ux * side), (0.1 + rnd() * 0.16) * ppm, (0.06 + rnd() * 0.1) * ppm, rnd() * 3, 0, Math.PI * 2); g.fill();
  });
}

/**
 * A paved road, worn (the Sands' flagstones, the War's old slabs): its bed laid in dabs with a ragged edge as a dirt road's; on it the
 * slabs in lanes along the curve, each turned to the road, a joint of the bed's colour round each; in patches several gone together
 * (the bed showing), some cracked, the outer lanes' ones smaller and astray; soft ruts worn across them where carts go; sand blown over
 * it in fans, or grass in its gaps and over its edges.
 */
export interface PavedRoadSpec {
  X: (dx: number) => number;
  Z: (dz: number) => number;
  ppm: number;
  /** The bed's half width (m). */
  half: number;
  bed: RGB;
  bedEdge: RGB;
  slab: RGB;
  /** The joint round each slab (default: the bed's edge). */
  joint?: RGB;
  /** A slab's length along the road and its width across (m), and the lanes' offsets from the middle. */
  long: number;
  wide: number;
  lanes: number[];
  /** Slabs gone on the whole (0 to 1). */
  gone: number;
  ruts: boolean;
  /** Sand blown over it (null: none). */
  drift: RGB | null;
  /** Grass in its gaps and over its edges (null: none). */
  creep: RGB | null;
  seed: number;
}

export function paintPavedRoads(g: CanvasRenderingContext2D, net: Pt[][], o: PavedRoadSpec) {
  const { X, Z, ppm } = o, rnd = seeded(7900 + o.seed);
  const waves = net.map(() => [0, 1, 2, 3, 4, 5].map(() => rnd() * 6.28));
  const wave = (k: number, s: number, j: number, f: number) => 0.6 * Math.sin(s * f + waves[k][j]) + 0.4 * Math.sin(s * f * 2.7 + waves[k][j + 1]);
  const halfAt = (k: number, s: number) => o.half * (1 + 0.1 * wave(k, s, 0, 0.11));
  const dot = (x: number, z: number, r: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.arc(X(x), Z(z), r * ppm, 0, Math.PI * 2); g.fill(); };
  const each = (step: number, fn: (k: number, x: number, z: number, ux: number, uz: number, s: number) => void) => net.forEach((p, k) => along(p, step, (x, z, ux, uz, s) => fn(k, x, z, ux, uz, s)));
  const soft = (px: number, pz: number, r: number, c: RGB, a: number) => {
    const gr = g.createRadialGradient(px, pz, 0, px, pz, r);
    gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr; g.fillRect(px - r, pz - r, r * 2, r * 2);
  };

  // the bed: a soft verge, a ragged darker edge, the bed itself
  each(0.8, (k, x, z, _ux, _uz, s) => soft(X(x), Z(z), (halfAt(k, s) + 1) * ppm, o.bedEdge, 0.08));
  each(0.32, (k, x, z, ux, uz, s) => { const off = (rnd() - 0.5) * 0.5; dot(x - uz * off, z + ux * off, halfAt(k, s) + 0.15 + rnd() * 0.2, rgba(o.bedEdge, 0.5, 0.92 + rnd() * 0.16)); });
  each(0.3, (k, x, z, ux, uz, s) => { const off = (rnd() - 0.5) * 0.3; dot(x - uz * off, z + ux * off, halfAt(k, s) - 0.1 - rnd() * 0.15, rgba(o.bed, 1, 0.96 + 0.05 * wave(k, s, 2, 0.12))); });

  // Where roads meet (2026-11-23, the user: "Tidy the crossings"): each road laid its own slabs over the other's, two grids at an angle
  // in a heap. Now no road lays slabs there; the meeting gets its own round of flags (plazas.ts) after them.
  const meets = junctions(net, o.half);
  const inMeet = (x: number, z: number, pad = 0) => meets.some((m) => Math.hypot(m.x - x, m.z - z) < m.r + pad);
  // the slabs
  const outer = Math.max(...o.lanes.map(Math.abs));
  net.forEach((p, k) => {
    let row = 0;
    along(p, o.long * 1.08, (x, z, ux, uz, s) => {
      const stag = (row++ & 1 ? 0.5 : 0) * o.long * 0.5, patch = wave(k, s, 3, 0.09);
      for (const lane of o.lanes) {
        const edge = Math.abs(lane) >= outer - 1e-6;
        if (inMeet(x - uz * lane, z + ux * lane, 0.4)) continue;
        if (rnd() < o.gone + 0.35 * Math.max(0, -patch - 0.35) + (edge ? 0.06 : 0)) continue; // gone: alone, or several together in a worn patch
        const sc = edge ? 0.82 + rnd() * 0.15 : 0.95 + rnd() * 0.05, jl = (rnd() - 0.5) * (edge ? 0.16 : 0.06);
        g.save();
        g.translate(X(x - uz * (lane + jl) + ux * stag), Z(z + ux * (lane + jl) + uz * stag));
        g.rotate(Math.atan2(uz, ux) + (rnd() - 0.5) * (edge ? 0.14 : 0.05));
        const L = o.long * sc * ppm, Wd = o.wide * sc * ppm, rr = Math.min(L, Wd) * 0.16;
        g.fillStyle = rgba(o.joint ?? o.bedEdge, 0.75);
        g.beginPath(); g.roundRect(-L / 2 - 0.04 * ppm, -Wd / 2 - 0.04 * ppm, L + 0.08 * ppm, Wd + 0.08 * ppm, rr); g.fill();
        g.fillStyle = rgba(o.slab, 1, 0.86 + 0.06 * wave(k, s, 2, 0.2) + rnd() * 0.14);
        g.beginPath(); g.roundRect(-L / 2 + 0.03 * ppm, -Wd / 2 + 0.03 * ppm, L - 0.06 * ppm, Wd - 0.06 * ppm, rr); g.fill();
        if (rnd() < 0.08) { // a crack across it
          g.strokeStyle = rgba(o.bedEdge, 0.7); g.lineWidth = 0.035 * ppm;
          g.beginPath(); g.moveTo((rnd() - 0.5) * L * 0.5, -Wd / 2); g.lineTo((rnd() - 0.5) * L * 0.6, 0); g.lineTo((rnd() - 0.5) * L * 0.5, Wd / 2); g.stroke();
        }
        g.restore();
      }
    }, o.long * 0.5);
  });

  for (const m of meets) paintPlaza(g, { px: X(m.x), pz: Z(m.z), ppm, r: m.r + 0.3, pattern: 'flags', shape: 'round', size: o.wide * 0.85, base: o.slab, joint: o.joint ?? o.bedEdge, soil: null, creep: o.creep, border: null, wear: o.gone * 1.5, seed: m.x * 13 + m.z * 7 + o.seed });
  // the carts' ruts, worn soft into the stone
  if (o.ruts) each(0.2, (k, x, z, ux, uz, s) => {
    const deep = wave(k, s, 4, 0.23);
    if (deep > -0.1) for (const side of [-1, 1]) { const w = side * 0.66; dot(x - uz * w, z + ux * w, 0.24, rgba(o.bedEdge, 0.1 + 0.12 * deep)); }
  });
  // sand blown across it in fans
  const drift = o.drift;
  if (drift) each(1.2, (k, x, z, ux, uz, s) => {
    // (a first try blew sand over a third of the road and smeared the flags: now a drift every ten metres or so, where the wind piles it)
    if (rnd() > 0.04 + 0.22 * Math.max(0, wave(k, s, 5, 0.07) - 0.3)) return;
    const off = (rnd() < 0.5 ? -1 : 1) * halfAt(k, s) * (0.5 + rnd() * 0.5), r = (0.5 + rnd() * 0.9) * ppm;
    g.save(); g.translate(X(x - uz * off), Z(z + ux * off)); g.rotate(rnd() * 3); g.scale(1.8, 0.8);
    soft(0, 0, r, drift, 0.5); g.restore();
  });
  // grass in the gaps and over the edges
  const creep = o.creep;
  if (creep) each(0.22, (k, x, z, ux, uz, s) => {
    if (rnd() < 0.3) return;
    const inner = rnd() < 0.25, side = inner ? (rnd() - 0.5) * 2 * halfAt(k, s) : (rnd() < 0.5 ? -1 : 1) * (halfAt(k, s) + (rnd() - 0.6) * 0.45);
    g.fillStyle = rgba(creep, (inner ? 0.35 : 0.55) + rnd() * 0.3, 0.8 + rnd() * 0.35);
    g.beginPath(); g.ellipse(X(x - uz * side), Z(z + ux * side), (0.08 + rnd() * (inner ? 0.08 : 0.16)) * ppm, (0.05 + rnd() * 0.09) * ppm, rnd() * 3, 0, Math.PI * 2); g.fill();
  });
}

/**
 * The Deep's mine tracks, worn: a ballast bed with a ragged edge and grit in it, the sleepers laid one by one (a little askew, a few
 * split or gone), two iron rails along the curve with rust on them here and there.
 */
export function paintMineTracks(g: CanvasRenderingContext2D, net: Pt[][], o: { X: (dx: number) => number; Z: (dz: number) => number; ppm: number; seed: number }) {
  const { X, Z, ppm } = o, rnd = seeded(8100 + o.seed);
  const dot = (x: number, z: number, r: number, fill: string) => { g.fillStyle = fill; g.beginPath(); g.arc(X(x), Z(z), r * ppm, 0, Math.PI * 2); g.fill(); };
  const each = (step: number, fn: (x: number, z: number, ux: number, uz: number, s: number) => void, start = 0) => net.forEach((p) => along(p, step, fn, start));
  const BED: RGB = [52, 52, 72], EDGE: RGB = [16, 16, 24], WOOD: RGB = [76, 52, 36], IRON: RGB = [106, 108, 124], SHINE: RGB = [154, 156, 172], RUST: RGB = [112, 66, 38];
  each(0.8, (x, z) => { const r = 2.6 * ppm, px = X(x), pz = Z(z), gr = g.createRadialGradient(px, pz, 0, px, pz, r); gr.addColorStop(0, rgba(EDGE, 0.4)); gr.addColorStop(1, rgba(EDGE, 0)); g.fillStyle = gr; g.fillRect(px - r, pz - r, r * 2, r * 2); });
  each(0.3, (x, z, ux, uz) => { const off = (rnd() - 0.5) * 0.4; dot(x - uz * off, z + ux * off, 1.55 + rnd() * 0.2, rgba(EDGE, 0.6)); });
  each(0.3, (x, z, ux, uz, s) => { const off = (rnd() - 0.5) * 0.25; dot(x - uz * off, z + ux * off, 1.38 - rnd() * 0.12, rgba(BED, 1, 0.94 + 0.06 * Math.sin(s * 0.13))); });
  each(0.25, (x, z, ux, uz) => { if (rnd() < 0.5) return; const off = (rnd() - 0.5) * 2.6; dot(x - uz * off, z + ux * off, 0.03 + rnd() * 0.05, rnd() < 0.5 ? rgba(BED, 0.9, 1.35) : rgba(EDGE, 0.7)); });
  // the sleepers, one by one
  each(0.92, (x, z, ux, uz) => {
    if (rnd() < 0.05) return;
    const len = rnd() < 0.08 ? 1.0 + rnd() * 0.6 : 2.2, sh = (rnd() - 0.5) * 0.12 + (len < 2 ? (rnd() - 0.5) * 0.6 : 0);
    g.save(); g.translate(X(x - uz * sh), Z(z + ux * sh)); g.rotate(Math.atan2(uz, ux) + (rnd() - 0.5) * 0.12);
    g.fillStyle = rgba(EDGE, 0.7); g.fillRect(-0.15 * ppm, -len / 2 * ppm - 0.03 * ppm, 0.3 * ppm, (len + 0.06) * ppm);
    g.fillStyle = rgba(WOOD, 1, 0.8 + rnd() * 0.35); g.fillRect(-0.12 * ppm, -len / 2 * ppm, 0.24 * ppm, len * ppm);
    g.restore();
  }, 0.4);
  // the rails, and rust on them in places
  g.lineCap = g.lineJoin = 'round';
  for (const p of net) for (const [off, col] of [[0.55, IRON], [0.2, SHINE]] as const) for (const s of [-off, off]) {
    g.strokeStyle = rgba(col, 1); g.lineWidth = 0.08 * ppm;
    g.beginPath(); offsetLine(p, s).forEach(([dx, dz], i) => (i ? g.lineTo(X(dx), Z(dz)) : g.moveTo(X(dx), Z(dz)))); g.stroke();
  }
  each(0.6, (x, z, ux, uz) => { if (rnd() < 0.8) return; for (const s of [-0.55, 0.55]) if (rnd() < 0.6) { const w = s + (rnd() - 0.5) * 0.06; dot(x - uz * w, z + ux * w, 0.05 + rnd() * 0.05, rgba(RUST, 0.6)); } });
}

/**
 * Where the roads meet: a road's end on another road (a T), and two roads crossing; each a round as wide as the roads with a margin,
 * those within 3 m of each other as one. Offsets from the middle, as the roads.
 */
export function junctions(net: Pt[][], half: number) {
  const near = (p: Pt[], x: number, z: number) => {
    let best = { d: 1e9, x: 0, z: 0 };
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i], ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez;
      const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l2)) : 0, px = ax + ex * t, pz = az + ez * t, d = Math.hypot(x - px, z - pz);
      if (d < best.d) best = { d, x: px, z: pz };
    }
    return best;
  };
  const pts: { x: number; z: number }[] = [];
  net.forEach((p, k) => {
    for (const [x, z] of [p[0], p[p.length - 1]]) net.forEach((q, j) => { if (j !== k) { const n = near(q, x, z); if (n.d < half + 0.8) pts.push({ x: n.x, z: n.z }); } });
    net.forEach((q, j) => {
      if (j <= k) return;
      for (let i = 1; i < p.length; i++) for (let m = 1; m < q.length; m++) {
        const [ax, az] = p[i - 1], [bx, bz] = p[i], [cx, cz] = q[m - 1], [dx, dz] = q[m];
        const den = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx);
        if (Math.abs(den) < 1e-9) continue;
        const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / den, u = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / den;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) pts.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t });
      }
    });
  });
  const out: { x: number; z: number; r: number; n: number }[] = [];
  for (const p of pts) {
    const m = out.find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 3);
    if (m) { m.x = (m.x * m.n + p.x) / (m.n + 1); m.z = (m.z * m.n + p.z) / (m.n + 1); m.n++; } else out.push({ ...p, r: half + 0.9, n: 1 });
  }
  return out;
}
