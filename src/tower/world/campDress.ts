import { campBanner, campTable, dryingRack, garden, handcart, hv, lookout, smallWell, washingLine, woodpile, type Put } from './propParts';
import { RING } from '../../arenas/common';

/**
 * Each Climb floor's camp its own (2026-11-23, the user: "Varied camps", the 50 floors of the open world): the ten floors of a chapter
 * started in one camp (the fire, two tents, crates and logs where they always were). Those are cover, baked into the floor, and stay;
 * round them each floor sets three small scenes of its chapter's own, chosen by the floor's number (no two floors of a chapter alike):
 * a handcart, a washing line, a woodpile, a drying rack, a table, a small well, a lookout, the camp's banner, a garden. On free ground in
 * and round the camp: off its cover, the floor's spots (the hero's way in, people...), its roads. Looks only, never cover.
 *
 * In two steps: `planCamp` lays them out (no geometry, no random draws), before the chapter's own dressing, which is handed their
 * footprints (`foot`, as more spots to keep clear of) so its bedrolls and logs stand round them; then `drawCamp` builds them into the
 * chapter's kit.
 */
type Scene = 'cart' | 'washing' | 'woodpile' | 'rack' | 'hides' | 'table' | 'well' | 'lookout' | 'banner' | 'garden';
const BY_CHAPTER: Record<string, Scene[]> = {
  sea: ['rack', 'washing', 'cart', 'table', 'well', 'lookout', 'banner', 'woodpile'],
  wood: ['woodpile', 'hides', 'garden', 'washing', 'lookout', 'table', 'cart', 'well'],
  sands: ['well', 'table', 'cart', 'banner', 'washing', 'hides', 'lookout', 'woodpile'],
  deep: ['cart', 'woodpile', 'table', 'lookout', 'well', 'banner', 'hides', 'washing'],
  war: ['banner', 'cart', 'table', 'woodpile', 'lookout', 'well', 'washing', 'hides'],
};
const RADIUS: Record<Scene, number> = { cart: 1.6, washing: 1.8, woodpile: 1.3, rack: 1.6, hides: 1.6, table: 1.2, well: 1.1, lookout: 1.3, banner: 0.8, garden: 1.6 };

/** The floor's number from its arena's id (`tower-sea-02`, `tower-harbour`; the handmade floors `tower-zone-wood` and the like). */
export function floorOfArena(id: string): number | undefined {
  const m = /-(\d+)$/.exec(id);
  if (m) return Number(m[1]);
  const HAND: Record<string, number> = { 'tower-harbour': 1, 'tower-zone-wood': 11, 'tower-zone-canyon': 21, 'tower-zone-deep': 31, 'tower-zone-banners': 41 };
  return HAND[id];
}

type Seg = { ax: number; az: number; bx: number; bz: number };
const segD = (px: number, pz: number, s: Seg) => {
  const ex = s.bx - s.ax, ez = s.bz - s.az, l2 = ex * ex + ez * ez, t = l2 > 0 ? Math.max(0, Math.min(1, ((px - s.ax) * ex + (pz - s.az) * ez) / l2)) : 0;
  return Math.hypot(px - s.ax - ex * t, pz - s.az - ez * t);
};

export interface CampLook {
  places: { kind?: string; x: number; z: number; r: number }[];
  pieces: { o: Seg & { r: number } }[];
  /** The roads, offsets from the ring's middle (as the floors' data has them). */
  paths: [number, number][][];
}
export interface CampPlan {
  scenes: { scene: Scene; x: number; z: number; r: number; yaw: number; v: number }[];
  /** Points over each scene's footprint, for the chapter's dressing to keep clear of (its spots' margin is 2 to 2.5 m). */
  foot: { x: number; z: number }[];
}

/** Lays out the camp's three scenes for floor `n` (none when the floor's number or its camp is unknown). */
export function planCamp(chapter: string, n: number | undefined, look: CampLook, keep: { x: number; z: number }[]): CampPlan {
  const camp = look.places.find((p) => p.kind === 'camp');
  // (`__noCampDress`: the camps as they were, for the before-and-after checks)
  if (n === undefined || !camp || (globalThis as { __noCampDress?: boolean }).__noCampDress) return { scenes: [], foot: [] };
  const list = BY_CHAPTER[chapter] ?? BY_CHAPTER.sea;
  // three of the chapter's eight, by the floor's number: the floors of a chapter each a different three
  const i0 = (n * 3) % list.length, picks = [list[i0], list[(i0 + 3) % list.length], list[(i0 + 5) % list.length]];
  const roads: Seg[] = [];
  for (const p of look.paths) for (let i = 1; i < p.length; i++) roads.push({ ax: RING.x + p[i - 1][0], az: RING.z + p[i - 1][1], bx: RING.x + p[i][0], bz: RING.z + p[i][1] });
  const scenes: CampPlan['scenes'] = [];
  const ok = (x: number, z: number, r: number) =>
    look.pieces.every((c) => segD(x, z, c.o) > c.o.r + r + 1.0) // (a tent's cloth reaches past its cover)
    && keep.every((k) => Math.hypot(k.x - x, k.z - z) > r + 1.8)
    && roads.every((s) => segD(x, z, s) > r + 2.3) && scenes.every((p) => Math.hypot(p.x - x, p.z - z) > p.r + r + 0.8);
  // What the player sees on coming in: the game's camera over the hero at the start (5.5 m south of the camp's middle) shows the camp
  // from just north of its fire to a few metres behind the hero, about 7.5 m either side. The first shots of the camps had most scenes
  // out of that view (north of the fire, far to the sides): the spots in it are tried first, the rest of the round after.
  const seen = (scene: Scene, x: number, z: number, r: number) => Math.abs(x - camp.x) < 7.6 - r * 0.6 && z > camp.z - 0.5 + r * 0.5
    && z < camp.z + ((scene === 'lookout' || scene === 'banner') ? 4 : 8.5) - r * 0.5; // the tall ones not between the camera and the hero
  picks.forEach((scene, k) => {
    const r = RADIUS[scene], a0 = hv(n, k, 7) * Math.PI * 2, tries: { x: number; z: number; t: number; in: boolean }[] = [];
    for (let t = 0; t < 144; t++) {
      const a = a0 + t * 0.9, d = camp.r * 0.45 + (t % 12) * 0.9 + r, x = camp.x + Math.sin(a) * d, z = camp.z + Math.cos(a) * d;
      tries.push({ x, z, t, in: seen(scene, x, z, r) });
    }
    tries.sort((p, q) => Number(q.in) - Number(p.in) || p.t - q.t);
    // the tall ones (a lookout, the banner, a line or a rack of cloths) never in the strip between the camera and the camp's way in
    const tall = scene !== 'cart' && scene !== 'woodpile' && scene !== 'table' && scene !== 'well' && scene !== 'garden';
    for (const { x, z, in: inView } of tries) {
      if (!ok(x, z, r) || (tall && Math.abs(x - camp.x) < 6.5 && z > camp.z + 4.5)) continue;
      // in the view: its front to the camera, turned a little towards the camp's middle line; else its front towards the middle
      const yaw = inView ? Math.max(-0.5, Math.min(0.5, (camp.x - x) / 12)) + (hv(x, z) - 0.5) * 0.3 : Math.atan2(camp.x - x, camp.z - z) + (hv(x, z) - 0.5) * 0.6;
      scenes.push({ scene, x, z, r, yaw, v: hv(x, z, 1) });
      break;
    }
  });
  const foot: CampPlan['foot'] = [];
  for (const s of scenes) {
    foot.push({ x: s.x, z: s.z });
    for (let j = 0; j < 6; j++) foot.push({ x: s.x + Math.sin(j * 1.047) * s.r * 0.7, z: s.z + Math.cos(j * 1.047) * s.r * 0.7 });
  }
  return { scenes, foot };
}

/** Builds the planned scenes: `part(x, z, yaw)` gives a prop's parts in the chapter's colours. */
export function drawCamp(plan: CampPlan, part: (x: number, z: number, yaw: number) => Put) {
  for (const s of plan.scenes) {
    const P = part(s.x, s.z, s.yaw);
    if (s.scene === 'cart') handcart(P, s.v);
    else if (s.scene === 'washing') washingLine(P, s.v);
    else if (s.scene === 'woodpile') woodpile(P);
    else if (s.scene === 'rack' || s.scene === 'hides') dryingRack(P, s.scene === 'hides');
    else if (s.scene === 'table') campTable(P);
    else if (s.scene === 'well') smallWell(P);
    else if (s.scene === 'lookout') lookout(P);
    else if (s.scene === 'banner') campBanner(P);
    else garden(P);
  }
}
