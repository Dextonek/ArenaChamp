# Our own spell VFX, audited as a game-VFX mentor would (Arena of Kits, 2026-12-02)

Scope: how our spell effects are built, judged and shown today, and where a mentor would likely push back. Read-only audit of
our own files; no web sources. Every "source" below is a repo file with line numbers (from Read or `grep -n`), a symbol name
(where read through `sed`), or a picture with its time label. Pictures opened by eye: `docs/spells/stylized/isolde/q-icicle.jpg`,
`q-shatter.jpg`, `w-hoarfrost.jpg`, `e-rime-armour.jpg`, `r-winters-shatter.jpg`, `docs/spells/stylized/tone-pass.jpg`,
`docs/spells/stylized/ember-comet-before-after.jpg`. The other five sample sheets and all `.mp4` clips were NOT viewed.

Short glossary: "the kit" = the stylized layers ported from vfx.lab (`src/effects/stylized/`: `SurfaceMesh`, `Ribbon`,
`GpuParticles`); "the samples" = six tool-page spells rebuilt with them; "Isolde" = the first game hero in that look (frost).

---

## 1. Timing: anticipation, impact and dissipation

### Takeaway
Anticipation exists in every Isolde spell (0.15 to 0.8 s), but the impact itself is one undivided frame: her shared hit piece
(`FrostBurst`) starts every layer, dark and bright, on the same frame at full visibility, with no hold, no anti-flash and no
staggered decay inside it. Only the R has an impact frame. The tool-page samples are much longer showpieces (3 to 5.4 s).

### Cited Findings
**Isolde's four spells (game timings)**

| Spell | Anticipation | Impact | Dissipation / clean | Source |
|---|---|---|---|---|
| Q Icicle | 0.3 s wind-up at the hand (`ICICLE_WIND`), stylized `FrostGather` orb and motes for that 0.3 s | flies 11 m at 22 m/s (0.5 s); shake 0.1 at release, 0.14 per pierce, 0.08 at the stick | `TAIL` 0.9 s after it sticks; doc says clean by about 1.5 s | [trait.ts:20-22](C:/VFXTool/src/heroes/frost/trait.ts); [icicle.ts:48-51,196,291,323,335](C:/VFXTool/src/heroes/frost/spells/icicle.ts) |
| Q recast, Shatter | 0.15 s crack flare (`SHATTER_T`) | burst at 0.15 s, shake 0.28 | effect lasts 1.0 s; stylized sigil and scorch `linger: 0.85` | [icicle.ts:48,50,120,342-354](C:/VFXTool/src/heroes/frost/spells/icicle.ts) |
| W Hoarfrost | 0.45 s (`HIT_T`); trail reaches the target at 0.3 s; floor sigil from 0 s | bite at 0.45 s | `DURATION` 1.4 s; sigil `linger: HIT_T + 0.5` (0.95 s) | [hoarfrost.ts:30-33,64-69,110-112](C:/VFXTool/src/heroes/frost/spells/hoarfrost.ts) |
| E Rime Armour | grows over 0.4 s (`GROW_END`) | none (a 3 s buff) | shell `dur = END + 0.15`; end burst at 3 s; `DURATION` 3.7 s | [rimeArmour.ts:30-32,118-121](C:/VFXTool/src/heroes/frost/spells/rimeArmour.ts) |
| R Winter's Shatter | 0.8 s (`WINTER_WIND`): fist closes, rime climbs, screen darkens to 0.28, floor sigil from 0 s | strike at 0.8 s, impact frame `[1]` for 0.04 s, shake 0.45; second burst at 1.05 s (`BURST_T`) | `DURATION` 1.7 s; sigil `linger: HIT_T + 0.9` (1.7 s) | [trait.ts:33](C:/VFXTool/src/heroes/frost/trait.ts); [wintersShatter.ts:34-37,75-85,256,265-268](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts) |

**Inside her shared hit piece (`FrostBurst.fire`)**
- Every layer gets the same `start = t`. Durations: scorch and sigil = `linger`, ring 0.5 s, blades 0.5 s, dome 0.16 s, column
  0.9 s, star 0.28 s; sparks and glints are emitted on the same call — [stylized.ts:222-238](C:/VFXTool/src/heroes/frost/stylized.ts).
- Particle lives: sparks 0.25 to 0.7 s, glints 0.5 to 1.0 s — [stylized.ts:204,212](C:/VFXTool/src/heroes/frost/stylized.ts).
- Visibility curves start at 1 on the first frame for the scorch, sigil, ring, blades, dome and star (`visCurve: cv(0, 1, ...)`;
  `cv` is time/value pairs, [core.ts:20-25](C:/VFXTool/src/effects/stylized/core.ts)) — [stylized.ts:146,154,162,172,180,197](C:/VFXTool/src/heroes/frost/stylized.ts).
- Size curves: the star keeps growing (`cv(0, 0.1, 0.25, 0.9, 1, 1.1)`) and the dome too (`cv(0, 0.25, 0.25, 1, 1, 1.25)`), so
  neither holds a shape. The sigil plateaus from 20% of its life (`cv(0, 0.5, 0.2, 1, 1, 1.03)`) — [stylized.ts:154,180,196](C:/VFXTool/src/heroes/frost/stylized.ts).
- Curves are monotone cubics through the keys (smooth, no overshoot), so easing is built in — [core.ts:68-90](C:/VFXTool/src/effects/stylized/core.ts).
- The stylized look switches off the old hard pop star at Icicle hits (`if (this.styl) this.pop.set(this.hitPos, 1e-3, 0, 0.3)`),
  the pop at the Hoarfrost bite, and the hand flare and chest star at the R strike — [icicle.ts:369-371](C:/VFXTool/src/heroes/frost/spells/icicle.ts);
  [hoarfrost.ts:204](C:/VFXTool/src/heroes/frost/spells/hoarfrost.ts); [wintersShatter.ts:287,302-309](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts).
- Only the R uses screen effects: darken to 0.28 and a single impact-frame type `[1]` for 0.04 s — [wintersShatter.ts:265-268](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts).
  Q and W only shake (W: 0.16 at the bite) — [icicle.ts:291,323,335,353](C:/VFXTool/src/heroes/frost/spells/icicle.ts); [hoarfrost.ts:222-223](C:/VFXTool/src/heroes/frost/spells/hoarfrost.ts).

**Our own timing rules, for comparison**
- "Stagger layers by 2–3 frames, each with its own lifetime ... Everything at t = 0 reads as one sprite" — [VFX_PRINCIPLES.md:45-46](C:/VFXTool/docs/VFX_PRINCIPLES.md).
- Decay order flash 0.1 s, ring 0.5 s, sparks 1 s, smoke 2–3 s, ground mark longest — [VFX_PRINCIPLES.md:18-19](C:/VFXTool/docs/VFX_PRINCIPLES.md).
- "Pop at ~70% of final size in one frame, add the dark core 2 frames later" — [VFX_PRINCIPLES.md:220-221](C:/VFXTool/docs/VFX_PRINCIPLES.md).
- "Anti-flash": one darker frame before a whiteout — [VFX_PRINCIPLES.md:205-206](C:/VFXTool/docs/VFX_PRINCIPLES.md).
- "A dead beat between two hits" of 0.1–0.15 s — [VFX_PRINCIPLES.md:138-139](C:/VFXTool/docs/VFX_PRINCIPLES.md); ART_BIBLE do/don't "a dead beat before the real hit" — [ART_BIBLE.md:179](C:/VFXTool/docs/ART_BIBLE.md).
- Ground spell guideline ~1 s anticipation, ~0.75 s climax, ~2 s aftermath — [VFX_PRINCIPLES.md:158-159](C:/VFXTool/docs/VFX_PRINCIPLES.md).

**Samples (tool page only), constants as written**
- Starbreaker: charge 1.0 s, flight 0.38 s, aftermath 2.4 s (about 3.8 s) — `defaultStarbreakerLance` in [starbreakerLance.ts:28-29](C:/VFXTool/src/spells/targeted/starbreakerLance.ts); [starbreakerLanceStylized.ts:20,78-79](C:/VFXTool/src/spells/targeted/starbreakerLanceStylized.ts).
- Ember Comet: main hit 0.9 s, aftershocks 1.25 and 1.5 s, total 3.0 s — [emberCometStylized.ts:22-23,159-161](C:/VFXTool/src/spells/targeted/emberCometStylized.ts).
- Cataclysm Sigil: main impact 2.2 s, satellites 2.5–2.95 s, total 5.4 s — [cataclysmSigilStylized.ts:21-29](C:/VFXTool/src/spells/targeted/cataclysmSigilStylized.ts).
- Tempest Lattice: chain starts 0.35 s, implode 0.35 s, three impact frames 0.15 s, aftermath 2.0 s — [tempestLatticeStylized.ts:27-31](C:/VFXTool/src/spells/targeted/tempestLatticeStylized.ts).
- Glacial Ricochet aftermath 1.4 s, tether 0.12 s before each landing — [glacialRicochetStylized.ts:57-58](C:/VFXTool/src/spells/targeted/glacialRicochetStylized.ts).
- Abyssal Gaze: ticks every 0.3 s, snap 0.06, swell 0.15, retract 0.2, aftermath 1.6 s — [abyssalGazeStylized.ts:21-25](C:/VFXTool/src/spells/targeted/abyssalGazeStylized.ts).

### Inferences
- A mentor would likely say the anticipation is fine but the impact "has no shape in time". All layers pop together at full
  opacity, and the dark scorch lands on the same frame as the bright ones. Our own rules (stagger 2–3 frames, dark core 2 frames
  later, anti-flash) are written down but not built into `FrostBurst`, and every Isolde hit goes through it.
- With the hard `StarBurst` pops hidden in the stylized look, Q and W hits have no graphic one-or-two-frame accent left. The
  only sharp beat is camera shake. That runs against "Impact moment: 1–3 frames of something sharp"
  ([VFX_PRINCIPLES.md:17](C:/VFXTool/docs/VFX_PRINCIPLES.md)).
- Because the samples are 3 to 5.4 s showpieces, their toning does not tell us how a 0.15 s Shatter or a 0.45 s Hoarfrost should look.

### Gaps
- Full timelines of Abyssal, Tempest, Glacial and Cataclysm were not traced beyond their constants. Their staggering is not assessed.
- No hit-stop was found in the files checked (`grep` for hitStop/timeScale found only a debug `timeScale` in
  [runtime.ts:448,1149](C:/VFXTool/src/runtime.ts) and two other files not opened). That does not prove the game has none.
- The `.mp4` clips were not watched, so the felt rhythm was not judged.

---

## 2. Readability from the game camera

### Takeaway
We know thin layers vanish from the game camera: the Icicle trail had to be widened to about twice the samples' width. But
our "game camera" sheets are, by our own recipe, taken at half the game's camera distance and cropped to the centre. On them
the old and new looks differ little for W and E, and the red warning zones are the loudest shapes in the frame.

### Cited Findings
- Game camera offset: `CAM_OFFSET = new THREE.Vector3(0, 15, 10.5)` — [heroMode.ts:50](C:/VFXTool/src/heroMode.ts).
- The samples were toned in the tool's close camera, about 15 m away; "thin ribbons almost vanish" from the game camera; the
  Icicle trail "had to be about twice as wide and long as the tool samples' trails" — [vfx-lab.md:89-91](C:/VFXTool/docs/knowledge/vfx-lab.md).
  In code the trail is `width: 0.85, len: 0.5, intensity: 1.1`, against the piece's default `width 0.5, len 0.3` — [icicle.ts:112](C:/VFXTool/src/heroes/frost/spells/icicle.ts); [stylized.ts:79](C:/VFXTool/src/heroes/frost/stylized.ts).
- The sheet tool's `game: k` multiplies the game offset (`[mx, 15 * o.game, mz + 10.5 * o.game]`) — [pair-sheet.js:23-25](C:/VFXTool/pipeline/tools/pair-sheet.js).
  The documented recipe for a hero is `game: 0.5`, which is half the play distance — [vfx-lab.md:160](C:/VFXTool/docs/knowledge/vfx-lab.md).
  Each cell is a centre crop of the canvas to the cell's aspect ratio — [pair-sheet.js:30-31](C:/VFXTool/pipeline/tools/pair-sheet.js).
- `r-winters-shatter.jpg`: the target's upper body is cut off by the top edge of each cell, and the caster shows only as a hat at
  the bottom edge. The effect fills about a tenth of each cell.
- `w-hoarfrost.jpg`: the toon breath cloud is the biggest shape in both columns. The new look adds a thin dotted frost line and
  a small sigil inside the red ring. At t=0.6 and 0.9 the columns are nearly the same.
- `e-rime-armour.jpg`: the new look adds a blue ring at t=0.15 and a faint dome outline from t=0.45 to 2.9. The buff's read still
  comes from the old fern cracks and orbiting crystals, which both columns share.
- `q-icicle.jpg`: in both columns the red line telegraph is the largest and most saturated shape in every frame from t=0.25 to
  t=1. The new trail reads as a dotted line of particles (t=0.5 to 0.8).
- The sheets use the tool page's stand-in figures (red horned dummies, a gold caster), not the real v4 heroes (all opened sheets).

### Inferences
- If the Isolde sheets were taken with the documented `game: 0.5`, every effect looks about twice as large on our review
  pictures as in play. Thin details (sigil runes; glints 0.07–0.17 m, [stylized.ts:213](C:/VFXTool/src/heroes/frost/stylized.ts))
  would then be judged at a size the player never sees. A mentor would ask for full-distance, full-frame, phone-size pictures.
- For W and E, most of the new work is below what a player can perceive at play scale. A mentor would ask whether those layers
  pass our own restraint test: "remove the weakest layer and check whether it got worse"
  ([ART_BIBLE.md:147](C:/VFXTool/docs/ART_BIBLE.md)).

### Gaps
- Which `game` value and canvas size were actually used for the Isolde sheets is not recorded in the files read.
- No picture at the real camera distance or at phone resolution was found under `docs/spells/stylized/`. The perf folder has four
  untracked phone-profile pictures (`docs/perf/img/fx-{old,new,old2,new2}-phone-4x-duel-harbour.jpg`). The one opened,
  `fx-new-phone-4x-duel-harbour.jpg`, shows only the duel's loading title card ("Drowned Harbour", HUD, touch buttons) on black,
  with no spell visible. The other three were not opened.
- The duel films (`_duelLook`) are described in [vfx-lab.md:131-133](C:/VFXTool/docs/knowledge/vfx-lab.md) but none is kept in that
  folder (Glob of `docs/spells/stylized/**` lists only the pair clips and sheets).

---

## 3. Value and colour

### Takeaway
The rules are clear and Isolde mostly follows them (core 0, one dark scorch, the trail capped at `hot`, pink only in glints).
But the toning passes moved the white around rather than removing it. The "now" frames of the tone pass are still white at the
centre, and the brightest white in a real duel is the arena's hit flash on bodies, which no spell controls. Some layers also
get paler as they fade, the opposite of our "bright → dark" exit.

### Cited Findings
- Rules: white only in the hottest few percent, a black or near-black normal-blended shape on every effect, no white-out blob in
  bloom — [ART_BIBLE.md:10-11,100,144-145](C:/VFXTool/docs/ART_BIBLE.md). Frost palette rows — [ART_BIBLE.md:44,53](C:/VFXTool/docs/ART_BIBLE.md).
- Isolde's palette `FS` = the ART_BIBLE "Frost (foil: rime)" row plus `deep` — [stylized.ts:15](C:/VFXTool/src/heroes/frost/stylized.ts) vs [ART_BIBLE.md:53](C:/VFXTool/docs/ART_BIBLE.md).
- Toning lessons: the vfx.lab defaults whited out the first Starbreaker; gradients starting at the core colour make white stars,
  so start at `hot`; cap trails at `hot`; one dark layer per spell (a second muddied Abyssal); old solid parts can steal the
  flash — [vfx-lab.md:79-88](C:/VFXTool/docs/knowledge/vfx-lab.md).
- What the second pass fixed: star gradients now hot → body; Glacial's ice crown emissive 1.6 → 0.7; Abyssal keeps one dark
  layer and a tight helix; Cataclysm's cracks cool through dark red. Still open: the Abyssal target's eye slit reads white at
  the overload — [STATUS.md:45-51](C:/VFXTool/docs/STATUS.md).
- Starbreaker "still white at the centre for ~0.2 s" after toning — [STATUS.md:63-64](C:/VFXTool/docs/STATUS.md). Its sparks
  and edge ribbon still use gradients that start at `'#ffffff'` with `core` 0.5 and 0.8 — [starbreakerLanceStylized.ts:122-123,169-170](C:/VFXTool/src/spells/targeted/starbreakerLanceStylized.ts).
- `tone-pass.jpg`: in the "right now" columns Glacial's last hit (t=2.4, t=2.6) is still a large white bloom, Ember's main
  hit (t=1.1) has a white centre, Cataclysm's impact (t=2.25) has a white column core, and Tempest's after frame (t=2.9) is
  four white star blobs. The left and right columns of each pair look nearly the same at this size.
- Isolde: the star, blades and glints have `core: 0` or 0.05; the trail gradient is `dark → body → hot` with `core: 0`; the
  pink accent sits only in the glints' gradient — [stylized.ts:81,173,198,214](C:/VFXTool/src/heroes/frost/stylized.ts).
  The scorch is the one normal-blended layer (`additive: 0, alpha: 0.7`, dark blues) — [stylized.ts:143-148](C:/VFXTool/src/heroes/frost/stylized.ts).
- The sigil's gradient runs from `FS.body` to `FS.hot` with `gradMap: 'life'`, so it ends paler than it starts —
  [stylized.ts:156](C:/VFXTool/src/heroes/frost/stylized.ts). In the shader, gradient map 0 samples the colour by `lifeCoord`
  (`float gc=uGradMap==0 ? lifeCoord : ...`) — [glsl.ts:69](C:/VFXTool/src/effects/stylized/glsl.ts); [surface.ts:79](C:/VFXTool/src/effects/stylized/surface.ts);
  ramp times "run 0..1 over the ... mesh's life" — [core.ts:114](C:/VFXTool/src/effects/stylized/core.ts). (That 'life' is index 0
  of `GRAD_MAPS` is inferred from it being the default, [surface.ts:51](C:/VFXTool/src/effects/stylized/surface.ts).)
  `q-shatter.jpg` NEW t=0.8 shows a pale, crisp sigil 0.65 s after the hit.
- The kit can step values into flat cel bands (`bands`), but the default is 0, and in Isolde's pieces only the column sets it
  (`bands: 3`) — [surface.ts:35-36,51](C:/VFXTool/src/effects/stylized/surface.ts); [stylized.ts:189](C:/VFXTool/src/heroes/frost/stylized.ts).
- Real-duel glare: hiding all new layers removes only about 5–15% of near-white pixels; the rest comes from the opponent's
  spells and her own older ice and rime. The exception is the Icicle trail passing a body that flashes white from the hit —
  [vfx-lab.md:131-133](C:/VFXTool/docs/knowledge/vfx-lab.md); [STATUS.md:29-31](C:/VFXTool/docs/STATUS.md).
- `q-icicle.jpg` NEW t=0.68 and `w-hoarfrost.jpg` t=0.47 (both columns): the hit target is a white silhouette. ART_BIBLE notes
  "the arena flashes them white each time" — [ART_BIBLE.md:187](C:/VFXTool/docs/ART_BIBLE.md).
- How white was hunted: hide each layer and count pixels with all channels above 235; wait about 200 ms because the post's
  impact flash decays as `exp(-dt*14)` — [vfx-lab.md:92-96](C:/VFXTool/docs/knowledge/vfx-lab.md); [post.ts:210](C:/VFXTool/src/post.ts).
- Per-spell bloom differs: Icicle strength 0.3 and threshold 0.86, Winter's Shatter 0.4 and 0.86, samples 0.6 and 0.82 —
  `icicleModule.bloom` [icicle.ts:391](C:/VFXTool/src/heroes/frost/spells/icicle.ts); [wintersShatter.ts:330](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts); [emberCometStylized.ts:576](C:/VFXTool/src/spells/targeted/emberCometStylized.ts).

### Inferences
- A mentor would probably say the white problem now sits outside the spell: the body hit flash and the old parts. Toning
  spell layers further will not change what the player sees most.
- "One dark layer per spell" is met by a scorch on the floor, which from 15 m up is a small dark disc under a body. It is not
  "on or behind the brightest layer" as the bible asks ([ART_BIBLE.md:100](C:/VFXTool/docs/ART_BIBLE.md)). The bright star sits at
  chest height with nothing dark behind it.
- A sigil that brightens to `hot` as it fades reads as "still live" rather than "spent". Our own rule is to fade by changing
  state (darken into ghosts) — [VFX_PRINCIPLES.md:99-100](C:/VFXTool/docs/VFX_PRINCIPLES.md).
- Smooth gradients with bands off move the look toward soft glow and away from the bible's "hard-edged shapes" and toon value
  steps. The cut threshold gives hard silhouettes, but the inside of each shape stays smooth.

### Gaps
- No greyscale (colour-off) picture of any stylized spell was found, and `grey`/`gray` does not appear in
  [vfx-lab.md](C:/VFXTool/docs/knowledge/vfx-lab.md) or [index.html](C:/VFXTool/docs/spells/stylized/index.html). Whether the
  greyscale check of [ART_BIBLE.md:142](C:/VFXTool/docs/ART_BIBLE.md) was done is not recorded there.
- Whether the per-module `bloom` settings apply in the game or only on the tool page was not checked.
- The hit flash's code and colour were not traced.

---

## 4. Shape language

### Takeaway
Yes, the risk is real. Every sample and Isolde's hit piece are built from the same recipe: a sigil disc, a spike star, rings,
a dome, a light column, a dark scorch disc and spark particles. The sigil is one hard-coded magic-circle design used for frost,
fire, lightning and void alike. Our notes tell the next hero to copy the frost pieces.

### Cited Findings
- Layer types per file (count of `prim:` or constructor; "sigil" = uses of the `'sigil'` noise; from `grep -c`):

| File | sigil | spike star | ground blades | ring | column | dome | disc | sphere | ribbon | particle sys. |
|---|---|---|---|---|---|---|---|---|---|---|
| abyssalGazeStylized.ts | 5 | 1 | 0 | 3 | 1 | 1 | 6 | 6 | 1 | 1 |
| cataclysmSigilStylized.ts | 2 | 1 | 0 | 5 | 3 | 1 | 7 | 1 | 2 | 6 |
| emberCometStylized.ts | 2 | 1 | 0 | 1 | 1 | 1 | 3 | 1 | 2 | 4 |
| glacialRicochetStylized.ts | 2 | 1 | 1 | 3 | 1 | 2 | 3 | 3 | 2 | 4 |
| starbreakerLanceStylized.ts | 2 | 1 | 0 | 2 | 1 | 1 | 3 | 1 | 2 | 5 |
| tempestLatticeStylized.ts | 3 | 2 | 0 | 4 | 0 | 0 | 4 | 1 | 3 | 5 |
| heroes/frost/stylized.ts | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 4 |

- One `sigil()` function draws every sigil: fixed rings at radii 0.965, 0.84, 0.47 and 0.2, one hashed "script" band, and
  polygon lines. Only the symmetry count `uPer` (from `tile[0]`) changes — [glsl.ts:37-49](C:/VFXTool/src/effects/stylized/glsl.ts);
  [surface.ts:12](C:/VFXTool/src/effects/stylized/surface.ts).
- Isolde's sigil appears in four of her five spell variants: the Shatter burst, the Hoarfrost mark, the Rime seal and the
  Winter's mark — [icicle.ts:120](C:/VFXTool/src/heroes/frost/spells/icicle.ts); [hoarfrost.ts:64-67](C:/VFXTool/src/heroes/frost/spells/hoarfrost.ts);
  [rimeArmour.ts:67-70](C:/VFXTool/src/heroes/frost/spells/rimeArmour.ts); [wintersShatter.ts:75-78](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts).
- The burst's default set is sigil, ring, dome, blades and scorch on, plus 60 sparks and 18 glints — [stylized.ts:138-141](C:/VFXTool/src/heroes/frost/stylized.ts).
- "To do the next hero ... Copy the shape of the frost pieces and tone from them" — [vfx-lab.md:150](C:/VFXTool/docs/knowledge/vfx-lab.md).
- Our rules: "a hero kit: one shared parts file, one palette row, one signature shape in every spell" — [ART_BIBLE.md:200](C:/VFXTool/docs/ART_BIBLE.md);
  "Themed particles over generic sparks" — [ART_BIBLE.md:101](C:/VFXTool/docs/ART_BIBLE.md); the lore rule (a hero's look follows from
  its place in the Dial) — [CLAUDE.md](C:/VFXTool/CLAUDE.md) "Every hero matches the lore".
- Isolde's distinct frost shapes (fern cracks, ice crystals, rime sleeves, breath) come from her older `parts.ts`; the new
  pieces "replace only the generic pop stars, streaks and hand flares" — [vfx-lab.md:106-107](C:/VFXTool/docs/knowledge/vfx-lab.md).
- By eye: `tone-pass.jpg` shows sigil circles under Glacial, Ember, Cataclysm and Tempest; `ember-comet-before-after.jpg` NEW
  t=0.4 and t=0.75 shows the same kind of sigil inside the fire telegraph; `q-shatter.jpg` NEW t=0.5 and t=0.8 shows it under
  Isolde's Shatter.

### Inferences
- A mentor would likely call this the "sigil + star + ring + sparks" template. With one sigil design for every element, the
  sigil cannot be anyone's signature shape. The bible's rule asks for a shape that is the hero's own.
- The new layers add generic shapes around Isolde's specific ones. Copying them to the next hero, as the notes say, spreads the
  same silhouette across the roster.
- The `spikes` star, `burst` blades and `dome` are mathematically generated shapes with seeds. They do not carry the bible's
  "drawn hard shapes" (crescents, claw strokes, snowflakes) unless a hero-specific mesh or mask is added.

### Gaps
- No side-by-side silhouette line-up of all impacts exists, so "can you tell them apart at thumbnail size" is untested.

---

## 5. Gameplay clarity: visuals against hit areas and telegraphs

### Takeaway
Isolde's pieces follow the radius rule (floor shapes at or inside the hit radius). But her floor sigil is the most legible
"area" shape on screen, and it stays after the damage: up to about 0.85 s past the hit on the Shatter, 0.5 s on W and 0.9 s on
R. The samples, which our notes name as starting points, break the radius rule by up to 3.5 times.

### Cited Findings
- Rule: "In the game a ring on the floor reads as a hit area, so a sigil or ring must sit at the telegraph's radius or inside
  it, never wider" — [vfx-lab.md:53-54](C:/VFXTool/docs/knowledge/vfx-lab.md); the burst sizes itself by `radius` —
  [stylized.ts:12-13,105-106](C:/VFXTool/src/heroes/frost/stylized.ts).
- Sizes in `FrostBurst`: scorch `R * 0.85`, sigil `R * 0.95`, ring `R`, blades `min(R, 2.2) * 0.9`, dome `min(R, 2) * 0.45` —
  [stylized.ts:146,154,162,169,178](C:/VFXTool/src/heroes/frost/stylized.ts).
- Telegraph windows: the Shatter's warning runs 0.15 s before its hit (`start: 0, impact: SHATTER_T`); the R and W rings run
  until their hits. In `q-shatter.jpg` the red zone is still on screen, fading, at t=0.2, 0.3 and 0.5 in both columns —
  [icicle.ts:388](C:/VFXTool/src/heroes/frost/spells/icicle.ts); [wintersShatter.ts:328](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts);
  `hoarfrostModule.telegraphs` (not read in full). The standing icicle and "a pale 2 m ring around it" are drawn by the trait
  for 2 s before any Shatter — [icicle.ts:21-23](C:/VFXTool/src/heroes/frost/spells/icicle.ts); [trait.ts:96](C:/VFXTool/src/heroes/frost/trait.ts).
- After the hit: the Shatter sigil `linger: 0.85` from 0.15 s; the Winter's mark sigil `linger: HIT_T + 0.9` from 0 s (fully
  visible to 65% of 1.7 s, about 1.1 s, then fading to 1.7 s; the hit is at 0.8 s); the Hoarfrost mark `linger: HIT_T + 0.5`
  from 0 s, hit at 0.45 s — [icicle.ts:120](C:/VFXTool/src/heroes/frost/spells/icicle.ts); [wintersShatter.ts:75-77](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts);
  [hoarfrost.ts:64-66](C:/VFXTool/src/heroes/frost/spells/hoarfrost.ts); sigil visibility curve [stylized.ts:154](C:/VFXTool/src/heroes/frost/stylized.ts).
- `q-shatter.jpg`: NEW t=0.5 and t=0.8 (0.35 and 0.65 s after the 0.15 s hit) show a crisp, bright sigil filling the 2 m hit
  circle. At t=0.8 the red zone is gone and the sigil is the only hit-radius shape left; the OLD column at t=0.8 shows only
  drifting flakes. In the NEW column the sigil is the most readable shape of the spell.
- `r-winters-shatter.jpg` NEW t=1.4 (0.6 s after the 0.8 s strike): a pale sigil ring under the target is the clearest floor
  shape; the OLD column shows only shards.
- `q-shatter.jpg` t=0.2: the red telegraph fill is at its brightest on the impact frame, and the white fern cracks sit on it.
- `r-winters-shatter.jpg` NEW t=0.4 and `w-hoarfrost.jpg` NEW t=0.15: the frost sigil is drawn inside the red warning ring
  during the wind-up, so it reads as part of the telegraph.
- Samples against their telegraphs: Starbreaker shock rings 9 m and 6.5 m against a 2.6 m telegraph —
  [starbreakerLanceStylized.ts:146,151](C:/VFXTool/src/spells/targeted/starbreakerLanceStylized.ts) and `starbreakerLanceStylizedModule.telegraphs`
  (`radius: 2.6`). Ember shock ring 9 m and seal 4.4 m against a 4 m main telegraph —
  [emberCometStylized.ts:31,38,292,571](C:/VFXTool/src/spells/targeted/emberCometStylized.ts). Glacial sigil disc 3.0 m per hit against a 1.8 m
  circle — [glacialRicochetStylized.ts:38,240,430,639](C:/VFXTool/src/spells/targeted/glacialRicochetStylized.ts).
- `ember-comet-before-after.jpg` NEW t=1.28 and t=1.52: the burning shockwave runs well past the red circle and through
  dummies standing outside it (the old ring is also wider).
- The telegraph default colour is a single red, `RED = new THREE.Color(0.9, 0.06, 0.03)` — [telegraph.ts:87,216](C:/VFXTool/src/effects/telegraph.ts).

### Inferences
- A mentor would push hardest here. A crisp ring at exactly the hit radius, brightest after the damage has happened, tells the
  player "danger here" at the wrong time. On the Shatter it is the only hit-radius shape left once the red zone has faded.
- The same sigil is used as a warning (W, R marks, from frame 0) and as a hit (Shatter burst). One shape meaning both "about to
  hit" and "has hit" weakens both readings.
- The samples' over-wide rings matter only if they are ported. The notes point the next hero at the samples
  ([vfx-lab.md:149](C:/VFXTool/docs/knowledge/vfx-lab.md): "Pick a hero whose element matches a toned sample").

### Gaps
- The telegraph colour for the player's OWN casts in the game was not verified; the opened sheets come from the tool page.
- Tempest's seal (2.8 m) was not matched to the circle it sits in (per-target 1.6 m or the cage radius), so it is left out.

---

## 6. Performance

### Takeaway
Median phone frame times overlap between looks, but the slow-frame tail was higher with the new look in both runs, and there
are only two runs from one scene. Draw calls rose by 6 and allocation by about 1.3 MB/s. Overdraw and per-layer GPU cost were
not measured.

### Cited Findings
- Phone profile, `duel-harbour`, two runs each through `heavy.py`: median old 29.9 / 33.4 ms, new 33.6 / 32.6 ms; p99 old 98.0 /
  118.6 ms, new 111.2 / 150.6 ms; longest old 152.9 / 173.7 ms, new 182.7 / 226.2 ms; draw calls 204 → 210 —
  [vfx-lab.md:121-129](C:/VFXTool/docs/knowledge/vfx-lab.md); [STATUS.md:17-19](C:/VFXTool/docs/STATUS.md).
- "The new look also allocates a little more memory (about 1.3 MB/s more)" — [vfx-lab.md:130](C:/VFXTool/docs/knowledge/vfx-lab.md).
- No shader is built mid-fight: 9 programs linked after warm-up in both looks; `GpuParticles` now allocates its buffers in the
  constructor — [vfx-lab.md:112-116](C:/VFXTool/docs/knowledge/vfx-lab.md). Nothing may be created mid-fight, because three.js ids
  draw from the seeded dice — [vfx-lab.md:57-61](C:/VFXTool/docs/knowledge/vfx-lab.md).
- Tool-page sample (Starbreaker, 1024x768 on this PC): render about the same, about 1 ms more at one moment; the effect's CPU
  0.02 ms vs 0.06–0.1 ms; samples not measured on the phone profile — [STATUS.md:64-66](C:/VFXTool/docs/STATUS.md).
- Layer objects added by the new look (counted from the piece options): Icicle 25 (gather 2, trail 2, pierce pool 3 × 3, stick 4,
  Shatter burst 8); Hoarfrost 10; Rime Armour 7; Winter's Shatter 14, beside 8 older parts —
  [icicle.ts:111-120](C:/VFXTool/src/heroes/frost/spells/icicle.ts); [hoarfrost.ts:64-69](C:/VFXTool/src/heroes/frost/spells/hoarfrost.ts);
  [rimeArmour.ts:61-76](C:/VFXTool/src/heroes/frost/spells/rimeArmour.ts); [wintersShatter.ts:63-85](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts).
- Every kit material is transparent, double-sided, without depth writes, with premultiplied blending —
  [core.ts:154-161](C:/VFXTool/src/effects/stylized/core.ts).
- Our principles name the mobile fix for overdraw: "alpha clip instead of transparency" — [VFX_PRINCIPLES.md:201-202](C:/VFXTool/docs/VFX_PRINCIPLES.md).

### Inferences
- With p99 higher in 2 of 2 runs and the longest frame higher in 2 of 2, a mentor (or a tech artist) would not accept "free"
  yet. The notes say the same ([vfx-lab.md:129](C:/VFXTool/docs/knowledge/vfx-lab.md)).
- About 56 layer objects for one hero's kit is a lot for small on-screen results (Section 2). Large, soft, transparent floor
  discs (sigil, scorch, dome) are where fill cost goes on a phone, and fill cost was not measured.
- The extra allocation could feed garbage-collection pauses, one possible cause of the tail. This is untested.

### Gaps
- No overdraw or fill-rate picture, no per-layer GPU timing, no worst case (several Isolde bursts plus the opponent's spells at
  once), no real phone, only `phone-4x` emulation.
- The source of the extra 1.3 MB/s is not identified in the files read.

---

## 7. Presentation: how we show work

### Takeaway
We show OLD/NEW pairs at fixed moments as sheets and 24 fps clips, plus pixel counts of near-white. That is good for "did the
change help". It lacks what a studio reviewer usually starts from: the spell at true play size and speed, in greyscale, with a
beat chart, on the real heroes, in a real fight.

### Cited Findings
- Page format: two columns OLD | NEW, "at the same moments, aimed at the same target from the same camera" —
  [index.html:29](C:/VFXTool/docs/spells/stylized/index.html). The same line still says "Nothing in the game has changed", while the
  Isolde section above it says she is in the game — [index.html:29,32-34](C:/VFXTool/docs/spells/stylized/index.html).
- Clips are encoded at 24 fps (`ffmpeg -framerate 24`) — [vfx-lab.md:144](C:/VFXTool/docs/knowledge/vfx-lab.md). The R impact frame
  lasts 0.04 s and the burst's dome 0.16 s — [wintersShatter.ts:268](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts); [stylized.ts:234](C:/VFXTool/src/heroes/frost/stylized.ts).
- Sheets: the documented recipe is `game: 0.5` (half the play distance), with a centre crop; the value used for the Isolde
  sheets is not recorded (Section 2). Stand-in figures, not the real v4 heroes (opened sheets).
- The checks named for the next hero: self-test, speed-test print, game-camera sheets, duel film, shader count, simulator —
  [vfx-lab.md:157-163](C:/VFXTool/docs/knowledge/vfx-lab.md). The bible's own self-critique adds greyscale, silhouette at small size,
  value ladder, clean exit and restraint — [ART_BIBLE.md:141-147](C:/VFXTool/docs/ART_BIBLE.md).
- Process: both projects are "WAITING on the user's look" — [STATUS.md:8,36](C:/VFXTool/docs/STATUS.md). Yet the new look is the
  default in the build and the change-log item is already added — [STATUS.md:28,31-33](C:/VFXTool/docs/STATUS.md). The notes say
  to add the change-log entry "once the user has agreed the look" — [vfx-lab.md:164](C:/VFXTool/docs/knowledge/vfx-lab.md).
- The five later samples were "written by five agents blind, then toned here after a first sheet" — [STATUS.md:41-43](C:/VFXTool/docs/STATUS.md).

### Inferences
- At 24 fps a 0.04 s impact frame lands on one frame or none. Clips at that rate cannot show whether the impact beat works.
- A mentor would likely ask for one "review pack" per spell: (a) a full-speed 60 fps clip at true camera distance and phone
  size, (b) the same slowed down with frame numbers, (c) a greyscale strip of the key beats, (d) a timing bar of every layer's
  start and end against the hit and the telegraph, (e) the spell in a real duel on real heroes. Pair sheets answer "old vs new",
  not "does it work".
- The process mismatch (default on, change-log added, look not yet agreed) is a hand-over risk: the next deploy ships it.

### Gaps
- The `.mp4` clips were not watched, so their actual framing and pacing were not judged.
- No records were found of user feedback on the stylized look beyond the requests quoted in STATUS and vfx-lab.md.

---

## 8. The top 8 likely blind spots (evidence and a small experiment each)

### Takeaway
The biggest gaps are in timing and reading, not in the toning numbers. The hit has no internal rhythm; the floor sigil says
"hit area" after the hit; every spell uses the same shape set; and we judge at a scale and speed the player never sees. Each
can be tested with tools we already have (`_pair`, `_pairClip`, `_duelLook`, `perf.py` through `heavy.py`); nothing was run
in this audit.

### Cited Findings
1. **The hit is one undivided frame.** `FrostBurst.fire` starts every layer at the same `t` with visibility 1 on frame one; the
   dark scorch arrives with the bright layers; no anti-flash, no hold; the hard `StarBurst` pops are hidden in the new look —
   [stylized.ts:146-238](C:/VFXTool/src/heroes/frost/stylized.ts); [icicle.ts:369-371](C:/VFXTool/src/heroes/frost/spells/icicle.ts); [wintersShatter.ts:302-309](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts).
   Against [VFX_PRINCIPLES.md:17,45-46,205-206,220-221](C:/VFXTool/docs/VFX_PRINCIPLES.md). By eye, `r-winters-shatter.jpg` t=0.88: OLD has a large
   hard white four-point star at her hand; NEW has only scattered glints there (the soft blue orb is in NEW t=0.75).
   *Experiment:* in a copy of `FrostBurst`, offset starts by frame (star 0, dome +1, ring +2, blades +3, scorch +3) and keep one
   hard `StarBurst` for 2 frames. Film Shatter and R with `_pairClip` at 60 fps, current vs staggered, and let the user pick.
2. **The floor sigil reads as a live hit area after the hit.** Shatter sigil up to about 0.85 s after its 0.15 s hit, W and R
   marks past their hits, and the sigil grows paler (`body → hot`) as it fades — [icicle.ts:120](C:/VFXTool/src/heroes/frost/spells/icicle.ts);
   [hoarfrost.ts:64-66](C:/VFXTool/src/heroes/frost/spells/hoarfrost.ts); [wintersShatter.ts:75-77](C:/VFXTool/src/heroes/frost/spells/wintersShatter.ts);
   [stylized.ts:154-156](C:/VFXTool/src/heroes/frost/stylized.ts); `q-shatter.jpg` NEW t=0.5 and 0.8.
   *Experiment:* a variant whose sigil breaks up or darkens to `deep`/`dark` within 0.2 s of the hit (gradient `hot → dark` over
   life, linger ≈ hit + 0.3 s). Show the user stills at hit + 0.5 s from both and ask "where is it dangerous now?".
3. **Every spell is the same kit.** Sigil, star, ring, dome, column, scorch and sparks in all six samples and Isolde; one
   `sigil()` design for every element; notes tell the next hero to copy the frost pieces — table in Section 4;
   [glsl.ts:37-49](C:/VFXTool/src/effects/stylized/glsl.ts); [vfx-lab.md:150](C:/VFXTool/docs/knowledge/vfx-lab.md).
   *Experiment:* a line-up sheet of the ten impact frames (six samples, four Isolde hits) in greyscale at thumbnail size, labels
   hidden; ask the user to name each. Then give Isolde a frost-only signature (for example her fern-crack hex as the floor mark,
   no generic sigil) and repeat for her four.
4. **We judge at the wrong size and speed.** Samples toned at about 15 m; the documented recipe for "game camera" sheets is
   `game: 0.5` (half distance; the value used for Isolde is not recorded) with a centre crop; clips at 24 fps — [vfx-lab.md:89-91,144,160](C:/VFXTool/docs/knowledge/vfx-lab.md); [pair-sheet.js:25,30-31](C:/VFXTool/pipeline/tools/pair-sheet.js).
   *Experiment:* re-shoot the four Isolde sheets with `game: 1`, the full frame at 1280x720, and a copy downscaled to phone width
   (about 390 px). Mark which new layers can still be seen. Any layer that cannot is a candidate for removal (restraint test,
   [ART_BIBLE.md:147](C:/VFXTool/docs/ART_BIBLE.md)).
5. **The white moved rather than went.** Tone-pass "now" frames still white at the centre; Starbreaker sample still uses
   `'#ffffff'` gradients; in duels the new layers are only 5–15% of the near-white, the rest being the body hit flash and older
   parts — `tone-pass.jpg`; [starbreakerLanceStylized.ts:122-123,169-170](C:/VFXTool/src/spells/targeted/starbreakerLanceStylized.ts);
   [vfx-lab.md:131-133](C:/VFXTool/docs/knowledge/vfx-lab.md); `q-icicle.jpg` t=0.68.
   *Experiment:* in a `_duelLook` film, tint the hit flash for frost hits to `FS.hot` and halve its length (in a branch). Count
   near-white pixels before and after with the hide-and-count method ([vfx-lab.md:92-96](C:/VFXTool/docs/knowledge/vfx-lab.md)).
6. **The telegraph out-shouts the spell.** The red zones are the largest, most saturated shapes in `q-icicle.jpg` (all
   frames) and `q-shatter.jpg` (t=0.2 at the impact); frost sigils are drawn inside the red ring during wind-ups
   (`w-hoarfrost.jpg` t=0.15, `r-winters-shatter.jpg` t=0.4); one default red — [telegraph.ts:87](C:/VFXTool/src/effects/telegraph.ts).
   *Experiment:* `_pair` the same moments with the telegraph on and off, and with the telegraph fading out on the hit frame
   instead of flashing. Check whether the hit reads better when the red leaves first. Confirm the in-game colour for own casts first.
7. **The samples break the radius rule we learned later, and they are the documented starting points.** Starbreaker 9 m and
   6.5 m rings against 2.6 m; Ember 9 m ring and 4.4 m seal against 4 m; Glacial 3.0 m sigil against 1.8 m —
   [starbreakerLanceStylized.ts:146,151](C:/VFXTool/src/spells/targeted/starbreakerLanceStylized.ts); [emberCometStylized.ts:31,38,571](C:/VFXTool/src/spells/targeted/emberCometStylized.ts);
   [glacialRicochetStylized.ts:38,639](C:/VFXTool/src/spells/targeted/glacialRicochetStylized.ts); rule [vfx-lab.md:53-54](C:/VFXTool/docs/knowledge/vfx-lab.md).
   *Experiment:* a small script that lists every `ring`/`disc`/sigil size in each stylized file next to that module's
   telegraph radius and flags any ratio above 1.0, run before any sample is ported to a hero.
8. **Cost and approval are not settled, but the look is the default.** p99 and longest frame higher in 2 of 2 runs, +6 draw
   calls, +1.3 MB/s, no overdraw measure; the look waits on the user, yet it ships with the next deploy and the change-log item is
   in — [vfx-lab.md:121-130,164](C:/VFXTool/docs/knowledge/vfx-lab.md); [STATUS.md:8,28,31-33](C:/VFXTool/docs/STATUS.md).
   *Experiment:* five runs of each look through `python pipeline/tools/heavy.py run -- python pipeline/tools/perf.py scenes
   --profiles phone-4x --scenes duel-harbour` with no other agent running, plus one forced worst case (two Shatters and an R at
   once). Until the user says yes, keep `defaultLook` as `'classic'` in the build (a one-line switch per
   [STATUS.md:32-33](C:/VFXTool/docs/STATUS.md)).

### Inferences
- Blind spots 1, 2 and 4 are the ones a mentor would probably raise first. They concern how a player perceives the spell in
  time and on screen, and none of our current checks measures that. Our checks measure brightness (near-white pixels), rules
  (same hits, same fight print) and cost.
- Our written principles already contain the fixes (stagger, anti-flash, fade by changing state, restraint, greyscale). The gap
  is that the shared piece does not encode them, and the review pictures do not test them.

### Gaps
- None of the experiments were run (read-only audit). Their outcomes are unknown.
- Five sample sheets and every clip were not viewed. The by-eye claims cover only the seven pictures listed at the top.
