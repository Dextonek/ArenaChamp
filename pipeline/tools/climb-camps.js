// Pictures of the Climb's camps (2026-11-23, "Varied camps": src/tower/world/campDress.ts). A body for world-shots.py on the game page:
//   python -I pipeline/tools/world-shots.py pipeline/tools/climb-camps.js --page /game --port 5182 --out docs/tower/camps --size 960x600
// `window.__campFloors` (set by a prelude) picks the floors; by default three of each chapter. For each floor two shots: `c<n>-high`
// (from above the hero's way in, the whole camp) and `c<n>-game` (the game's own camera, the hero at the start). Returns each floor's
// scenes (from the zone's `userData.camp`).
eval(await (await fetch('/pipeline/tools/world-tool.js')).text());
const st = document.createElement('style');
st.textContent = '*{animation:none!important}';
document.head.append(st);
const FLOORS = window.__campFloors ?? [1, 4, 7, 11, 14, 17, 21, 24, 27, 31, 34, 37, 41, 44, 47];
// `window.__campOff`: the camps as they were (no scenes), the shots named `before-c<n>-...`
globalThis.__noCampDress = !!window.__campOff;
const TAG = window.__campOff ? 'before-' : '';
const out = [];
for (const n of FLOORS) {
  await _world({ floor: n, hero: 'Lyra' });
  _world.packs(false);
  const api = window.game?.api ?? { heroMode: vfx.heroMode };
  const cam = api.heroMode.host?.camera ?? api.camera;
  const f = _world.game().floor;
  let root = api.arena.caster.group; while (root.parent) root = root.parent;
  let scenes = null;
  root.traverse((o) => { if (o.userData?.camp && !scenes) scenes = o.userData.camp; });
  const cx = f.camp.x, cz = f.camp.z - 2;
  api.heroMode.setZoom(0.55);
  _world.go(f.start.x, f.start.z);
  _world.step(0.6);
  _world.step(0.1);
  for (const d of document.querySelectorAll('body > div')) if (/Choose a side|Two banners|KEEPER|Take:/.test(d.textContent ?? '') && !/Lyra|Bram/.test(d.textContent ?? '')) d.style.display = 'none';
  await __shot(`${TAG}c${n}-game`);
  cam.position.set(cx + 4, 15, cz + 15);
  cam.lookAt(cx, 0, cz - 0.5);
  cam.updateMatrixWorld();
  api.render();
  await __shot(`${TAG}c${n}-high`);
  // close: each scene from 5 m off on the camp's side (its front), a little above
  for (const [k, sc] of (scenes ?? []).entries()) {
    const ex = f.camp.x - sc.x, ez = f.camp.z - 2 - sc.z, el = Math.hypot(ex, ez) || 1;
    cam.position.set(sc.x + (ex / el) * 4.6 + 1.2, 3.0, sc.z + (ez / el) * 4.6 + 1.2);
    cam.lookAt(sc.x, 0.9, sc.z);
    cam.updateMatrixWorld();
    api.render();
    await __shot(`${TAG}c${n}-s${k}`);
  }
  out.push({ n, camp: [cx, cz], scenes: (scenes ?? []).map((s) => `${s.scene} ${s.x.toFixed(1)},${s.z.toFixed(1)}`) });
}
_world.end();
globalThis.__noCampDress = false;
return out;
