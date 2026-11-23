// Pictures of the Climb's places from above (2026-11-23, "The places' ground": src/tower/world/plazas.ts). A body for world-shots.py on
// the game page:
//   python -I pipeline/tools/world-shots.py pipeline/tools/climb-places.js --page /game --port 5182 --out docs/tower/places --size 900x600
// `window.__placesFloors` picks the floors (default 1 and 4), `window.__placesTag` a prefix for the names (`before-`), `window.__placesSkip`
// place ids to leave out (default the camp). One shot a place, `<tag>p<n>-<id>`, from above and a little south (as the game looks).
eval(await (await fetch('/pipeline/tools/world-tool.js')).text());
const st = document.createElement('style');
st.textContent = '*{animation:none!important}';
document.head.append(st);
const FLOORS = window.__placesFloors ?? [1, 4];
const TAG = window.__placesTag ?? '';
const SKIP = window.__placesSkip ?? ['camp'];
const out = [];
for (const n of FLOORS) {
  await _world({ floor: n, hero: 'Lyra' });
  _world.packs(false);
  const api = window.game?.api ?? { heroMode: vfx.heroMode };
  const cam = api.heroMode.host?.camera ?? api.camera;
  const f = _world.game().floor;
  for (const p of Object.values(f.places)) {
    if (SKIP.includes(p.id)) continue;
    _world.go(p.x + 1.5, p.z + p.r - 0.5);
    _world.step(0.6);
    _world.step(0.1);
    for (const d of document.querySelectorAll('body > div')) if (/Choose a side|Two banners|KEEPER|Take:/.test(d.textContent ?? '') && !/Lyra|Bram/.test(d.textContent ?? '')) d.style.display = 'none';
    cam.position.set(p.x + 3, 17 + p.r * 0.6, p.z + 13 + p.r * 0.5);
    cam.lookAt(p.x, 0, p.z);
    cam.updateMatrixWorld();
    api.render();
    await __shot(`${TAG}p${n}-${p.id}`);
    out.push(`${n} ${p.id} ${p.x.toFixed(0)},${p.z.toFixed(0)} r${p.r}`);
  }
}
_world.end();
return out;
