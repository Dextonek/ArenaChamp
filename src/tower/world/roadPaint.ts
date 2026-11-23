import { seeded } from '../../arenas/common';
import { along } from './roads';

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
