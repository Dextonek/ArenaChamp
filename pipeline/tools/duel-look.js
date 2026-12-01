// A hero's spell as the game shows it: a CPU-against-CPU duel on the tool page (the gameplay camera, the real casts and
// recasts), filmed from the moment the hero's side casts `slot`. Each look in `looks` is a column (the effect's
// `settings.look`), each row one moment after the cast; the sheet goes to the frame sink (pipeline/tools/frame-sink.mjs).
// In the tool page: await import("/pipeline/tools/duel-look.js");
//   await _duelLook('isolde-q.jpg', {hero: 'Isolde', foe: 'Brannoc', slot: 0, label: 'icicle', times: [0.2, 0.5, 0.9]});
// The same duel (same seed of the page's random) is replayed for every column, so both looks show the same fight.
window._duelLook = async (name, o) => {
  const gl = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const looks = o.looks || ['classic', 'stylized'], times = o.times, W = 560, H = 350, port = o.port || 5199;
  const out = document.createElement('canvas'); out.width = W * looks.length; out.height = H * times.length;
  const g = out.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, out.width, out.height);
  const d = vfx.duel, info = [];
  const level = o.level || (await import('/src/cpuLevels.ts')).CPU_BALANCE;
  vfx.view.paused = true;
  if (!vfx.duel.on) vfx.setDuel(true, 'run');
  for (let col = 0; col < looks.length; col++) {
    // some spells keep real-time clocks between casts (Isolde's icicle record): let the last column's run out
    if (col > 0) await new Promise((r) => setTimeout(r, o.gap ?? 3500));
    // the same random numbers for every column: the CPU's choices and the arena are the same fight
    let seed = o.seed || 7;
    const rnd = Math.random;
    Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    try {
      d.cpuLevel = level;
      d.opponentChoice = o.foe;
      d.arenaChoice = o.arena || 'random';
      if (vfx.heroPickCtrl.getValue() !== o.hero) vfx.heroPickCtrl.setValue(o.hero);
      d.start('run');
      const rt = d.heroRt;
      let castAt = -1, f = 0, nth = 0;
      const cast0 = rt.cast;
      rt.cast = function (slot, ...rest) {
        if (slot === o.slot && castAt < 0 && ++nth >= (o.nth || 1)) castAt = f;
        return cast0.call(this, slot, ...rest);
      };
      // the look of every effect of this label (both sides reuse one effect a label)
      const setLook = () => { for (const s of vfx.slots.values?.() ?? []) if (s.module?.label === o.label && s.effect?.settings) s.effect.settings.look = looks[col]; };
      const max = (o.maxSeconds || 60) * 60;
      while (castAt < 0 && f < max && !d.result) { setLook(); vfx.step(1 / 60); f++; }
      setLook();
      if (castAt < 0) { rt.cast = cast0; info.push(`${looks[col]}: no cast (${(f / 60).toFixed(1)} s, result ${d.result ? d.result.winner : '-'})`); continue; }
      let row = 0;
      for (let k = 0; row < times.length && k < 600; k++) {
        const t = (f - castAt) / 60;
        if (t >= times[row] - 1e-6) {
          // the game's camera (src/heroMode.ts CAM_OFFSET: 15 m up, 10.5 m back), over the middle of the two
          const h = vfx.arena.caster.group.position, e = d.foe.group.position, c = vfx.controls;
          const mx = (h.x + e.x) / 2, mz = (h.z + e.z) / 2, k = o.zoom || 1;
          c.enableDamping = false; c.object.position.set(mx, 15 * k, mz + 10.5 * k); c.target.set(mx, 0, mz); c.update();
          vfx.render();
          const sw = gl.width, sh = gl.height, ar = W / H; let cw = sw, ch = sw / ar; if (ch > sh) { ch = sh; cw = sh * ar; }
          g.drawImage(gl, (sw - cw) / 2, (sh - ch) / 2, cw, ch, col * W, row * H, W, H);
          g.fillStyle = '#fff'; g.font = '18px sans-serif';
          g.fillText(`${o.names ? o.names[col] : (col ? 'NEW' : 'OLD')}  t=${times[row]}`, col * W + 8, row * H + 22);
          row++;
        }
        vfx.step(1 / 60); f++;
      }
      rt.cast = cast0;
      info.push(`${looks[col]}: cast at ${(castAt / 60).toFixed(2)} s`);
    } finally {
      Math.random = rnd;
    }
  }
  vfx.view.paused = false;
  const b = await new Promise((r) => out.toBlob(r, 'image/jpeg', 0.85));
  await fetch(`http://127.0.0.1:${port}/${name}`, { method: 'PUT', body: b });
  return info.join('; ');
};
