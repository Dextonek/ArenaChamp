// Two spells (an old version and a new one) side by side at the same times, same target and camera, on one sheet.
// o.settings: one object per column, merged into the effect's settings before it plays (e.g. [{look:'classic'},{look:'stylized'}]
// with the same label twice: a hero spell's two looks).
// In the tool page: await import("/pipeline/tools/pair-sheet.js"); _pair([oldLabel, newLabel], [t1, t2, ...]); then
// return "NAME:<slug>|" + _pairOut + " " and decode with python pipeline/tools/decode-sheets.py <saved result> <dir>.
window._pair = (labels, times, o = {}) => {
  const gl = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const W = 560, H = 350, out = document.createElement('canvas');
  out.width = W * labels.length; out.height = H * times.length;
  const g = out.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, out.width, out.height);
  let cam = null; const res = [];
  labels.forEach((label, col) => {
    vfx.arena.caster.group.position.set(...(o.caster || [0, 0, 14]));
    vfx.arena.setCount(o.count || 5);
    if (o.settings) { vfx.selectMode(label); Object.assign(vfx.effect.settings, o.settings[col]); }
    const r = vfx.selfTest(label, 5); res.push([label, r.ok, r.arenaHits, r.errors.length, r.nanFrames, r.singularFrames]);
    vfx.view.paused = true; vfx.scrub(0.05);
    if (!cam) {
      const P = vfx.effect.ctx.point, F = vfx.effect.ctx.from;
      let dx = F.x - P.x, dz = F.z - P.z, L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
      const d = o.dist || 15, h = o.h || 6.5, ty = o.ty || 2;
      cam = [[P.x + dx * d - dz * d * 0.35, h, P.z + dz * d + dx * d * 0.35], [P.x, ty, P.z]];
      // o.game: the game's camera (src/heroMode.ts CAM_OFFSET, 15 m up and 10.5 m back) over the middle of caster and aim, times o.game
      // o.camAt: [x, z] the game camera looks at instead (a spell whose moment is away from the aim, e.g. Isolde's Shatter)
      if (o.game) { const mx = o.camAt ? o.camAt[0] : (P.x + F.x) / 2, mz = o.camAt ? o.camAt[1] : (P.z + F.z) / 2; cam = [[mx, 15 * o.game, mz + 10.5 * o.game], [mx, 0, mz]]; }
    }
    const c = vfx.controls; c.enableDamping = false; c.object.position.set(...cam[0]); c.target.set(...cam[1]); c.update();
    times.forEach((t, i) => {
      vfx.scrub(t); vfx.render();
      const sw = gl.width, sh = gl.height, ar = W / H; let cw = sw, ch = sw / ar; if (ch > sh) { ch = sh; cw = sh * ar; }
      g.drawImage(gl, (sw - cw) / 2, (sh - ch) / 2, cw, ch, col * W, i * H, W, H);
      g.fillStyle = '#fff'; g.font = '18px sans-serif';
      g.fillText((o.names ? o.names[col] : (col ? 'NEW' : 'OLD')) + '  t=' + t, col * W + 8, i * H + 22);
    });
  });
  vfx.view.paused = false;
  window._pairOut = out.toDataURL('image/jpeg', 0.82);
  return JSON.stringify(res) + ' bytes=' + window._pairOut.length;
};
