# How we used vfx.lab (the stylized effect layers)

Notes on everything we took from github.com/spellbound-labs/vfx.lab, what we built with it, what we learned, and how to use it
again. Written 2026-12-01. The work log with dates is in `docs/STATUS.md` ("Stylized effect layers from vfx.lab"). The pictures
and clips are on the page `docs/spells/stylized/index.html`.

## 1. What the repo is, and what we took

vfx.lab is a browser effect editor by Spellbound Labs, under the MIT licence. Its effects are data: a list of layers, each a
mesh, a ribbon or a particle system, drawn by its own shaders and edited with sliders.

The user asked whether it was good research (2026-11-30). The verdict was to take three parts and leave the editor:

- **The editor itself was not taken.** It is built on an old three.js (r128). Its effects are data-driven layers, while our
  spells are code, and their rules (hits, timing, telegraphs) are part of that code. Its ready-made looks and its very bright
  defaults go against `docs/ART_BIBLE.md`, which allows white only in the core, one dark layer, and no white-out blobs.
- **Three drawing layers were taken**, rewritten in TypeScript for our three.js. They are in `src/effects/stylized/`, with the
  licence in `LICENSE-vfxlab` beside them and the credit at the head of `index.ts` and `core.ts`. MIT asks only for that notice
  to be kept with the code.

| File | What it gives |
|---|---|
| `surface.ts`, `SurfaceMesh` | Rings, discs, cylinders (columns), spheres, domes, tori, planes, spike stars (`spikes`) and ground blades (`burst`), all drawn by one shader. The shader moves a noise (`clouds`, `flames`, `cells`, `sigil`, `streaks`, `waves`, `dots`, `none`) and cuts it at a threshold, so the shape burns away. It also steps colours into flat bands, lights the edge, adds a thin white core, and takes its colour from a drawn gradient. |
| `ribbon.ts`, `Ribbon` | Trails, slashes, beams and lightning along a path. In `travel` mode the head runs along the path and the tail follows; in `full` mode the whole path is drawn. Options: `helix` (threads winding round), `strands`, `jitAmp`/`jitFreq`/`jitRate` (lightning jitter), `pin` (pinned ends) and `tailErode` (the tail burns away first). |
| `particles.ts`, `GpuParticles` | Particles computed on the graphics card, with every frame a pure function of time, so a spell can be scrubbed exactly. It has drawn size and alpha curves and 18 sprite shapes (`diamond`, `streak`, `shard`...), `burst` or `stream`, `converge` (pull in to a point), `orbit`, gravity, drag and turbulence. It is not our `Emitter`. |
| `path.ts`, `PathData` | A path baked into a small float texture, which the ribbon and the particles read on the graphics card. |
| `core.ts` | Shared helpers: `cv(...)` (a drawn curve), `gr(...)` (a gradient), `CURVES`, a seeded random stream, easings, and the ramp texture that carries the curves and gradients to the graphics card. |
| `look.ts` (ours, added 2026-12-01) | The `?fx=old` switch for the heroes that have both looks (section 5). |

**Changed on the way in:** gradients are written as sRGB hex codes like everywhere else here, but the ramp stores them linear.
Our frame is drawn linear into a half-float target and converted at the end (`src/post.ts`), so this keeps the colours as written.

## 2. How to use the layers in a spell

The pattern every stylized spell follows (see `src/spells/targeted/glacialRicochetStylized.ts`, or the smaller
`src/heroes/frost/stylized.ts`):

1. **Build the layers once**, in the constructor, and add each one's `.obj` to the effect's `group`. Add dark (normal-blended)
   layers first.
2. **Place them** in `cast()` or at the moment they start:
   - set `layer.o.start` (seconds on the effect's own clock) and `layer.o.dur`;
   - set `layer.obj.position`;
   - for a ribbon: `path.set([...points])`, then `ribbon.sync()`;
   - for particles: `particles.emit(origin, path?)`.
3. **Draw them** every frame with `layer.update(time)`, where `time` is the effect's clock. A layer is hidden outside its
   start-to-end window. `hide()` hides it at once, for example in `reset()` or when a spell fizzles.
4. **Keep one `TONE` table** at the top of the spell (intensity, core, size per layer), so toning is done in one place.

Things that bite:

- **One particle system per place.** `GpuParticles.emit` lays out the whole buffer again, so a spell with several targets needs
  one instance per target, or a pool (`BurstPool` in `src/heroes/frost/stylized.ts`).
- **Sizes are radii.** A `disc` or `ring` of size 2 reaches 2 m from its centre. In the game a ring on the floor reads as a hit
  area, so a sigil or ring must sit at the telegraph's radius or inside it, never wider.
- **Following a moving body.** The layers read only the clock, so moving `obj.position` every frame is fine. A ribbon whose ends
  move needs `path.set` every frame while it runs (Hoarfrost does this for its 0.3 s streak).
- **Never make a texture, material or geometry in the middle of a fight.** three.js draws a random number for the id of every
  new texture, material and geometry. The game's fights run on seeded dice (the speed tests and the simulator check a fight's
  "print"), so one object made mid-fight moves every die after it, and the fight comes out different. Build everything in the
  constructor. Keep each particle system's `count` fixed, because a new count builds new buffers. `GpuParticles` makes its buffers
  and its fallback path up front for this reason.
- **Online duels are not tested yet.** The layers are a pure function of time and their own seeded random stream, so both
  screens should draw the same thing, but no online duel with Isolde has been played since the change.

## 3. What we built with it

| When | What | Where |
|---|---|---|
| 2026-11-30 | First sample: Starbreaker Lance rebuilt with the layers, beside the original | `src/spells/targeted/starbreakerLanceStylized.ts` |
| 2026-11-30 | Five more samples ("make like 5 more effect ... and make before and after"): glacial ricochet, cataclysm sigil, abyssal gaze, tempest lattice, ember comet | `src/spells/targeted/*Stylized.ts`, each `(stylized)` on the tool page only |
| 2026-11-30 | Two toning passes ("Tone the weak ones") | the `TONE` tables; `docs/spells/stylized/tone-pass.jpg` |
| 2026-12-01 | The first game hero in the new look: Isolde, the Winter Warden ("Yes, pick a hero") | `src/heroes/frost/stylized.ts` and her four spells |

Each sample kept the original's targeting, timeline, `ctx.hit` calls, telegraphs and camera, and passed the tool's self-test
with the same hit counts, also after the targets were shuffled. Only the drawing changed.

## 4. What we learned about the look (art bible rules in practice)

- **The repo's bright defaults white out impacts.** The first Starbreaker took over vfx.lab's intensities, and the impact went
  white. Every layer was then toned down to about the old spell's brightness.
- **Gradients that start at the core colour make white stars.** Spike stars and ground blades whose gradient began at
  white looked like white blobs. Start them at `hot` and go to `body` (`gr(hot, body, body)`), and keep `core` at 0 or close.
- **Cap a trail's gradient at `hot`.** An additive trail passing over a body that is flashing white from a hit sums to pure
  white. Isolde's Icicle trail uses a gradient from `dark` to `body` to `hot`, with no core.
- **One dark layer per spell.** A normal-blended scorch, or for the void spell its collapsing sphere, gives the bright layers
  something to read against. A second dark layer (the abyssal beam's dark sleeve) muddied it and became a deep violet glow.
- **Old solid parts can steal the flash.** In Glacial Ricochet, the original's ice crown flared to emissive 1.6 at each hit. The
  new layers now carry the flash and the solid ice stays dim, so it reads as shapes.
- **Tool camera vs game camera.** The samples were toned in the tool's close camera, about 15 m away. From the game's camera
  (15 m up, 10.5 m back, `src/heroMode.ts` `CAM_OFFSET`), thin ribbons almost vanish. Isolde's Icicle trail had to be about twice
  as wide and long as the tool samples' trails. Always check a game spell from the game camera (section 6).
- **How to find what is white.** Hide each layer in turn and count the near-white pixels (all channels above 235). The layer
  whose hiding removes them is the culprit.
- **Wait before measuring brightness.** The impact flash in `src/post.ts` (`uFlash`) is kicked by a shake jump and decays in
  real time, `exp(-dt*14)`. A frame rendered right after a scrub is brighter than in play, so wait about 200 ms and render again
  before counting pixels.

## 5. In the game: Isolde, and the `?fx=old` switch

- **Isolde's pieces** live in `src/heroes/frost/stylized.ts`, built from the layers and her palette (`FS`, from her `FROST`):
  - `FrostGather`: an orb and motes at the hand;
  - `FrostTrail`: a ribbon plus dust;
  - `FrostBurst`: a sigil, a crystal ring, a dome, ground blades, a star, the dark scorch, a light column, sparks and glints,
    each optional and sized by the hit's radius;
  - `BurstPool`: several bursts for repeated hits.
- **Her own ice stays:** `IceCrystals`, `FrostFerns`, `RimeSleeves` and `FrostBreath` from `parts.ts`. The new pieces replace
  only the generic pop stars, streaks and hand flares.
- **The rules did not change.** Each spell has a `settings.look`, either `'stylized'` or `'classic'`, and every new line sits
  behind `if (this.styl)`. Hits, projectiles, the icicle record, timings and telegraphs are the same code for both looks.
- **The switch:** the game uses `'stylized'` unless the address says `?fx=old` (`src/effects/stylized/look.ts`), the same way
  `?figs=old` shows the older models. On the tool page each spell's panel has a `look` dropdown.
- **No stutter on the first cast.** The fight's warm-up (`runtime.ts` `warmUp`) compiles the effects' shaders behind the loading
  page. The particle shader was still built again at Isolde's first cast, because before its first `emit` the particle mesh had
  an empty geometry, and the warm-up compiled a different variant. `GpuParticles` now allocates its real buffers in the
  constructor. Measured in a CPU duel, Isolde against Brannoc, counting shader programs linked after the warm-up: 9 with the old
  look and 9 with the new one. Those 9 come from older parts of the game.
- **Same fights.** The fight simulator (`python pipeline/sim/sim.py hero Isolde --browser msedge`, and `--query fx=old` for the
  old look; 80 fights each) gave 30.0 % ± 10.0 wins with the new look and 37.5 % ± 10.6 with the old, and the same damage from
  each spell. That is inside the noise, and she was already marked weak before. The speed test's Harbour duel, which has
  Isolde in it, plays the same fight in both looks (print `d8b98583`).
- **Phone cost** (`perf.py scenes --profiles phone-4x --scenes duel-harbour`, through `heavy.py`, two runs of each look; force a
  look with `--set "{\"globals\":{\"FX_LOOK\":\"classic\"}}"`):

  | Look | Median frame | p99 | Longest | Draw calls |
  |---|---|---|---|---|
  | Old | 29.9 and 33.4 ms | 98.0 and 118.6 ms | 152.9 and 173.7 ms | 204 |
  | New | 33.6 and 32.6 ms | 111.2 and 150.6 ms | 182.7 and 226.2 ms | 210 |

  The medians overlap. The slowest frames were higher with the new look in both runs; with two runs that is not settled, and
  more runs are needed before calling it free. The new look also allocates a little more memory (about 1.3 MB/s more).
- **Glare in a real duel.** Isolde fought Brannoc at melee range, filmed with `_duelLook`. Hiding all the new layers removes only
  about 5 to 15% of the near-white pixels. The rest is shared with the old look (Brannoc's spells, her own ice and rime). The
  exception is the Icicle's trail, at the moment it passes through a body that is flashing white from the hit.

## 6. Tools made for this work

| Tool | What it does |
|---|---|
| `pipeline/tools/pair-sheet.js` | `_pair(labels, times, {dist, h, ty, caster, game, settings, names})`: the old and new versions side by side at the same moments, with the same target and camera, as one sheet in `_pairOut`. `settings` gives each column its own settings, for example `[{look:'classic'},{look:'stylized'}]` with the same label twice. `game: k` uses the game's camera, `camAt: [x, z]` points it at a spot (Isolde's Shatter is 11 m out). |
| `pipeline/tools/pair-clip.js` | `_pairClip(name, labels, secs, {fps, ...})`: the same as a clip, each frame sent to the frame sink as `name_0001.jpg`... |
| `pipeline/tools/duel-look.js` | `_duelLook(name, {hero, foe, arena, slot, label, times, zoom})`: a real CPU-against-CPU duel filmed through the game camera from the moment the hero casts `slot`, one column for each look. |
| `pipeline/tools/frame-sink.mjs` | Receives the pictures: `PUT /<name>`; `GET /quit` stops it. It stops by itself after 9 minutes. |

Clip encoding: `ffmpeg -framerate 24 -i name_%04d.jpg -c:v libx264 -crf 23 -pix_fmt yuv420p name.mp4`. Send the picture from the
page as a blob to the sink rather than returning it as text: a returned image fills the conversation.

## 7. To do the next hero

1. Pick a hero whose element matches a toned sample. Leave alone heroes another session is editing.
2. Make `src/heroes/<theme>/stylized.ts` with the hero's palette. Copy the shape of the frost pieces and tone from them.
3. In each spell:
   - add `look: Look` (default `defaultLook()`) to the settings and a `look` dropdown to the panel;
   - add the pieces' objects to the group;
   - `fire` them where the old pop, streak or flash was;
   - `update` them every frame, and `hide` them in `reset()`;
   - hide only the generic old parts that the new ones replace.
4. Check:
   - the self-test in both looks, with the same hits, also after `vfx.arena.shuffle()`;
   - the speed test's print must be the same in both looks; if it differs, something is created mid-fight (section 2);
   - sheets from the game camera at its real distance (`game: 1`), and close ones (`game: 0.4, camAt: [x, z]`) for detail; half the
     distance (`game: 0.5`) makes a spell look bigger than a player sees it (docs/knowledge/vfx-critique.md); clips at `fps: 60`;
   - a duel film (`_duelLook`);
   - the shader count after the warm-up;
   - the fight simulator, run with `--browser msedge` on this computer, which has Edge and not Chrome.
5. Add an entry to the change log (`src/game/changelog.ts`) once the user has agreed the look.
