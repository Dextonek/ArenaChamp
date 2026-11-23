// A look round the Climb for what still wants a touch (2026-11-23, the user: "lets look at more things in tower that need touch"):
// per floor, the whole page as a player sees it (HUD, cards, the map) at the start, the camp, the map, a giver's card, the hunting
// plain, and every room behind the floor's doors a moment after it opens. A body for world-shots.py (it needs a dev server up):
//
//   python -I pipeline/tools/world-shots.py pipeline/tools/climb-touch-survey.js --page /game --port 5182 --out docs/tower/touch/desktop
//   ... --size 390x844 --touch --out docs/tower/touch/phone       (the phone)
//
// window.__touch = { floors: [...] } picks the floors (default 4, 14, 24, 34, 44).
eval(await (await fetch('/pipeline/tools/world-tool.js')).text());
const st = document.createElement('style');
st.textContent = '*{animation:none!important;transition:none!important}';
document.head.append(st);
const { PLAINS } = await import('/src/tower/world/plains-table.ts');
const FLOORS = window.__touch?.floors ?? [4, 14, 24, 34, 44];
const out = {};
const closeCards = (z) => { try { z.hud.closeCard(); } catch (e) { /* none */ } for (const b of document.querySelectorAll('button')) if (/^(Begin|Go|Start|OK|Close|Continue|Onward)$/i.test(b.textContent.trim()) && b.offsetParent) b.click(); };
const frames = (s) => _world.step(s);
for (const n of FLOORS) {
  const rec = { shots: [], errors: [] };
  try {
    await _world({ floor: n, hero: 'Lyra', mode: 'play' });
    let g = _world.game(), z = g.zone, def = g.floor;
    frames(1.2);
    await __shot(`f${n}-start`); rec.shots.push('start');
    closeCards(z); frames(0.5);
    for (let i = 0; i < 60 && !g.map?.shown; i++) { frames(0.1); await new Promise((r) => setTimeout(r, 100)); }
    await __shot(`f${n}-camp`); rec.shots.push('camp');
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM', key: 'm', bubbles: true })); frames(0.3);
    await __shot(`f${n}-map`); rec.shots.push('map');
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM', key: 'm', bubbles: true })); frames(0.2);
    const giver = def.people.find((p) => p.quests.includes('hunt')) ?? def.people.find((p) => p.role === 'giver');
    if (giver) {
      _world.go(giver.at.x + Math.sin(giver.face) * 2.2, giver.at.z + Math.cos(giver.face) * 2.2); frames(0.6);
      try { z.people.talk(giver.id); } catch (e) { rec.errors.push(String(e)); }
      frames(0.3); await __shot(`f${n}-card`); rec.shots.push('card'); closeCards(z); frames(0.3);
    }
    const plain = PLAINS[n];
    if (plain) {
      const ux = -plain.x, uz = 7 - plain.z, ul = Math.hypot(ux, uz) || 1;
      _world.go(plain.x + (ux / ul) * (plain.r - 3), plain.z + (uz / ul) * (plain.r - 3)); frames(1.5);
      await __shot(`f${n}-plain`); rec.shots.push('plain');
    }
    // every room behind a door: opened, a moment later
    for (const d of def.doors) {
      try {
        await _world({ floor: n, hero: 'Lyra', mode: 'play' });
        g = _world.game(); closeCards(g.zone); frames(0.3);
        g.door = d; g.tick(0);
        for (let i = 0; i < 40; i++) { frames(0.1); if (i % 10 === 9) await new Promise((r) => setTimeout(r, 200)); }
        await __shot(`f${n}-room-${d.piece}`); rec.shots.push(`room-${d.piece}`);
      } catch (e) { rec.errors.push(`${d.piece}: ${String(e).slice(0, 160)}`); }
    }
  } catch (e) { rec.errors.push(String(e?.stack ?? e).slice(0, 300)); }
  out[n] = rec;
  try { _world.end(); } catch (e) { /* none */ }
}
return out;
