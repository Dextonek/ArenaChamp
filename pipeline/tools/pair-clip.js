// Two spells (an old version and a new one) filmed side by side with the same target and camera, frame by frame
// o.settings: one object per column, merged into the effect's settings before it plays (e.g. [{look:'classic'},{look:'stylized'}]
// with the same label twice: a hero spell's two looks).
// through vfx.scrub, each frame sent to the frame sink (pipeline/tools/frame-sink.mjs) as <name>_0001.jpg ...
// In the tool page: await import("/pipeline/tools/pair-clip.js"); _pairClip(name, [oldLabel, newLabel], seconds, {fps, dist, h, ty});
// then ffmpeg -framerate <fps> -i <name>_%04d.jpg -c:v libx264 -pix_fmt yuv420p <name>.mp4
window._pairClip = async (name, labels, secs, o = {}) => {
  const gl = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const W = 560, H = 350, fps = o.fps || 24, n = Math.round(secs * fps), port = o.port || 5199;
  const cols = labels.map(() => []);
  let cam = null;
  labels.forEach((label, col) => {
    vfx.arena.caster.group.position.set(...(o.caster || [0, 0, 14]));
    vfx.arena.setCount(o.count || 5);
    if (o.settings) { vfx.selectMode(label); Object.assign(vfx.effect.settings, o.settings[col]); }
    vfx.selfTest(label, 1);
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
    for (let i = 0; i < n; i++) {
      vfx.scrub(i / fps); vfx.render();
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const sw = gl.width, sh = gl.height, ar = W / H; let cw = sw, ch = sw / ar; if (ch > sh) { ch = sh; cw = sh * ar; }
      cv.getContext('2d').drawImage(gl, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, W, H);
      cols[col].push(cv);
    }
  });
  vfx.view.paused = false;
  const out = document.createElement('canvas'); out.width = W * labels.length; out.height = H;
  const g = out.getContext('2d');
  for (let i = 0; i < n; i++) {
    cols.forEach((cs, col) => g.drawImage(cs[i], col * W, 0));
    g.fillStyle = '#fff'; g.font = '18px sans-serif';
    labels.forEach((_, col) => g.fillText(o.names ? o.names[col] : (col ? 'NEW' : 'OLD'), col * W + 8, 22));
    const b = await new Promise((r) => out.toBlob(r, 'image/jpeg', 0.85));
    await fetch(`http://127.0.0.1:${port}/${name}_${String(i + 1).padStart(4, '0')}.jpg`, { method: 'PUT', body: b });
  }
  return n;
};
