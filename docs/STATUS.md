# Status




## Pushed 2026-12-02: GitHub main is up to 23bec044 (Isolde's look with the early sigil exit and frost-blue hit flash, the VFX mentor research and the `?fx=tuned` try). NOT deployed: the live game still has the old Isolde, no stylized layers, no showpiece/model-budget changes since 6740d0ab.

## Research and a try: a mentor's notes on game VFX, Isolde "tuned" (2026-12-02): two changes KEPT in her default look; pushed, NOT live
The user sent a VFX Apprentice article (a senior artist reviewing student effects): "research this deeply", then "experiment with it".
- Report: `docs/knowledge/vfx-critique.md` (the article's four blind spots, how pros judge, our eight blind spots, ranked experiments);
  notes in `docs/knowledge/vfx-critique-research/`.
- Try: a third look `tuned` for Isolde, only with `?fx=tuned` (or `FX_LOOK='tuned'`); the default game builds and plays the same
  (fight print d8b98583 in both). Page: `docs/spells/stylized/tuned/index.html` (close and real-distance sheets, grey, 60 fps clips).
  Works: the floor sigil gone ~0.3 s after the hit (was up to 0.9 s, turning white); a frost-blue hit flash (#4fb4e8, was #c9efff).
  Hidden on the hits: the hit in steps and a floor glow (both seen working on Rime Armour); they lie under the body flash and the red
  warning disc, which stays ~0.2 s after the hit (tool page and a real CPU duel alike).
- KEPT (the user: "Yes, keep both"): the early sigil exit and the frost-blue hit flash are in her default look (same fight print
  d8b98583, self-test passes; sheets `tuned/r-kept.jpg`, `w-kept.jpg`; change-log item updated). `tuned` adds only the steps and glow.
- Next (waits on the user): the game-wide ones: the warning disc vanishing on the
  hit frame (`src/effects/telegraph.ts`) and every hero's hit flash colour (`src/arena.ts`, a shared engine file).

## Isolde in the stylized look, the first game hero (2026-12-01): pushed, NOT live; WAITING on the user's look

The user, asked whether to bring the stylized look into the game: "Yes, pick a hero". Isolde (frost: the best-toned samples).
- Her pieces: `src/heroes/frost/stylized.ts` (`FrostGather`, `FrostTrail`, `FrostBurst`, `BurstPool`, her palette `FS`). Each of
  her four spells has `settings.look` ('stylized' default, 'classic' with `?fx=old`, `src/effects/stylized/look.ts`; a global
  `FX_LOOK` forces one for measuring) and a `look` dropdown on the tool page. Every new line sits behind `if (this.styl)`: hits,
  projectiles, the icicle record, timings and telegraphs are the same code. Her own ice (IceCrystals, FrostFerns, RimeSleeves,
  FrostBreath) stays; the pop stars, streaks and hand flares are hidden in the new look. Floor rings stay inside each hit's radius.
- Checked: selfTest in both looks, same hits, after a shuffle too. Fight simulator, 80 fights each (`sim.py hero Isolde --browser
  msedge`, new `--query fx=old`): new 30.0 % +-10.0, old 37.5 % +-10.6, damage by spell the same (she reads "weak" in both). Phone
  profile, duel-harbour (Anka against Isolde), two runs each through heavy.py: median old 29.9 / 33.4 ms, new 33.6 / 32.6 ms;
  p99 old 98 / 119, new 111 / 151 ms (higher in both runs, NOT settled: more runs before calling the tail free); calls 204 -> 210; the fight's print the same (d8b98583) once two fixes were in: `GpuParticles` now allocates its buffers and its
  fallback path in the constructor (an empty geometry made the warm-up compile a different shader, built again at the first cast;
  a texture made mid-fight drew a random number for its id and moved the fight's dice). Shaders linked after the warm-up in a CPU
  duel: 9 in both looks (the 9 are older parts of the game).
- `pipeline/rustfull/guard.py` lists Isolde's spell files (changed, look only: frost.rs needs nothing). The guard was already stale
  for the engine and many heroes; not stamped.
- Pictures and clips from the game camera: `docs/spells/stylized/isolde/`, on the page `docs/spells/stylized/index.html` (top).
  New tools: `pipeline/tools/duel-look.js` (a CPU duel filmed through the game camera from a cast); `pair-sheet.js` and
  `pair-clip.js` take per-column `settings`, `caster`, `game` (the game camera) and `camAt`. Notes on all of it:
  `docs/knowledge/vfx-lab.md`. Change log item added (top release, not live) with `public/news/isolde-frost.jpg`.
- Real-arena duel films (`_duelLook`, Isolde against Brannoc at melee range): hiding all new layers removes only about 5-15 % of
  the near-white pixels; the rest is the same as the old look's (Brannoc's spells, her ice and rime).
- Left: the Icicle's trail head glows at the moment it passes a body that flashes white from the hit (about 0.1 s). No online duel
  played with the new look yet. The new look is the DEFAULT in the build: the next deploy ships it for Isolde. If the user says
  no: flip `defaultLook` in `look.ts` to 'classic' and take out the change-log item.
- Next, on the user's word: keep the look (then push and deploy on request), tone it, or the next hero.

## Stylized effect layers from vfx.lab, six sample spells (2026-11-30): pushed; tool page only; WAITING on the user's look

**Five more (2026-11-30, the user: "make like 5 more effect ... and make before and after").** Stylized versions beside the
originals, same targeting, timing, hits, telegraphs and camera, only the look: `glacial ricochet`, `cataclysm sigil`, `abyssal
gaze`, `tempest lattice`, `ember comet`, each `(stylized)` in `src/spells/targeted/<name>Stylized.ts` (registered in
`targeted/index.ts` only, not the game). Each has one `TONE` table at the top (every layer's intensity, core, size). Written by five
agents blind, then toned here after a first sheet (impacts whited out, abyssal beam white with loose helix loops, tempest bolts too
smooth). selfTest ok for all ten, same hit counts as the originals, after a shuffle too. Page with the six clips and sheets:
`docs/spells/stylized/index.html` (clips made with the new `pipeline/tools/pair-clip.js` + the frame sink; sheets with
`pair-sheet.js`). Second toning pass (the user: "Tone the weak ones"): the spike/burst stars' gradients started at the white
core colour (now hot -> body); glacial's kept ice crown flared to emissive 1.6 at each hit (now 0.7, the layers carry the flash);
abyssal's beam ink is a deep violet glow, so the void sphere is its one dark layer, and its helix stays a tight coil; cataclysm's
cracks cool through dark red. What was white was found by hiding each layer and counting white pixels (note: the post's impact
flash, driven by shake jumps, decays in wall-clock time, so a frame read right after a scrub is brighter than in play).
`docs/spells/stylized/tone-pass.jpg` shows each weak moment before and after. Still: the abyssal target's eye slit reads white at
the overload's flash, as the old one does.

The user shared github.com/spellbound-labs/vfx.lab (a browser effect editor, MIT) and asked whether it is good research. Verdict:
take three parts, not the editor (old three.js r128, data-driven layers instead of our code spells, its "looks" and very bright
defaults go against the art bible). Ported to TypeScript in `src/effects/stylized/` (licence `LICENSE-vfxlab` beside it):
- `SurfaceMesh`: rings, discs, columns, domes, spikes drawn with one shader: a moving noise cut by a dissolve threshold (burns
  away), stepped into flat bands, lit edge, white core, colour from a drawn gradient (ramp: half-float, colours stored linear);
- `Ribbon`: trails, slashes, beams, lightning along a `PathData` (an arc baked into a float texture);
- `GpuParticles`: every frame a pure function of time on the GPU, drawn size/alpha curves, 18 sprite shapes; not an `Emitter`.
Sample: `starbreaker lance (stylized)` (`src/spells/targeted/starbreakerLanceStylized.ts`), the reference spell rebuilt with them,
same timeline, hit, telegraph and camera; the original stays as the agents' reference. selfTest ok for both. Sheet and clip:
`docs/spells/stylized/starbreaker-before-after.jpg` / `.mp4` (made with `pipeline/tools/pair-sheet.js` + the frame sink).
First take whited out at the impact (their intensities); toned down to about the old spell's brightness, still white at the
centre for ~0.2 s. Frame cost measured in the tool page on this PC (1024x768): render about the same as the old one (one moment,
column + rings, ~1 ms more); the effect's own per-frame CPU work 0.02 ms vs 0.06-0.1 ms. NOT measured on the phone profile
(`perf.py` times game scenes, not tool spells).
Next, on the user's word: which of the six to keep, tone further, or carry into the game's spells (a hero's kit).

## Blender skills taken in (2026-11-27), committed, NOT pushed

The user asked whether the blender-skills pack (github.com/arjun988/blender-skills, 94 skills, MIT) is good for us. Not as a whole:
it adds a second Blender MCP server (ahujasid's, port 9876) beside ours, its skills call that server's tools, it has cartoon,
chibi and anime style skills against the art bible, and 94 descriptions would load into every session. The user: "Yes, a few".
Three project skills written from its useful parts, adapted to our script-built models, glb export and phone budgets:
`.claude/skills/creature-model` (references first, anatomy, forms fused into one skin, stills beside the old version),
`.claude/skills/model-budget` (measured budgets: heroes 19k-36k triangles, showpiece creatures 119k-169k and 2-5 MB, the fix for
each kind of weight, before-and-after without losing the silhouette, a glb measuring script), `.claude/skills/model-check` (scale,
facing per reader, normals, floating parts, pictures in the game's camera beside the line-up, a READY / NOT READY verdict). Notice
and license: `.claude/skills/THIRD_PARTY.md`. Seen: the three showpiece creatures are two to five times the budget the new skill sets.
- **Done (2026-11-27): the showpiece creatures lighter** (the user: "Yes, lighten them"; the model-budget skill). Water dragon 119k
  triangles 2.1 MB -> 61k 0.46 MB; jade serpent 169k 3.0 MB -> 69k 0.50 MB (twice as long; coarser would show in its outline); the
  eye 130k 5.3 MB -> 63k 0.47 MB. `blender/creatures/dragon.py` `thin()`: the head as before (a 0.3 collapse), the body behind
  x = 1.35 un-subdivided twice on the remesh's own grid (a collapse to the same count left long slivers that streaked in the light).
  `eye.py`: the face dome decimated to 0.1, smooth by angle 40 deg after the socket's cut (the cut had left most of it flat: 140k
  file vertices), plates, lids and eyeball coarser. Both export with meshopt; `src/showpiece/stage3d.ts` decodes it. Checked: stills
  before and after (`docs/showpiece/creatures-lighter.jpg`), the three pieces (tide, jade, scarlet) drawn frame by frame with
  `pipeline/tools/showpiece-shots.py`, loading in the page with no console errors.
- **Done (2026-11-27): a gallery of every model** (the user: "lets look at all the models we did"). `docs/models/gallery.html`, one
  self-contained page: 238 models (all of public/models but the animation pack and the borrowed wielder), grouped, each drawn from the
  front three-quarter with its triangles, file size and materials, a yellow frame on the 15 over the model-budget skill's budgets
  (8 heroes and 4 Climb people at 30k to 37k triangles; the three showpiece creatures at 61k to 69k). Remake it:
  `D:/blender/blender.exe --background --factory-startup --python pipeline/tools/models-gallery.py -- <thumbs>` (about 12 min, skips
  pictures already drawn), then `python -I pipeline/tools/models-gallery-page.py <thumbs>`.
- **Done (2026-11-27): the 12 heavy figures lighter** (the user: "Yes, lighten them"). `blender/heroes/realkit.py` `Real._budget`
  in `finish`: a figure over 30k triangles has its own pieces (garments, hair, props, not the body, nothing under 400) thinned
  evenly by a collapse to 28.5k; under 30k nothing changes. Rebuilt: heroes phoenix timber sheep door grove chef dawn weather
  (`real_build.py`), the Climb's sea.queen sea.admiral wood.briar wood.elder (`blender/tower/build.py --out public/models/tower`):
  30.1k-37.4k -> 28.5k each, 460-525 KB. The builders' totals before thinning matched the old files exactly. Checked: stills
  before and after (`docs/models/figures-lighter.jpg`, `pipeline/tools/model-stills.py`), old and new posed with the pack's clips in
  Blender (no torn pieces), all 12 loaded in the game page (65 bones each). The gallery page redrawn: nothing over budget but the
  three showpiece creatures (61k-69k against 60k).

## NOT live: a deploy needs its own request (`npm run cf:deploy`); PROTOCOL 20 makes open tabs reload. The live game is the
## 2026-11-16 version.

## The Tower's touch-ups (2026-11-23): the HUD's titles fixed, committed, NOT pushed, NOT live; what comes next waits on the user

The user: "lets look at more things in tower that need touch". A survey (`pipeline/tools/climb-touch-survey.js` with world-shots.py
on a dev server: floors 4, 14, 24, 34, 44 on a computer, 4 and 34 on a phone; `docs/tower/touch/`). Fixed: the rooms' titles lay on
their goal box (pieces/hud.ts: 30 % down, a phone's 60 %), the gate's title is "The gate" with its rule under it (pieces/duels.ts), a
desktop's person card above the spell bar (hud.ts, 118 px), a phone's floor banner at 63 % (it lay on the floor's panel). The page
`docs/tower/touch/next.html` lists what could come next: the trial's and the rival's rooms the same dark room on every floor (the
ruler's and the gate's are in their chapter's look), every camp of a chapter the same layout, places on the same round paved disc,
the War's red soldiers still the old drawn figures, and the earlier reviews' small open items. The user picked the rooms first.
- **Done (2026-11-23): the trial's and the rival's rooms in their chapter** (`src/arenas/tower.ts`: `RoomTheme`, `THEMES`, `dressRoom`;
  `FloorPlan.theme` in week.ts; floors.ts passes the gate arena's stage; pieces/duels.ts and index.ts give the floor's chapter and its
  gate's arena). The same room (walls, doors, stairs, pillars where they were): the chapter's stone, floor and lanterns, its light, soft
  marks on the floor's outer ring, and its things on the ledge (two in three on the south side the camera sees) and the walls: the Sea's
  barrels, rope and nets, the Wood's roots, moss, ferns and caps, the Sands' drifts, jars and turquoise band, the Deep's crystals and pit
  timbers, the War's banners, shields and spear racks. The weekly Tower's own rooms as they were (tower-horde: same fight). The route bot
  through floors 14 and 34 cleared both, every checkpoint (trial and rival too), no error. Sheet `docs/tower/touch/rooms-before-after.jpg`.
  Next on the page: varied camps, the places' ground, the War's red soldiers.
- **Done (2026-11-23): every Climb floor's camp its own** (the user: "Varied camps", the 50 open-world floors). The fire, the tents,
  crates and logs are cover and stay; round them each floor sets three scenes of its chapter, picked by the floor's number from eight
  (`src/tower/world/campDress.ts`, builders in `propParts.ts`: handcart, washing line, woodpile with an axe in the block, drying rack of
  fish or hides, table and bench, small well, lookout, the camp's banner, a garden in the Wood). `planCamp` lays them out first (no
  geometry, no random draws), the spots the arriving view shows tried first, tall ones never between the camera and the way in; the
  chapter's own dressing gets their footprints as more spots to keep clear of; `drawCamp` builds them into the chapter's kit (the War's
  cloths in the camp's army colour). The floor's number comes from the arena's id (`floorOfArena`). `globalThis.__noCampDress = true`
  shows the camps as they were. Checks: all 15 floors shot (`pipeline/tools/climb-camps.js`, `docs/tower/camps/`, sheet
  `camps-before-after.jpg`), each gets three; the props probe finds nothing at them; fights world-1..5 and tower-horde the same prints;
  draw calls and opening time the same within noise (one to three draws). Next on the page: the places' ground, the War's red soldiers.
- **Done (2026-11-23): the places' ground, all five chapters** (the user: "The places' ground", then on the Sea's sample "Yes, all chapters"). Every place in
  all five chapters is painted as a hard circle of square stones on a dark joint with a ring round it (land.ts, woodZone, sandsZone,
  deepZone, warZone painters). New painter `src/tower/world/plazas.ts` (`paintPlaza`): patterns `cobbles` (a square crossed by two bands
  of slabs), `flags` (running bond), `rings` (round a bare foot); outline a wobbling round or a rounded square; the stones thin out,
  shrink and go astray at the edge over trodden soil, grass creeping in; the joint only round each stone; its own random stream. Used
  by the Sea (land.ts): market and village cobbles, fort a square slab yard, chapel slabs, lighthouse and beacon rings, the ruin's floor
  half gone. Canvas only: world-1's fight the same (ee9fa694). Sheet `docs/tower/places/sea-places-before-after.jpg`, shots by
  `pipeline/tools/climb-places.js`. Next if the user nods: the Wood's stones/shrine/heart, the Sands' courts (their turquoise band and
  brass rings kept as a border that breaks), the Deep's halls, yards, shore and well, the War's paved rounds (its brass ring).
  Then all four (one painter call a kind; the old `flags` painters and the War's brass ring gone): the Wood's stone rings (rings round
  the middle), giants (square slabs, worn), shrine (rings), heart (a small ring of stones); the Sands' serai (crossed cobbles), fort,
  tombs (slabs), tower and shrine (rings), oasis, dig (half dug up), ruins, raiders, all but the dig and the raiders inside a broken
  turquoise band (`border`); the Deep's halls (fitted flags, square), yards (cobbles), shore (worn), well (rings); the War's keep (a slab
  yard), works (cobbles), hill (rings), ridges and siege (broken). Soft discs (camps, dens, pools, farms) as they were. Sheet
  `docs/tower/places/chapters-places-before-after.jpg` (floors 14, 24, 34, 44). Fights the same prints.
- **Done (2026-11-23): the roads' look, all five chapters (the Sea first as a sample, then "Yes, all chapters")** (the user: "i also hate the roads we need to
  figure something with them"; asked what, "How they look": not their layout, not how many, not the roadside props). They were four
  clean stripes of one width (land.ts). New painter `src/tower/world/roadPaint.ts` (`paintDirtRoads`): laid in dabs, the width breathing
  13 %, ragged edges, two soft broken ruts with grass on the crown, puddles in the ruts, flat stones, pebbles and grass tufts over the
  edges, each layer for every road before the next (junctions run together); the same course and width on the whole (the kerbs and
  lanterns where they were). A first try drew sharp ruts with a light line beside each (read as a railway) and gave each dab its own
  shade (rings like wood grain): both fixed. Canvas only: world-1 the same (ee9fa694). Sheet `docs/tower/roads/sea-roads-before-after.jpg`
  (`pipeline/tools/climb-roads.js` on floors 1, 4, 7). Next if the user nods: the Wood's trails (dirt, darker, no puddles in a dry
  wood?), a paved version for the Sands and the War (worn slabs, missing stones, sand or mud in the joints), the Deep's tracks.
  Then all four (roadPaint.ts): the Wood's trails `paintDirtRoads` (half 1.5, damp: puddles); `paintPavedRoads` for the Sands (flags in
  two lanes on trodden sand, a drift now and then: a first try blew sand over a third of the road and smeared the flags, and its dark
  edge made a brown sausage of it) and the War (old slabs in churned earth, ruts, patches gone, grass in the gaps); `paintMineTracks`
  for the Deep (ballast with grit, sleepers one by one, rust). Same course and width. Known: where two Sands roads cross, their flags
  overlap untidily. Fights world-1..5 and tower-horde the same prints. Sheet `docs/tower/roads/chapters-roads-before-after.jpg`.
  **Crossings tidied (2026-11-23, "Tidy the crossings"):** `junctions()` in roadPaint.ts finds where roads meet (an end on another road,
  two crossing, merged within 3 m); no road lays slabs there, the meeting gets one round of flags (plazas.ts). The Sands' roads had lost
  their flags in the bed (bed lighter than the flags, a dark edge): now a dark bed and joint (`joint`), lighter flags, an edge that fades
  into the sand. Sheet `docs/tower/roads/crossings-before-after.jpg` (`climb-roads.js` with `__roads.meets` or `__roads.at`). Fights
  world-3 45b46573 and world-5 5267e5db (one run of world-5 printed 56baef9d; the rerun was the old print: the other session's hero
  files were changing in the working tree). Seen, not changed: on floor 27 two roads run side by side a few metres apart near a crossing.

## The Climb's floors: what faces wrong, set right, and every chapter's props in more detail (2026-11-19/20), pushed (14dc4a4c), NOT live

The user: "make the floor thing more detailed and look at all models and make it more details and correct the directional", then
(asked) all Climb floors, the floors' props, "models facing wrong". Probes: `pipeline/tools/climb-facing.js` (every enemy kind walking
towards the camera, every person from the side it faces: `docs/tower/facing/enemies.jpg`, `people.jpg`): all face the right way.
`pipeline/tools/climb-doors-face.js` (arches from above, lore stones, caches: `docs/tower/facing/before|after/doors.jpg`, the sheet
`docs/tower/facing/doors-before-after.jpg`). Fixed in `scenery.ts`: the arches were turned 90 degrees (gate, trial) or 0 on every
floor, as floor 1 was laid out (the gate and the trial stood edge-on to the camera, the road came to many from the side): now towards
the road that comes to them, kept within 1 rad of the camera (an arch is the same from both sides); the lore stone was turned 2.6 on
every floor (its glyph faced north, away): now towards the road within 1 rad of the camera; a cache was turned by a number from its
place (its lock often away): now towards the road within 0.8 rad. The Sea's and the War's roadside signposts: the arms point at the
place and back along the road (they were 1.2 and -0.9 rad off). Seen, not changed: the War's red side's soldiers (footman-r,
bowman-r) are still the old drawn figures while the blue side has models.
- **All chapters (the user: "Yes, all chapters"), done:** the builders in `src/tower/world/propParts.ts` (fire, tent, crate, barrel,
  stall, hut, column, menhir, stump, cot), each prop through a role-to-material map of its chapter (no new material where the props
  are merged per material). The Wood: fire, tents (door to the fire, moss skirt), crates, huts (plank walls, door, window, gabled thatch),
  menhirs (runes, moss, a pointed top), stumps, logs (cut ends, branches), the shrine (footing, coping, ivy, a niche). The Sands: tents,
  crates, the walls' footing and joints. The Deep: fire, crates, the felt huts now miners' huts (door to the fire), columns (fluted,
  capitals, one in three broken). The War: crates (iron band), barrels, cots, tents (door, ropes). The Sands' and the War's plain matte
  materials merged by colour too (`Kit.matte`, one shared material a shading): draws over a whole floor 347 -> 236 (Sands), 313 -> 239
  (War), the Wood and the Deep +2-5; triangles +1-3 %; open time the same. Fights the same (world-2..5: 65783258, 45b46573, b081ed7b,
  5267e5db). Probe: no new fault on walkable ground (the new gaps on 24, 28 and 41 are the lair walls already in the dunes and the far
  siege line); the Wood's cover meshes named `zone-cover` too (its count of "in cover" is its instanced trees in their own groves: an old
  limit of the probe). Sheet `docs/tower/props/detail/chapters-props-before-after.jpg`.
- **More detail in the Sea's props (floors 1-10), done as the sample:** in
  `zone.ts`: the camp fire (a ring of stones, the ash, a tepee of logs, the flame, a tripod with its kettle on a chain; it was a slab and
  a cone), the tent (a doorway towards the camp's fire, the flap tied back, guy ropes to pegs, a skirt in wine or teal, the pole and a
  gilt finial), the crate (battens, rims, braces, the band; now and then a smaller crate or a sack on it), the barrel (bulging staves,
  three hoops, a lid; one in three open with the catch), the stall (trestles, a planked top with a brass edge, a cloth on its front,
  goods along it: baskets of the catch, fish crates, jars; striped awnings), the lair wall (a footing, buttresses every 4 m, coping,
  courses), the wreck's hull (a boat's shape on its side). Variety from each prop's place, not the zone's random stream. The market's
  catch is a dull silver now (white read as a light: the props review's taste call). **Draws:** the plain matte parts of the zone's kit
  are now one vertex-coloured mesh a square (`Kit.matte`, named `zone-cover`; the props probe skips it as dressing): draws at the camp
  the same, over a whole floor 20-34 fewer than before the detail; triangles +1.5-3.6 %; a floor opens about 0.05 s later. Fights the
  same (world-1 ee9fa694, gen-2 6b4d7c97 with and without). Probe: no new fault from the props (the wall's new parts run into the
  hill where the wall already did: open item 9). Sheets `docs/tower/props/detail/sea-props-before-after.jpg`, `sea-props-close.jpg`
  (`pipeline/tools/climb-props-close.js`).

## The Climb's roads made clean (2026-11-19), all five chapters' roadsides too: done, pushed (ceef026a), NOT live

The user: "push and continue to make more improvement to maps in tower", then "lets make road more cleanly and like put them into
scenario". A survey of 15 floors first (`pipeline/tools/climb-survey.js` -> `docs/tower/survey/`), then the roads close up
(`pipeline/tools/climb-roads.js` -> `docs/tower/roads/before/`, `after/`; the sheet `docs/tower/roads/roads-before-after.jpg`).
- **What was wrong:** every road a few straight legs with a hard kink at each joint; the Sands' and the War's paving laid leg by leg
  (stair-steps at every bend); on most Sea floors and some Sands floors the camp's road to the middle ran 15-26 m right beside a spoke
  road (two roads side by side); pebbles sprinkled all over the Sea's roads.
- **The fix, looks only:** `src/tower/world/roads.ts` makes a clean network from the floor's road data as drawn (round bends, a road
  that runs along an earlier one cut and joined to it, joins rounded). All five chapters' painters use it (`land.ts`, `woodZone.ts`,
  `sandsZone.ts`, `deepZone.ts`, `warZone.ts`); flags and slabs are laid along the curve. The floors' data, cover, packs, quests and
  everything that keeps off a road (it measures against the old legs; the bends leave them by at most about 1.5 m) are unchanged.
- **Into the scene, the Sea only (the sample):** `depth.ts` draws the roadside along the clean curve on its own random stream: kerb
  stones for the last 9 m into a place, lanterns every 15-19 m from side to side, a fence on the outer side of every bend, grass on the
  verges, signposts at the places, a milestone where roads meet. The old roadside loop still runs DRY (draws nothing) so the floor's
  other props keep their draw; the small scenes moved a little (they keep off the new props).
- **The Wood's trail lanterns** (props/wood: never placed, 2.8 m out against a 3 m check): now 3.1 m out, six a floor (11-20 checked).
- **Checks:** tsc and build; pictures of floors 1, 4, 14, 24, 34, 44 before and after. **Fights the same:** old and new code back to
  back, `perf.py scenes --label roads-base` / `roads-new` (world-1, world-2, world-4): the same three prints (a4c535c1, 65783258,
  b081ed7b). Against `docs/perf/data/prints.json` they are ANOTHER FIGHT on both: the other session's beast models (shot height scales
  with the model) changed them, not the roads; the reference wants retaking. **Props probe** (floors 1-10): float 168 -> 171, gap
  654 -> 643, in cover 2 -> 2; the small scenes moved a little (they keep off the new props), a net scene now on the edge's slope on 5
  (up to 1 m), the same kind of fault as before in other places. **Cost:** opening a floor as before (Sea 1.0-1.2 s, was 1.1-1.5 s
  in one noisy run; the road network takes 4-9 ms, its distance checks a grid of 8 m cells); draw calls at the camp +6 on the Sea,
  +16-27 from high over a Sea floor, the other chapters the same; triangles +2-4 % on the Sea.
- **All chapters (the user: "Yes, all chapters"), done, committed, not pushed, not live:** the roadside is planned once,
  `roadside()` in roads.ts (the Sea's logic moved there unchanged: floors 1, 4 and 7 probe exactly as before), and each chapter draws it
  in its own look: the Wood mossy kerbs into the glades, split-rail fences of bark on the bends, ferns (it keeps its own six lanterns and
  signposts); the Sands sandstone kerbs, a rope on posts on the bends, scrub on one verge spot in three, a waymark at each court's road,
  milestones where roads meet (no lights: the Sands adds none); the War stone kerbs, post-and-rail fences, grass, signposts, milestones
  (no glow: the War draws none); the Deep kerb stones into the yards and halls and timber guard rails on the bends (no new lamps, no
  grass). Every chapter's own roadside props now keep off the curves too (`legsOrCurve`), and the Deep's frames across a track stand
  only where it runs straight (the curve in its road grid, tag -3; the points' levers still read the legs). Sheet
  `docs/tower/roads/roadside-all-chapters.jpg` (pictures `docs/tower/roads/after2/`). Checks: tsc, build; fights the same in all five
  (world-1..5, old and new: a4c535c1, 65783258, 45b46573, b081ed7b, 5267e5db); props probe on 15 floors: the Sea the same, the Wood,
  Sands and Deep within a few, the War's and the Deep's far background (army camps, rock ledges past the edge) reshuffled because their
  props' draw changed (War gaps 113 -> 42 on 41, 42 -> 60 on 44, 108 -> 46 on 48), none of the new pieces flagged; open time within
  the noise, draw calls +-2, triangles +1.5-4 %.
- **Junctions (the user: "there is multiple road mix together", floor 34's yard):** the clean network now keeps the longest roads whole
  and cuts the shorter ones where they run along them (it went in the floor's order: a 9 m spur into the yard was kept and the long
  track beside it cut, two ends side by side), and drops a piece under 12 m joined to a road at both ends. Every place still has a road
  (checked on all 46 made floors); picture `docs/tower/roads/junctions-fixed.jpg` (left before, right after: floors 34, 1, 24).

## Hunting plains on all 50 floors (2026-11-19): built, pushed (ceef026a), NOT live

The user, shown the plan (`docs/tower/hunting/plan.html`): "make the hunting plains, hunt quest and 10 mobs".
- **Where:** one plain a floor, `src/tower/world/plains-table.ts`, made by `node --experimental-strip-types --no-warnings
  pipeline/tools/plains.mts` from the floors' own data: the widest open ground clear of roads (3 m), places (+6), packs and named
  patrols (16 m), every spot of the floor (people, caches, waystones, quest steps: 5 m), cover, pools, and 14 m from every door; a looser
  second try (floor 17). 9 to 16 m round. Names by chapter (the Gull Flats, the Fern Glade, the Glass Pan, the Black Shelf, the Burnt
  Field...). Floors' data unchanged (no re-bake, no pack table, no PROTOCOL change).
- **The wild ones** (`src/tower/world/plains.ts`): ten at a time, one a pack, of the floor's own plain kinds (its packs' kinds, no named
  or elite), each walking a small loop slowly (`PackDef.roam`, the named patrol without a name); a pack like any other (asleep, wakes at
  9 m, gives up 20 m off) but `wild`: this screen's alone (never shared online: other players do not see them), never kept as cleared,
  no shards. One that falls comes back 20-30 s later on a loop at least 14 m from the hero. While the hero is near a plain the summon
  cap is 12 a side (6 alone otherwise), after the share sets it each frame.
- **The hunt quest** (`src/tower/world/plainQuest.ts`, `withPlain` in floors/index.ts): a new verb `hunt` ("Fell 12 on the Gull
  Flats"), given by the floor's giver with the fewest quests, paying as the floor's best side quest; its marker points at the nearest
  wild one still standing. Counted by the plain (`Plains.fell`).
- **Seen:** the edge marked on the ground (a faint trodden band, ten stakes with red cloth: three draws) and on the map (a dashed orange
  ring and its name); a banner as the hero walks in.
- **Checks:** tsc, build. `pipeline/tools/plains-check.js` (page-shots -> `docs/tower/hunting/sheet.jpg`, `plains-check.json`): floors 4,
  14, 24, 34, 44, the autopilot hunted twelve in 30-46 s, no falls, 8-9 wild ones drawn at once, 3-6 came back, no shards from them. The
  route bot through floors 4 and 24: both cleared camp to gate, every checkpoint, the hunt taken, done and handed in, no errors, no
  falls. Map picture `docs/tower/hunting/map-floor4.jpg`. Fight prints (`perf.py scenes --label plains`): world-2..5 the same; world-1
  (floor 1) another fight, as expected (its scene sets the hero beside packs near floor 1's plain: wild ones join); retake its reference.
- **Not done:** the wild ones are not shared online (a plain on the hub needs a new message: PROTOCOL, a deploy); nobody has played a
  plain by hand; no tuning of how hard ten at a time is past the autopilot's runs.
## The heroes' spell models (2026-11-20): Hank's trees done and PUSHED; the rest STOPPED by the user mid-way ("stop and push what you have")

The user: "lets make more models for the heroes spells too", then, shown Hank's trees: "Yes, do the rest". Done and pushed: Hank's
Timber trees as firs of the Walking Wood (`blender/heroes/props/pine.py`, `src/effects/props.ts`, guide `docs/heroes/props/README.md`).
Six helpers were building the rest (Bo's sheep, Zambini's rabbit, Mortis's skeleton and colossus, Shiori's ink crane, Sirix's wasp,
Vitriol's homunculus, Ada's turret, Nyx's double, Wick's door and bell, Mum's wall, Bram's Gerald, Cleaver's table, Gus's sign, Silvane's
mirror, Opaline's pillar) when the user said stop. **Left in the working tree, NOT committed, NOT reviewed:** half-done builders in
`blender/heroes/props/` (door, feasttable, gerald, homunculus, inkcrane, mimewall, placedkit, rabbit, sheep, skeleton, turret, wasp),
some exported .glb files and loose renders in `docs/heroes/props/`, `src/heroes/{ink,magic,sheep}/*Model.ts`, and edits to
`src/heroes/door/parts.ts`, `door/trait.ts`, `magic/spells/grandFinale.ts`, `magic/spells/hatTrick.ts`, `sheep/trait.ts` (tsc passes
with them). Next: look at each, finish or drop it (`git checkout -- <file>` for the tracked edits), then the same review as the beasts.

## The arenas' landmarks (2026-11-19): nine built, in the arenas, committed, approved by the user ("They look right"); NOT pushed, NOT live

The user: "lets make more models for the arenas too and make them special", then, shown the harbour's serpent: "Yes, do the rest".
Each duel arena has one great living thing of its own past the ring, tied to its realm, only for the eye (no cover, nothing the fight
reads): the Harbour's sea serpent, the Canyon's stone colossus, the Cavern's geode, the Battlefield's trebuchet, the Night Temple's
bell, Frostfall's orrery, the Caldera's forge automaton, the Glade's walking tree-giant, the Sky Ruins' sky whale. How:
`docs/arenas/landmarks/README.md` (builders `blender/arenas/landmarks/`, poses `src/arenas/landmarks/`, placed in each arena's file).
Line-up `docs/arenas/landmarks/lineup.jpg`; each in its arena `<key>_<arena>.jpg` (`pipeline/tools/landmark-shot.js`). The bosses'
toolkit gained `Boss.smooth` (smooth shading for the arenas' style). Built by four helpers; the sky whale was reworked once (it read as
an aeroplane). Not done: most show only at the edge of the duel's own camera, when the fight comes to their side (by design: nothing tall
on the line between the two players' cameras); not measured on a phone; frost's backdrop ridges shifted a little round the orrery.

## The Raid's fight models (2026-11-19): seven built, in the fights, committed, approved by the user ("They look right"); NOT pushed, NOT live

The user: "lets make more models for the raid too". The stages' adds and the fights' objects were the last things of the Raid drawn in
code: the Hour Stone, the sun-stone (Pillar Fall), the sun shard, the Coal Heart, the cinder rock, the Heart's crust plate and the
wyrm's Cast shade are models now (`docs/raid/models/README.md`; builders `blender/raid/`, built by three helpers in parallel). The adds
go through the Climb's beasts' look (`BeastDef.url`), the objects through `src/raid/models.ts`; the code look stands in until a file
lands. Every rule check still passes (`_raidCheck` 234, `_raidAsh` 77, `_raidHeart` 246, `_raidTwin` 143, `_raidWyrm` 50,
`_raidUpgrades` 40); pictures in their fights `docs/raid/models/fight-*.jpg` (`pipeline/tools/raid-models-shots.py`). Not done: a phone frame with a stage's three adds; the cinder rock reads a little like a face from the side.

## The Climb's beasts as models (2026-11-19): nine built, in the game, committed, approved by the user ("They look right"); NOT pushed, NOT live

The user: "lets make more models even for the tower", then, shown the bark hound: "Yes, do them all". The Climb's beasts, spirits
and led ones were the last figures still drawn in code: now each is a model of rigid parts built by script with the Raid bosses'
toolkit (`blender/tower/beasts/<key>.py`, `run.py`) and posed in code (`src/tower/world/beasts/`; how: `docs/tower/beasts/README.md`).
- The nine: bark hound, the Stag-Crowned, feeding root (the Wood), brine crab (the Sea), dust wraith (the Sands), shard mite and
  crystal golem (the Deep), and the led wisp and caravan cart. Line-up `docs/tower/beasts/lineup.jpg`; each one's sheet beside Sefu
  `<key>_sheet.jpg`; floors `floor-*.jpg`. Built with four helpers; the crab, stag, wraith and root each took a revision round.
- In the game: `beastLook` (a MinionLook; the code look stands in until the file lands; `__codeFoes` still draws code), picked by
  `lookOf` and, for the led ones, `escortModelLook` in quests.ts; preloaded by prewarm.ts. Each part's plain pieces are merged into one
  mesh coloured by vertex as a file lands (a hound 39 draw calls to 13, a golem 33 to 19); no shadows, as the people models.
- Checked: every beast in the game's code beside Sefu (`pipeline/tools/beast-sheet.js`), none under the floor; floors 2, 11, 21, 31
  woken pack by pack with no errors (`foe-world-probe.js`). tsc passes.
- Not done: phone frame time with packs of beasts (`python pipeline/tools/perf.py` on floors 11 and 31, quiet machine); the escorts
  seen in a real quest; a person's look at them moving.

## The Eclipse Wyrm, the Raid's fourth boss (2026-11-19): built, committed and PUSHED (2026-11-19, GitHub main d7d3f9c8); NOT live; the Roost and the hall gate approved by the user ("Looks right")

The user, shown the model: "Yes, make the fight". Design and lore: `pipeline/designs/raid-wyrm.md`; how it works: `docs/architecture/raid.md`
("The Eclipse Wyrm"); lore: `docs/lore/LORE.md` (`## The Noonfall`, the Tower's place line).
- Fight `src/raid/wyrm.ts`: Claw Rake, Tail Sweep with Pin the Tail (+40 gauge), Shadow Breath (a sweeping cone; its start side glows),
  Wingshade by the clock (run in under its wings), the stage Shadows Stand at 66 % (hovers, three Cast shades), Tearfall, Wing Gust, and
  The Eclipse Rolls at 33 %. Body `src/raid/bodies/wyrm.ts` (+ `wyrmShade.ts`, the shades); room `src/arenas/wyrmRoost.ts`, drawn in code.
- Run of four: `RAID_RUN` + `wyrm`, `RAID_BOSSES.wyrm` (4,000 / 8,600 HP), `RAID_REWARDS.wyrm`, **PROTOCOL 20**; hall gate `HALL_GATES.wyrm`
  (violet, west); server smoke test walks four bosses. Enrage 2:40; Wingshade is `due` (14 s, then every 22 s).
- Checks: `_raidWyrm()` (`pipeline/tools/wyrm-check.js`) 50 of 50, and `_raidCheck`, `_raidAsh`, `_raidHeart`, `_raidUpgrades` still all
  pass; tsc, build; `npm run test:server` passes; tiers 2 and 3 and a party of 5 with no errors; two bots through the real hub cleared it, screens agreed (`party-raid.py --boss wyrm --players 2`).
- Measured, Normal, every hero once: 15 of 40 (38 %), level with the Warden (36 %). The autopilot eats the breath more than a person
  should (it does not go to the start side).
- Pictures `docs/bosses/wyrm-*.jpg` (`pipeline/tools/wyrm-shots.py`), the model sheet `docs/bosses/wyrm_sheet.jpg`. News: a release
  "The Eclipse Wyrm" (not live), `public/news/eclipse-wyrm.jpg`.
- Not done: a person playing it; a party room and party mechanics (a party fights it in the Roost, untuned); the Rust tools know nothing of
  bosses. Next: a person playing it, then a push and a deploy when asked (a deploy also raises the tabs' version).

## Wick balanced: 30% -> 53% (2026-11-19), done, pushed (2026-11-19), not live

The user: "Yes, fix Wick". The simulator showed Wick short on damage (22.7 a second dealt against 25-28 for Pip, Fenna, Nyx; damage taken
the same). A test with the CPU never placing doors won MORE (37.5% against about 29.5% pooled over 288 fights): the CPU's first door went
2.2 m in front of him, on his own line of fire, and his keys and darts flew into it and out of the far door (key hits 62%, 73% without
doors). Fixed, in `src/heroes/door/` only:
- CPU: the first door goes 2.2 m to his side, the side whose middle is clear of walls and nearer the ring's middle (else 135 degrees,
  else straight as before; `spells/wickDoor.ts`). Checked in every arena: 22 of 22 first doors to his side, none in a wall
  (`pipeline/tools/wick-door-shots.js`, which also takes the pictures).
- CPU: Key Toss (`aiHold`) and the dart (`aiHoldAttack`) are held while a shot straight at the enemy would be swallowed by his own door,
  a pair still rising counted (`shotWasted` in `trait.ts`, using `doorPath`, which moved there from `spells/keyToss.ts`).
  These alone: about 40% (576 fights pooled over three runs, 40.8%; one more run 39.1%), key hits 72%.
- Number: Key Toss 78 -> 88 damage (`KEY_DAMAGE`, card blurb). Two runs, 384 fights: **52.9%** (Brannoc 77, Kaia 55, Sirix 55,
  Isolde 50, Cantor 44, Oblivion 38), key hits 73%, no errors, every fight with a winner.
Page `docs/balance/wick-2026-11-19.html` (with `wick-doors-2026-11-19.jpg`); runs `pipeline/sim/out/wick-*.json`. News item in the
2026-11-19 release. `pipeline/designs/kit-door.md` updated (also the Grand Lobby wind-up, 1.05 s). A rare shot still goes through a door
(seen once in the pictures). Not done: the Rust model refresh (`python pipeline/rustsim/refresh.py`, about 15 min).

## Spell rules sheet and answer check (2026-11-19): built; walk reading agreed; every spell passes it

The user: "Start with 1 and 2" (changes 1 and 2 of `docs/knowledge/moba-spell-mechanics.md`).
- **Done:** every hero spell's rules (what it stops on, cover, when it lands, the written answer) in `src/heroes/rules.ts`, GENERATED by
  `python pipeline/tools/spell-rules.py` from the engine's measured danger zones (`pipeline/tools/spell-rules-measure.js` ->
  `pipeline/tools/out/spell-measure.json`, run with page-shots, `--page "/?drafts=1" --browser msedge --json spell-measure.json`), the spells
  inventory's answers and the hand corrections `pipeline/designs/spell-rules-overrides.json`. Shown as one line in the hero card, the
  Heroes page and the fight's spell tooltip (`src/game/main.ts`, `src/heroMode.ts`; picture `docs/heroes/spell-rules-tooltip.jpg`).
  The check page `docs/heroes/spell-rules-check.html`, the sheet `docs/heroes/spell-rules.md`; `--check` exits 1 on a failure.
- **The walk reading counts** (the user, 2026-11-19), written into docs/pipeline/new-hero.md rule 4 and kits-v5.md. All 164 spells now
  pass it (`spell-rules.py --check` exits 0); by the radius reading 18 zones still fall short (listed on the check page, for reference).
- **Retimed to pass:** Nyx's Umbral Cut wind-up 0.35 -> 0.43 s (`CUT_WIND`), Fenna's Uproot 0.6 -> 1.0 s (`UP_WARN`), Pip's letter
  0.25 -> 0.29 s (`LETTER_WIND`), Wick's Grand Lobby 0.8 -> 1.05 s (`LOBBY_WIND`); Zephyr's Skyward, Marin's Coral Spire and Kagen's Noto
  and Senbon show their zone from the cast (no timing change). Marked not judged with reasons: Null Zone, Flood (lingering), Phase Step
  (placement); Mop Bucket judged as the 16 m/s bolt it is; Umbral Cut by its real 0.7 m walk.
- **Simulator after the change (96 fights each, `sim.py hero Nyx Fenna Pip Wick`):** Pip 51%, Fenna 49%, Nyx 44% (inside 40-60);
  Wick 28%, 29% with his old timing too (fixed since: see the Wick section above, now 53%). The Rust model was not refreshed
  (`python pipeline/rustsim/refresh.py` after hero changes); the fight prints of these four heroes will differ.
- **Not done from change 1:** the CPU does not read the sheet yet; the aim does not draw the stop rule beyond what it drew before.

## Research: MOBA spell mechanics (League, Dota 2, Smite) compared with ours (2026-11-19), done

The user: "research all mobas spells ... all league of legends spells all dota 2 spells and all smite game spells and their mechanics
... compare to ours and think where we could improve ... how is it activated, is it targetable or just free cast", and "write down every
detail into docs". League's 173 kits are already in `docs/knowledge/league-champion-kits.md` and `league-kit-design.md`.
Notes go to `docs/knowledge/moba-research/`, the report to `docs/knowledge/moba-spell-mechanics.md`.
- **Done:** the report `docs/knowledge/moba-spell-mechanics.md` and six notes in `docs/knowledge/moba-research/` (Dota 2 A-M and N-Z
  from Valve's 7.42 feed; Smite 2 and Smite 1 gods plus their numbers; casting systems; our spells inventory). Nothing changed in the
  game: its 15 game and 5 tool improvements are ideas, waiting on the user's pick.
- **Questions it raised for the user:** which reading of the circle-warning rule (0.25 + radius/4) counts (by the radius, Big Yoko's
  Stomp, Brannoc's Quench, Cantor's Duet and Kagen's Noto fail; by the walk from melee reach, only Duet and Nyx's Umbral Cut, by 0.08 s);
  `docs/architecture/hero-mode.md` names Kaia Q and Sefu W as hold spells, but only Lyra Q is one in the code.

## The gallery: twenty tool spells (2026-11-19), done; tool page only, NOT in the game

The user, shown World Sever on the tool page: "lets make more like this effects do like 20 more spells in like different action and
different style but this quality". Design: `pipeline/designs/gallery-20.md` (twenty actions, twenty styles, the quality bar).
Files `src/spells/targeted/gallery/` (each group's spells listed in `g<N>.ts`, wired through `gallery/index.ts`).
- **Done:** all twenty built by ten helpers (two each, in worktrees) and merged; `vfx.selfTest` of all twenty ok (no errors, all hit),
  type check and build pass. Sheets `docs/spells/gallery/<slug>.jpg`, one page `docs/spells/gallery/gallery.html`.
- **Weak spots the helpers named:** quetzal's serpent body reads as shards; the gargoyle is small from the tool camera (its last
  rubble change not re-filmed); the arabesque fan draws a danger zone only for its centre star; the engine's red danger zone tints
  floors before the hit (orrery, charcoal, coral). Not changed unless the user asks.
- **Disk:** 20.6 GB free on C: before the wave (under the 30 GB the user asked for); 1.24 GB of old `tmp_pack_*` files in
  `.git/objects/pack` (failed transfers of 2026-11-16/18) could be deleted, waiting on the user.

## The Scarlet Sheath's spells on the VFX tool page (2026-11-19); the hero Kagen PARKED as a draft at gate 4, not for the game

The user asked for "a move set so that someone is actually fighting", answered "Playable hero kit" and "A new swordsman", and said yes
to the gate-1 card (`docs/heroes/new/sheath-card.html`): a swordsman whose cuts leave marks that only open when he sheathes.
- **Done:** the draft files (`python pipeline/tools/new-hero.py Kagen --theme sheath ...`, `src/heroes/sheath/`, `draft: true`); his
  lore (LORE.md entry, ties with Oblivion, Zephyr, Sir Whiskers; Shiori already had four ties, so hers stays in his story only; codex
  page `docs/lore/codex/heroes/kagen.md`); his model `blender/heroes/real/sheath.py` -> `public/models/heroes/sheath_v4.glb`
  (535 KB, emissive 0.55; scar, star lines on jaw and hands, straw sandals as on the card), on his card with the body of Zephyr and Wick. `hero-check.py Kagen --only model,lore` passes.
- **Gate 2 pictures:** `docs/heroes/new/sheath-gate2-sheet.jpg` (front, face, back, walking, attack, game camera; rows Sefu, Zephyr, Kagen, Kaia: Zephyr strikes with the same pack
  blade clip), `sheath-gate2-large.jpg`, `sheath-gate2-gamecam.jpg` (front and behind) and `sheath-gate2-lineup.jpg`. Rebuild: `D:/blender/blender.exe --background --factory-startup --python
  blender/heroes/real_build.py -- sheath --shots <folder>`; pictures with `_v4sheet('x.jpg', ['sand','sheath','storm'])` on
  `/game?drafts=1` with the frame sink.
- **Gate 2 agreed** ("Yes, the look is right").
- **Gate 3 written:** `pipeline/designs/kit-sheath.md` (640 HP; sword blows and spells leave cut marks, 4 at most, fading 5 s after
  his last cut; Q Issen dash, W Noto the click (3.5 m ring, 0.5 s) with a 0.4 s parry, E Senbon three waves, R Sekai-giri a
  12 m line that opens every mark at 36). The page: `docs/heroes/new/sheath-gate3.html`. **A correction to gate 1:** the card said no
  hero stores damage on the enemy; Mr. Ledger's tab does. The sheet keeps the marks with rules that differ (they never land by
  themselves, a count of 4, the click can be stepped out of) and offers one alternative (cuts on the floor).
- **Gate 3 agreed** ("Yes, build the kit", 2026-11-19).
- **Gate 4 in progress:** the rules are built and proven (commit 2fe6b45e: `src/heroes/sheath/` numbers, the four spells on the blocks,
  the passive with marks, the click's opening, the parry and World Sever's opening, the CPU's `aiHold` / `enemyGoal`); pictures with
  `python pipeline/tools/page-shots.py pipeline/tools/kagen-shots.js docs/spells/kagen --page "/?drafts=1" --browser msedge`.
  The looks are drawn and merged (Issen, Noto and the cut marks on the body; Senbon and Sekai-giri cut down from the tool spells;
  the icons and the portrait). Pictures `docs/spells/kagen/*.jpg` (Frost arena), page `docs/heroes/new/sheath-gate4.html`. Self-test of
  the four spells clean; 15 CPU fights, no errors (9 won, before any tuning). Only Sekai-giri has a full-screen impact frame.
- **The icons are a stand-in export:** VectorCraft is not on this computer; on the one that has it, run
  `python pipeline/icons/vectorcraft/make.py kagen` to export `public/icons/spells/kagen-*.svg` properly (the command files are committed).
- **Parked (2026-11-19).** Shown gate 4, the user: "i like what you did but all i wanted was to do some spells so just go back to our
  vfx tool and try it there dont add it to arena". So Kagen stays a draft (`draft: true`: not on the roster, in the shop, the CPU's
  picks or the Codex) and goes no further through the gates (no balance, no release) unless the user asks. His four spells are on the
  TOOL page (`/`) as targeted spells next to World Sever and Thousand Swords: `src/spells/targeted/index.ts` lists
  `src/heroes/sheath/fight.ts`'s spells there when the draft is not shown. Pictures as the tool plays them:
  `python pipeline/tools/page-shots.py pipeline/tools/sheath-tool-shots.js docs/spells/kagen/tool --browser msedge` -> `docs/spells/kagen/tool/`.
  On the tool page there is no passive, so no cut marks are laid and Noto's click opens none (its look still plays).

## Showpieces: eleven short anime special moves, five with 3D creatures (2026-11-18); all pushed (the rest on 2026-11-19); NOT live

- **Later the same day:** the user asked for "more of those movie vfx", six, themes my pick: Phoenix Rebirth, Black Sun Eclipse,
  Sakura Requiem, Celestial Clockwork, Sun Scarab, Spirit Lanterns (all 2D). And two spells in the same style in the tool's
  arena: World Sever and Thousand Swords (`src/spells/targeted/`, picture `docs/spells/world-sever-thousand-swords.jpg`).


- **Asked:** the user sent a 15 s clip (a katana's draw tearing the world open onto a dragon's eye) and asked for "something
  like this" in the VFX tool, as a page in the tool (not in the game), in the clip's look; then "4 more, theme and effect
  you decide"; then the creatures "more real with continuous bodies, like the champs", heads matched to real and fantasy
  dragons.
- **Built:** `/showpiece` (`showpiece.html`, `src/showpiece/`): a player with a timeline of beats and Save video. Five pieces:
  Scarlet Sheath (after the clip), Raijin's Verdict (thunder), Tidebreaker (water), Frost Lotus (ice), Jade Serpent (wind).
  Tidebreaker's dragon, Jade Serpent's serpent and Scarlet Sheath's eye are real 3D models built in Blender
  (`blender/creatures/`), bent and drawn into the 2D layers in code. How it works: [architecture/showpiece.md](architecture/showpiece.md).
  Films and picture sheets: `docs/showpiece/`. Stills and films: `python -I pipeline/tools/showpiece-shots.py`.
- **Not done / for the user's eye:** the 3D creatures are a first pass (the user has seen the water dragon only as a still);
  the page loads its kanji from Google Fonts; it ships with the next deploy.

## Now (2026-11-16, evening): the user's decisions on the open list ("u decide for those"), and the agents working on them

**PUSHED AND LIVE 2026-11-16 (evening; the user: "push and deploy"): `main` = f1467f49, Cloudflare version 09afdcab.** Everything
below is live, PROTOCOL 19; the News release "The Climb alive and fought together, ..." set live.
All 80 hero fight prints match their references, `SMOKE_SLOW=2 npm run test:server` passes, tsc and build pass. Waiting on the
user: a look at the day's pages.
Open small items: the Rust re-grade of Mr. Ledger and Barry Cloudsley; a quiet re-measure of the Climb life's frame cost (the command
in the life entry); about 15 heroes still time some rules on the computer's clock; empty folders under `.t3/worktrees` the app holds.

**Decided by the parent (the user: "you decide"):**
1. The Climb's life: yes for chapters II-V the same way as the Sea; plain Coast-folk workers (and one plain worker per chapter) built
   in Blender for the walkers; the amount as it is; phones keep the lighter set; no sound for now (a new system for the whole game).
2. The other 39 heroes move into the hero framework, about 8 a batch, every batch with all 80 fight prints the same.
3. The hero bugs (framework design section 8) are fixed AFTER the move (so the move's prints stay a clean proof), as the tooltips
   say, each fixed hero then checked in the simulator.
4. The gates: the lore changes, not the floors (Opaline and Oblivion hold their chapter's first gate; the others are champions the
   Tower drew to its gates).
5. The cream and white robes that bloom in the Sands' and War's light: about 15 % darker cloth.
6. A won ruler: the hero stays in front of the door (as the code's comment meant, as the party fight does).
7. Cantor's spell icons: the pink notes redrawn as engraved gold.
8. The upright staffs in casts: kept.
9. The lore follows the accepted models: the Pearl Tyrant a woman, the beast-rulers described as drawn; the named mothers (the Dune
   Mother, Mother Kelp, Grandmother Thorn) "her" everywhere.
10. Ruler looks fixed: fallen rulers no longer through the floor, Ash's legs above it in casts, the Heart's crown rays clear of it,
   the Crow King's staff upright in his kneel.
11. Arenas fixed: the Glade's tree crowns out of the corner at the widest zoom, Frost's low ice and the Temple's two lintels (if real).

**Merged today, not live** (each with its entry below): stage 3 of the open world (PROTOCOL 19), spell icons for all 40, the sixteen
hero touches and 20 portraits, the hero framework's design and fight prints, Anka moved (a fifth smaller start), the model reviews
(Climb, bosses, arenas; the 40 heroes; round 2), the Climb review of all 50 floors and its follow-up, the Sea's life
(`src/tower/world/life/`; `?life=0` off, `?life=lite` the phone set). Server tests pass on the merged code with the machine quiet.
Stray folders to delete by hand: `C:\c` (261 MB of misplaced scratch copies), `C:\x`, `C:\x2` (empty).

**Running (six agents, the limit; one Blender agent):**
- Climb small fixes (floor 1's ruler named the Drowned Admiral, the phone badge box, floor 41's spots off the stone drums, enemy shots
  leaving from the hand: visual only).
- Climb life, chapters II-V (`src/tower/world/life/`, one chapter at a time, page `docs/tower/life/`).
- Blender round (the one Blender agent): plain workers for the walkers (two Coast-folk, one per other chapter), the darker robes, the
  arena fixes (Frost, Temple, Glade); page `docs/models/blender-round/`.
- Hero framework step 4: the other 39 heroes moved in batches of about 8, each with all 80 prints the same; then step 5 (the
  new-hero command, the workbench page) if time allows. The one writer of the four shared engine files.
- Ruler and boss looks (fallen rulers, Ash's legs, the Heart's crown, the Crow King's staff; Ash and the lava); page
  `docs/models/review/round3/`.
- Lore and Climb words (the gates, the rulers as drawn, the mothers "her"), a won ruler stays at the door, Cantor's icons in gold; page
  `docs/lore/changes-2026-11-16.html`.
- **Done and merged (2026-11-16): the Blender round** (page `docs/models/blender-round/index.html`): six plain workers for the walkers
  (sea_dockhand, sea_fishwife, wood_cutter, sands_water, deep_miner, war_gleaner; passed to the life agent to wire, and their names to
  the lore agent); eight people's cream and white robes darker (no more glow in the Sands' and War's light); Frost's toppled ice shards
  shortened (an edit of the exported file, `blender/arenas/frost_shard_fix.py`); the Temple's lintels a deliberate ruin (left); the
  Glade's near crowns kept out of the lower corners (`src/arenas/glade.ts`, one line; the seeded dressing moves, the fight print
  stays). Work clips (kneel, harvest, carry) not added: +366 KB (+30 %) on the animation file every player loads.
**Done, not merged:** the hero bugs (design section 8), see today's entry.

**Load and disk (2026-11-16; the user: "lets clean up some worktrees and make adjustments so there will be not that much load"):**
58 worktrees of merged jobs removed (their `node_modules` links unlinked first; the main `node_modules` intact): C: free 16 -> 42 GB.
Kept: the running agents' five and six with work never merged (`t3/tune-cantor-brannoc-vesper-1`, `t3/texturecraft-hero-sample`,
`t3/twin-forge-party-fight`, `t3/twin-flames-party-boss-room` (changes not committed), a scratch `dry` copy, a `.claude/worktrees` one).
New: `pipeline/tools/heavy.py` (one timing run at a time across worktrees), `SMOKE_SLOW=2` for the server tests under load (and the
shop's late "left" fixed), the load rules in CLAUDE.md. Not changed (the user's own config): the `rea` MCP server in `~/.claude.json`
starts with every agent session (about 90 MB each, and it often fails to connect here).

**Running now (2026-11-16, late):** the Climb life II-V; the hero bugs (design section 8 and 11, one commit per item, each changed
hero through the simulator; page `docs/pipeline/hero-framework/bugs.html`). Done since: the blocks trial and step 5 (the new-hero
command, the workbench, the check command; entries below).

- **Done and merged (2026-11-16): the spell blocks trial** (page `docs/pipeline/hero-framework/blocks-trial.html`, design section 12):
  Sefu, Professor Puff, Big Yoko, 8 of 12 spells on the blocks (-21 % lines; drawing code unchanged, four fifths of a spell), 4 stay
  code; all 80 prints, the roster and the looks (`pipeline/tools/spell-look-compare.py`) the same. **Decided (the parent, from its
  recommendation):** new heroes on the blocks; an old hero's fitting spells move when it is opened for a fix or rebalance; no mass
  conversion (about 12-15 h for a fifth fewer lines). **Running:** step 5 (the new-hero command, the workbench, the one-hero check
  command, `new-hero.md` rewritten); its hook in `src/main.ts` waits until the hero bugs agent is merged.

## Today's entries (2026-11-16)
- **Done and merged (2026-11-16): the hero bugs** (page `docs/pipeline/hero-framework/bugs.html`): Cleaver's table no longer heals
  the enemy; Late Fee, Foreclosure and Lightning Risk hit who is in the circle when it lands (Rust copy too); five kit flags set
  (World Tree, Sinkhole roots; Shadow Double a summon; Stampede a strip; Shepherd's Crook not a stun); ten heroes' rules on the fight
  clock; the server keeps a late Uproot and a quick Tag Out; the CPU's hold rule fires (Tempo, Anka, Zephyr, Marin untouchable); 93
  files' old numbers in comments; the move's loose ends. Every changed hero inside the simulator's noise (±7). The merge with the
  blocks trial was resolved by hand (Sefu's and Big Yoko's blocks kept, the fight clock and comments re-applied). **Decided by the
  parent:** Ember Flight's dash flag and Chain Hammer's stun flag stay off (they broke Anka's and Brannoc's CPU; branch
  `t3/hero-bugs-held-flags`); the hold rule kept for the four; Gus's Flood stays without a bonus (the tooltip dropped it on purpose
  on 2026-11-04). **Not done:** the Rust re-grade of Mr. Ledger and Barry Cloudsley (`python pipeline/rustfull/grade.py`); Brannoc's
  Rust port is older than his rework; about 15 more heroes time some rules on the computer's clock; perf prints and the rough Rust
  model (`python pipeline/rustsim/refresh.py`) not rerun.

- **Done and merged, not live (2026-11-16): the spell blocks trial** (page
- **Done and merged, not live (2026-11-16): hero framework step 5: the new-hero command, the
  workbench, the check command** (page `docs/pipeline/hero-framework/new-hero-tools.html`; design section 13; `new-hero.md` part 3
  rewritten, its ten rules and six gates kept). `python pipeline/tools/new-hero.py <Name>` makes a hero's 14 files as a **draft**
  (card with `draft: true`, `numbers.ts`, four spells on the blocks with a sketch look, passive, stand-in icons, icon and model
  stubs, kit sheet, lore entry and codex stubs, the checklist `docs/heroes/new/<theme>.md`); a draft is off the roster, shop, CPU
  picks and Codex, and shows on the workbench and with `?drafts=1` on the dev server. The workbench `/workbench.html` (its own
  page; on the tool page with `/?bench` once the hook is in) plays any hero against the CPU or the dummies, draws each spell's
  reach and last cast on the floor and its timing in a panel, edits numbers and blocks live and lists the changes to copy back,
  and shows the balance commands and their last results. `python pipeline/tools/hero-check.py <Name>` runs prints, simulator,
  online pair, icons at 32 px, model and lore, and writes a page. Tested with a throwaway hero (deleted, not committed): roster
  identical, all 80 fight prints the same, game lore and Codex files unchanged, tsc, build. `hero-check.py Sefu`: six of six pass (53.1% in the simulator); the game's first download the same within 1 KB.
  **Waiting on the parent:** the two-line hook in `src/tool/main.ts` (section 13), after the hero bugs agent is merged.
  **Found:** the model rule "about 25,000 triangles at most" was below 25 of the 41 accepted models (median 26,654; Anka the
  heaviest, 35,646); the check now compares with the other heroes instead.
- **Done, on branch `t3/c4b07aea` (not merged, not live) (2026-11-16): the spell blocks trial** (page
  `docs/pipeline/hero-framework/blocks-trial.html`; design section 12). Twelve spells of Sefu, Professor Puff and Big Yoko tried on
  the blocks: eight moved (Cobra Spit, Shepherd's Crook, Sarcophagus, Helium Bomb, Hot Air, Stomp, Salt Throw, Palm Strike), four
  stayed code (Scarab Stride, Air Hose, Pop!, Sumo Charge: each needs a block no other spell here uses). New blocks: a sure hit
  (`target`), a zone judged once (`zone`: circle, cone, strip), sliders (`tune`), a fuller hit, facing aim, a move at the impact, a
  rules hook per frame, the look's moments before the rules. The eight files -21% lines (the looks moved as they were); rules
  19-47 lines a spell; about 5 minutes of writing a spell. All 80 prints the same, roster identical, self test identical, the looks
  the same frame by frame (new: `pipeline/tools/spell-look-compare.py`, old code against new), tsc, build, guard the same.
  **Waiting on the user: the recommendation** (some shapes only: new heroes on the blocks, a hero's fitting spells when it is
  next opened anyway; no conversion project of the other ~120, about 12-15 hours, a third staying code).
- **Done, not merged (2026-11-16): the hero bugs of the audit** (branch `t3/hero-bugs-audit-fixes`; page
  `docs/pipeline/hero-framework/bugs.html`; design section 8). One commit per fix ("Hero bugs 1" to "9", items 4 and 5 one per flag
  or hero): Madame Cleaver's table no longer heals the enemy; Late Fee, Foreclosure and Lightning Risk hit whoever is in the circle
  when it lands (also the Rust port); World Tree and Sinkhole `cc`, Shadow Double `summon`, Stampede `aim: 'line'`, Shepherd's Crook
  not `cc`; the rules of ten heroes on the fight's clock (`src/fightClock.ts`, `fightNow()`); the server keeps a late Uproot and a
  quick Tag Out (`R_TIMING` in `server/protocol.mjs`, `node server/smoke-test.mjs --relay`); the CPU holds its spells while
  `Trait.untouchable` (Tempo, Anka, Zephyr, Marin); 93 files' stale comments; the blood kit back in `src/effects/parts/`, `kits20.py`
  and the Rust comments on the folders. Gus's Flood needed nothing (its tooltip dropped the bonus on 2026-11-04).
  **Held for the user** (branch `t3/hero-bugs-held-flags`, two commits on top of the fixes): Ember Flight `dash` (silences it for the CPU: 5 flights to 0)
  and Chain Hammer without `cc` (the CPU's Brannoc 48.8% -> 18.1%).
  Simulator (32 fights a foe, through the lock): every changed hero inside +-7; Mabel (64.6 -> 67.0), Wick (39.3 -> 33.3) and
  Grandma Ironknit (69.8 -> 64.9) were run twice a side after a single run landed just past 7 (the sim is not fully seeded). Prints: the changed ones taken again on purpose (Madame Cleaver, Nyx, Bo, Zephyr,
  Marin, Anka, and the frame-edge moves of Gus, Big Yoko, Mabel, Wick, proven by the clock's origin), 80 of 80 the same on the
  final tree. Server tests: 367 pass on the final code (SMOKE_SLOW=2, first run).
  Rust: `guard.py` lists 38 lines (19 before; most are files whose comments item 8 corrected, plus the circles and Sirix's clock); `cargo test` 36 pass. **To do:** re-grade Mr. Ledger and Barry Cloudsley (`grade.py`, their circles), and
  Brannoc's port is older than his rework (game.json re-export, port, grade); `python pipeline/rustsim/refresh.py` and the perf
  prints were not run after these CPU and clock changes; fix 6 is proven at the hub (server checks), not on two screens; about 15 more
  heroes still read the computer's clock.
- **Done and merged (2026-11-16): floors 42-50's stands and both armies' homes** moved 2.4 m off the standards' stone feet, as floor
  41 (81 points; same seeds; pack table rows 42-50); sheets in floors-31-50 "Fixed after"; new `pipeline/tools/climb-spots-probe.mjs`
  (every spot against the cover).
- **Done and merged, not live (2026-11-16): hero framework step 4a, the folder move: all 40 heroes
  in folders, no spell of the 39 on the blocks yet** (page `docs/pipeline/hero-framework/progress.html`; design section 11). The other 39 moved in five batches (the last the
  seven Rust-ported heroes, after `guard.py` learned the folders and `--moved`), every batch with all 80 fight prints the same, the
  roster as the game sees it identical (kits, tooltips, icon pixels, bodies, passives, spells), the never-cast spells' self test
  identical. Nothing names a hero by hand any more (`heroes.ts`, `traits/index.ts`, the game's spell list come from the folders);
  Pim and Pom's card holds both halves and two icon stems; the cards' pointers sit beside them (out of the page's start).
  After the last batch: sim Sefu 44.3/47.4, Mum 41.7/39.6, Kaia 33.1/33.1 (mine/main, ±7); online Sefu v Mum agrees as on main;
  perf prints the same 12 fights as main; Rust guard the same 19 lines as main (the 19th is the merged shot heights); start +6 KB
  (0.1 %); `SMOKE_SLOW=2 npm run test:server` 364 pass. **Not done: the spells onto the blocks** (only Anka's four are; next, a
  spell at a time with its hero's prints; the ported heroes' spells wait for a Rust re-grade) and step 5 (the new-hero command, the
  workbench, `new-hero.md`). New tools: `pipeline/tools/hero-roster.py` (the roster snapshot), `hero-gate5/online_pair.py` (any two
  heroes online), `hero-move-page.py` (the page), `hero-checks.sh` (a batch's gate). Also checked: the built game (vite preview)
  shows the 40 with no errors; the tools that find heroes by path see all 40; online was one run each. **For other branches:** a
  kit edit made before these moves conflicts now (kits split into `hero.ts` and `icons.ts`): redo it in the hero's folder.

- **Done and merged (2026-11-16): the lore and the Climb's words** (branch 8b7a6ecf; page `docs/lore/changes-2026-11-16.html`): the
  gates (Marin, Fenna, Sefu, Opaline, Oblivion hold their chapter's first gate; the others are champions the Tower drew), the rulers
  described as drawn (the Pearl Tyrant a woman, the Bell Below's ringer, the Scarab Colossus a giantess in the shell, ...), the six
  workers in the codex, the named women "her" on 19 floors, a won ruler stays at its door (solo; a loss still goes to the waystone),
  Cantor's icons in engraved gold. Then merged too: the Admiral's key, one name in the codex, the War Drummer as drawn (a horned
  giant; still the boy Cleaver adopts: the Tower keeps him in the war's shape), the named men "he" (a list in `gen/core.ts`).

- **Done and merged, not live (2026-11-16): the Climb's life, chapters II to V** (branch `t3/tower-chapters-life`, one commit a
  chapter; page `docs/tower/life/index.html`, a section a chapter). The Wood (`life/wood.ts`: wood pigeons in the crowns, hinds/foxes/
  hares that bolt, smoke through the burners' thatch, airing lines, butterflies, dragonflies and rings at the spring); the Sands
  (`sands.ts`: kites that leave when the storm comes, tethered camels, lizards, dyed cloths, pennants, smoke, oasis rings); the Deep
  (`deep.ts`: moths at the lights, spores, drips that ring the pools, a pale fish, bats, stove smoke; no light of its own, nothing dark
  standing still); the War (`war.ts`: crows, ash, the burned farm's smoke, tethered wagon horses, bandages drying, drum pennants). The
  six Blender walkers wired (`WALKER_MODELS`, one line a chapter; routes now keep 6 m apart, which moved one route on Sea floors 1, 5
  and 8); the Sea's land chimneys smoke (`landLife` in `land.ts`). Airing lines hang over the heads (feet 2.5 m up); tethered camels and
  horses step aside when the hero walks into them. Fights the same life on/off, checked again on the final code: floors 1 `98b0044a`,
  11 `433b3ded`, 15 `8e91ae97`, 25 `f3eab003`, 35 `963fdc00`, 41 `5267e5db`, 45 `18d15a15` (the life-off prints of the same code). **One change outside the life:** the War's rain (`warZone.ts` `Rain`)
  rolled the fight's dice for its drops, so any change to a War floor's setup moved its fight; it has dice of its own now (looks the
  same), and the War floors' fight prints changed with it (life off: floor 41 `5267e5db`, floor 45 `18d15a15`). Not measured well:
  frame times (the computer was loaded all afternoon; the life's own update is 0.06 to 0.27 ms a frame, timed alone): the quiet
  re-measure is `python pipeline/tools/heavy.py run -- python pipeline/tools/perf.py scenes --label life-quiet --scenes
  world-2,gen-15,gen-25,gen-35,gen-45 --profiles desktop,phone-4x --port 5203` twice, once with `--set "{\"globals\":{\"__noLife\":true}}"`
  and a second label, then `python pipeline/tools/perf-show.py <off> <on>`. Left out on purpose: blowing sand and dust devils (unreadable
  from the game's camera), heat shimmer (a new full-screen pass), moving the land's sails (they are merged into its ground).
- **Done and merged (2026-11-16): Climb small fixes** (branch 0aedd452): floor 1's ruler is the Drowned Admiral (four generator lines
  and the pieces' name); the phone's passive box fits (82 px, clear of the floor panel, also for resource-bar heroes); floor 41's nine
  spots 1.5 m off the stone drums (floors 42-50 are laid out the same way and likely have it too: next); enemy bolts leave from the
  hand (net caster, slinger, bowman, thorn sprite) and glide to 1.1 m, the hit unchanged (prints the same). Rust guard lists 19 lines
  (the new one `projectile.ts`, drawing only). Passed to the lore agent: "The Captain's Key" -> the Admiral's, and the codex's note
  that the ruler has two names.

- **Done and merged (2026-11-16): ruler and boss looks** (page `docs/models/review/round3/index.html`): fallen rulers lie on the floor
  (0-3 cm, was up to 1.6 m under), Ash's feet on the floor in all his casts, the Heart's crown sways instead of turning (rays clear of
  the floor), the five staff rulers kneel with the staff up (kept for all five, by the parent). Ash on the lava: his charge stops
  1.4 m inside the floor; his wide body only looks out over the lava from the steep camera; left as it is (the parent: the charge's
  reach stays). Prints the same (duel, raid solo, party, Ash, Heart, world 1 and 5); heroes unchanged.


Running, each in its own thread and worktree (`git worktree list`), from its "Paused mid-work" commit, told to finish and check:
- **Done, not merged, not live (2026-11-16): the lore follows the floors and the models, the mothers "her", a won ruler at its door,
  Cantor's icons in gold** (branch `t3/climb-lore-rulers-gates`; decisions 4, 6, 7, 9). Page `docs/lore/changes-2026-11-16.html`.
  The gates: Marin, Fenna, Sefu, Opaline, Oblivion hold their chapter's first gate, the gates above are champions the Tower drew to
  them (LORE.md, canon 12, the Climb's pages, five heroes' pages). The rulers as drawn: the Pearl Tyrant a woman; the Bell Below, the
  Lantern Leviathan, the Elder Root (Fenna's oak in an old man's shape), the Hollow Elder, the Lantern Root, the Grey Oak, the Mire
  Heart, the Scarab Colossus (still the Scarab King's mother: her helm hides the face), the Dune Colossus, the Brass Sphinx, the
  Glass Serpent, the Prism Mother, Mother of Echoes, the Drowned Lantern described as the people the models are; every event kept
  (rulers.md, story ch. 6, 8, 9, 13, in-game.md). Floors: the named women "her" (21 lines on 19 floors), and in a commit of its own
  the Wood keeper's him/her for the four Wood rulers now people and six "It ..." boss titles, then the ruler fights' hints ("Cut the roots that feed her...", "He goes under the
  sand..."; floors 12-29 and 21): droppable. The six plain workers (the Dockhand, the Fishwife, the Woodcutter, the Water-Carrier,
  the Ore-Carrier, the Gleaner) have their entries in the Climb's chapters and their peoples' pages. Floor 1's quest is "The
  Admiral's Key" (it lies in the wreck of his flagship; the keeper: "a chain only his own key will lift"), and the codex settles
  the ruler as the Drowned Admiral, one name (canon, names, rulers). `game.ts` `pieceDone`: a
  won ruler leaves the hero in front of its door. Cantor's four icons: engraved gold notes on plum lacquer (before:
  `docs/icons/batch-5/cantor-before/`). Checked: a no-op re-bake was clean before the change, and after it only the intended words
  changed; lore-page, lore-codex and lore-game re-made with only the intended lines; the route bot clears floors 1, 21 and all 26 generated floors whose words changed (no errors, no stuck step);
  the handmade floors' bakes (11, 21, 31, 41, the harbour) and a bake after merging the small fixes show no content change; the door rule in five cases; tsc, build; server tests: three of five runs 364 of 364; two failed on timing (one
  "shop: timeout waiting for raid_gate", one not captured); the server imports none of this batch's files. Then (the parent's
  decisions): the War Drummer is the drawn horned giant in the lore, still the azure's drummer boy under the helm (Cleaver's story
  kept); the named men are "he" (gen/core.ts `MEN`, 25 lines on 20 floors; beasts, things and names that do not say stay "it");
  floor 11's "cut the roots that feed it" stays (the Elder Root is still the oak). Checked: re-bake only those lines, lore scripts
  only the drummer's lines, the route bot clears the 20 floors (3, 6, 9, 24-26, 28, 32, 35, 37, 40, 42-50; floor 6 cleared with
  7 falls, 49 with 5: the bot's fights, the words change nothing there), tsc, build, `SMOKE_SLOW=2` server tests 364 of 364.
- Open world stage 3: done and merged (the entry below).
- **Done, on branch `t3/b9981adf` (not merged, not live) (2026-11-16): the model review, round 3: decision 10's four ruler and boss
  looks** (page `docs/models/review/round3/index.html`, linked from round 2's). Fallen Climb rulers lie on the floor (all 15: 0.1-1.5 m
  under -> 0.00-0.03 m; `RealHero.restOnFloor`, Climb figures only); Ash's legs stay on the floor in every cast, the kneel and the fall
  (up to 2.4 m under -> 0.00; `BodyParts.keepAbove`); the Heart of Noon's crown sways in its last phase instead of turning its long rays
  into the floor (lowest -1.09 -> +0.81 m); a kneeling staff ruler holds its staff up, planted in front (all five staff rulers alike:
  worth the user's eye; `RealHero.plantHeld`). Ash on the lava: not a fight fault (the Charge stops 1.4 m inside the 16 m floor; his
  body hangs 0.4 m over the stone lip); stopping it 1.8 m short is a rule change and waits for a yes. Proof: seven perf prints the
  same before and after (duel-temple 90b1abaa, raid-solo ff20c830, raid-party 9c4a9c48, raid-ash e47e69ce, raid-heart d2d3cf3e, world-1
  98b0044a, world-5 b2403b4c), hero prints Anka, Kaia, Sefu the same. One News item. No Blender rebuild needed.
- **Done and merged, not live (2026-11-16): the sixteen hero touches, the underwear cover, 20 portraits** (branch 8c8d023c). Page
  `docs/heroes/touch/index.html`. Each of the sixteen shows its people (skin, eyes, marks; LORE.md and the codex lines updated);
  only Big Yoko showed the painted underwear, and the build now covers it on every hero; 20 portraits redrawn. Worth the user's eye:
  marks show only close up; Anka a little lighter; Wick's braids read as beads close up.
- **Done and merged, not live (2026-11-16): spell icons by VectorCraft for all 40 heroes** (163, version B; merge dd9ec68b).
  Overview `docs/icons/index.html` (every hero's four at 64 and 32 px beside today's), `docs/icons/all-32.png`. Lazy loaded
  (`src/icons/vc.ts`, two lines in `src/heroes.ts`; SVGs `public/icons/spells/`), the canvas icons stay as the fallback; the page's
  start grows 489 bytes gzipped. 21 palette rows added to the art bible. Waiting on the user: a look; weakest at 32 px: Lyra's Q and
  W (thin), the Illusionist's E and R (both hats), Sirix's swarms and Brannoc's Quench (busy); Cantor's pink notes are the nearest to
  cartoon (redraw as engraved gold?). Not tried on Safari.
- **Done and merged, not live (2026-11-16): the hero framework, steps 1 and 2** (the design `docs/pipeline/hero-framework.md`, its page
  `docs/pipeline/hero-framework/index.html`, two fight prints per hero: `python pipeline/tools/hero-prints.py check` and
  `check --foe Brannoc`, add `--port 5192` or another free port). Waiting on the user: the "found broken" list (section 8).
- **Done and merged, not live (2026-11-16): step 3, Anka moved** (page
  `docs/pipeline/hero-framework/anka.html`, design section 10). All of her in `src/heroes/phoenix/` (card, numbers, passive, spells,
  look parts, old icons), found by `import.meta.glob` (`src/heroes/index.ts`); her four spells on the first spell blocks
  (`src/heroes/framework/`: bolt, circles after a fuse, a swept lane, a move; the runner). The game now registers only the spells it
  can play (`src/spells/targeted/game.ts`): its first download 7,576 KB -> 6,065 KB of script (a fifth less). Proven: 80 of 80 fight
  prints the same, the roster identical, sim 52.1% (old code 49.5%), online two screens agree 98-99% as at gate 5, perf prints the
  same fights, Rust guard unchanged (18 lines, none hers), tsc, build, 364 server checks. Shared engine files: only `src/game/main.ts`, two lines (the game's spell list); `duel.ts`,
  `arena.ts`, `heroMode.ts`, `runtime.ts` untouched. For the next batches: a hero's, boss's or floor's spell goes in
  `src/spells/targeted/game.ts` (one added only to `index.ts` is tool-only and plays nothing in the game); `guard.py` still finds
  heroes in `src/kits` and must learn the folders before a ported hero moves. Waiting on
  the user: a look at the page, then whether to move the other 39 (about 8 a batch, each with its prints).
- The Climb review (the user: "go slowly through all tower floors, check everything that is done and correct it"): two agents,
  floors 1-30 and floors 31-50, one floor at a time; small fixes committed per floor, anything bigger or a matter of taste listed
  for the user; pages `docs/tower/review/floors-01-30/` and `floors-31-50/`. They keep off the stage 3 files.
- **Done and merged, not live (2026-11-16): the model review of the Climb, the bosses and the arenas** (58 models; page
  `docs/models/review/index.html`). Fixed in code: the War bowman levels his crossbow; the Pale One's and the rulers' gowns no longer
  sink at a blow; the five staff rulers plant the staff instead of driving it 2 m into the floor (`climbFigure` in `src/heroFigure.ts`,
  Climb models only); enemies backing off or circling step the way they go; 16 enemy looks' health bars above the crown (set from
  measurements, not looked at). Blender list (`docs/models/review/blender-list.md`): Tide Judge glaive and Harbour cannons passed to
  the heroes' review (the one Blender agent); the cream that blooms white on seven people in the Sands' and War's light waits on the
  user (15 % darker, `#cdbf9c`?). The Turncloak's placement on floors 42-43 passed to the floors 31-50 review. For the engine: every
  enemy's shot leaves at 1.1 m (`src/effects/projectile.ts`), the bowman's crossbow is at 1.7 m. Not checked: the Heart of Noon, the
  rulers' flinch, kneel and fall, the older arenas' backdrops.
- **Done, on branch `t3/1cbb14d0` (not merged, not live) (2026-11-16): the heroes' model review** (page `docs/heroes/review/index.html`).
  All 40 measured through every clip (`pipeline/tools/hero-review.js`), a sheet each, a CPU duel each over the nine arenas, three on a
  Climb floor. Three faults across the roster, fixed in code (`src/motion/real.ts`, two lines in `HeroFigure.followReal`), no model
  rebuilt: every hero stood 3-12 cm sunk into the floor and big boots rolled up to 13 cm under it in a stride (now raised at load and
  planted in a stride); hands went into coats and robes (the older figures' push-out now on the fourth style, eased); 16 of the 18
  left-hand holders laid their staff, scepter, lyre, lantern on its side in every cast (now upright; Anka's fan and Silvane's mirror left
  as they were). Duel prints unchanged (temple 90b1abaa, harbour d8b98583; `docs/perf/data/heroreview.json`).
  **Waiting on the user:** the list on the page (staffs upright: keep?; Professor Puff casts with his empty hand; Sefu's headdress in
  his dash; Big Yoko's arms over the rope; Fenna's staff at her antlers). **Also done on the branch:** the model review's Blender
  round (the Tide Judge's glaive shortened behind the hand, the harbour's cannons at 0.9: page `docs/heroes/review/blender.html`;
  the cream bloom still waits on the user). The fixes reach the Climb's 55 figures too (same build): they stood 2-8 cm sunk and now
  stand on the floor; prints of duel-temple, tower-horde, world-1 and world-3 are the same as on feat/particle-editor
  (`docs/perf/data/heroreview-climb.json`, `heroreview-pe.json`).
- **Done, on branch `t3/4027b1bb` (not merged, not live) (2026-11-16): the model review, round 2** (page
  `docs/models/review/round2/index.html`, linked from the first round's page): what the two rounds left unchecked, looked at in the game.
  Fixed: the Heart of Noon's rings sank 2.8 m under the floor in its fall (now lie on it, `src/raid/bodies/heart.ts`); the Hollow Oak's
  and the Raider Chief's health bars raised clear of branches and glaive (`foeKinds.ts`). Fine: every hero's soles on all five chapters'
  floors, the 40 heroes' and 25 people's sizes, the five older arenas from the duel camera, the rulers' flinch, kneel, knock-up, 14 bars.
  Prints duel-temple, raid-party, world-1, world-4 the same before and after (`docs/perf/data/r2-before.json`, `r2-after.json`; world-1
  is 98b0044a on this branch already before the change, not d862aa08 as in prints.json). **Waiting on the user:** the rulers lying through the floor
  when they fall (Scarab 1.5 m), Ash's rigid legs a metre under the floor in every cast, the Heart's crown rays in its last phase, the
  Crow King's staff head-down in his kneel, the Glade's tree crowns at the widest zoom, small arena notes. **For the floor reviewers
  (31-50):** floor 41's places "east" and "north" and four pack homes sit on 0.9 m drums of cover. **For the engine:** where shots leave
  (1.1 m for all; a proposal of about six lines in `projectile.ts` on the page). Not done: a hero casting spells on a Climb floor.
- **Running (the user: "look at the map and fill it to be more lively"):** a livelier Climb, ambient life as a layer of its own
  (birds, fish, smoke, wind, people at work, set dressing); chapter I (the Sea) first, page `docs/tower/life/`, then it stops for the
  user's yes before the other four chapters.
- **Server tests (2026-11-16):** failed three times under load (six agents running), each time on a different timing check; on the
  merged code with the machine quiet they pass (`npm run test:server`).
- Stray: `C:\c` (261 MB of misplaced scratch copies, an agent's wrong path) could not be removed (safety check); the user may delete it.
- **Done and merged, not live (2026-11-16): the heroes' model review** (page `docs/heroes/review/index.html`): every hero stood 3-12 cm
  sunk (now on the floor), hands went into long coats (arms now clear), staffs and lanterns lay crosswise in casts (now upright for 16
  of 18; one line to undo: `uprightHeld` in `HeroFigure.followReal`); the Climb's 55 figures on the floor too; the Tide Judge's glaive
  and the Harbour's cannons rebuilt in Blender. Prints unchanged. For the user: the upright staffs; Anka's fan and Silvane's mirror
  left flat; Professor Puff casts with his empty hand; Sefu's headdress in Scarab Stride; Big Yoko's arms 25 degrees out; Fenna's
  staff brushes her antlers.
- **Done and merged, not live (2026-11-16): model review round 2** (page `docs/models/review/round2/index.html`): the Heart of Noon
  in its room and the Warden, Ash and Ember filmed; the rulers' flinch, kneel and fall; the 16 health bars; the five older arenas; all
  40 heroes on each chapter's first floor; a line-up of 40 heroes and the 25 people. Fixed: the Heart's three rings sank 2.8 m when it
  fell (now on the floor); the Hollow Oak's and the Raider Chief's health bars clear. For the user: big rulers lie up to 1.5 m into
  the floor when fallen; Ash's legs go a metre under the floor in casts; the Heart's crown rays turn into the floor in its last phase;
  the Crow King's staff head-down when kneeling; the Glade's tree crowns fill a corner at the widest zoom; Frost's low ice and two
  Temple lintels. For the Raid's owner: once Ash charged past the room's edge onto the lava. Passed to the small-fixes agent: floor
  41's spots on stone drums, and the shots' start height (proposal in the page).
- **Done and merged, not live (2026-11-16): the Climb's floors 1 to 30 checked one by one** (branch 9dd77508; page
  `docs/tower/review/floors-01-30/index.html`, an entry per floor `fNN/README.md`, tools `pipeline/tools/climb-review*`). All 30 cleared
  by the bot with no errors and no stuck spots; every place reachable; every ruler on its own model. Eight faults, all in the words,
  fixed in the generators (floor 1's market and beacon names, the map's names (the 31-50 version kept), "is" -> "are" on 4, 5, 28, the
  Wood's Lost Spade item, the Thorn Mother "it", floor 20's "has fallen", the Sands' lair door naming its own key). **Waiting on the
  user:** floor 1's ruler is "the Drowned Captain" but the lore and the model say the Drowned Admiral (five strings); the Pearl Tyrant
  (6) a man in the lore, drawn as a crowned woman; many rulers are beasts or things in the lore but drawn as people (accepted line-ups:
  change the lore's words, or new models); named enemies all "it" (the Dune Mother "her" on 21 only); on a phone the hero's badge box
  is taller than its contents (`src/tower/world/hud.ts`).
- **Done and merged, not live (2026-11-16): the Sea's life** (branch `t3/climb-sea-chapter-life` a8d3d4c3; page
  `docs/tower/life/index.html` in that worktree): gulls, smoke, cloth in the wind, boats, rings and fish, walkers, small things on the
  ground, as a layer `src/tower/world/life/` (3 lines in `world.ts`; `?life=0` off, `?life=lite` the phone set). Fights the same with
  it on or off; desktop +0.3-1 ms, phone about +2-5 ms (noisy). Asked: yes for the other four chapters? Coast workers built for the
  walkers? more or less? phones lighter or off? sound (a new system)? `land.ts` would need one line (`landLife`) for chimneys and sails.
Nothing pushed or deployed: everything merged on `feat/particle-editor` is still not live.

**Done and merged, not live (2026-11-16): the Climb's floors 31 to 50 checked one by one** (the user: "go slowly through all tower
floors and one by one check all things that are done and correct them"; floors 1 to 30 by another agent). Page with pictures:
`docs/tower/review/floors-31-50/index.html` (remake: `python docs/tower/review/floors-31-50/make.py`). All 20 played through by the
route bot with no page errors, every spot reachable, every model, line and name looked at. Eight faults fixed at their cause: the big
map's names overlapping and running off its edge, the minimap under people's marks (`map.ts`, all floors), floor 31's giver's line,
floor 32's jetty through a ridge, the Deep's wall crystals hanging in the air (all ten Deep floors), Brannoc not shown as floor 41's
rival, "Ash and Ember waits" on floor 50, the Turncloak standing in the camp's bench and tent (42 to 50; from the model review). News item "The Deep and the War, floor by floor, set right" (`live: false`).
Also checked: the War's two armies on 42-50 with a banner taken, the fights on a phone.
**Done, not merged, not live (2026-11-16): the follow-up round** on branch `t3/tower-review-floors-31-50` (to merge into
`feat/particle-editor`), eight items from the list made as faults: people's marks under the HUD (`hud.ts` layer 5), the set piece's
title box under the hero's panel (`pieces/hud.ts`), the trial rooms show the Climb's floor (the fight's tuned height kept), a rival who is
the player's own hero is the next on the roster (`rival.ts`; floor 32 as Lyra meets Vitriol), the War's words (the Iron Marshal's
title, four last phases, the Camp-Mother on 43/45/47/49), "No life lost" after a lost trial. All chapters for the shared ones. Page
section "The follow-up round"; News item "Clearer fights and your own rival on the Climb" (`live: false`).
**Waiting on the user:** who holds the gates (the codex says Opaline and Oblivion; the generated floors have others), the white-robed
people in the War's sun, a won ruler sends the hero to the last waystone. Two empty folders, `C:\x` and `C:\x2`, left by a mistyped
picture folder, can be deleted by hand.

## Paused (2026-11-14, late) and RESUMED (2026-11-15, the user: "continue")

The three agents below were restarted in their own threads from their saved commits and are running again; the deep lore starts when one finishes (three at most).
- **Not pushed, not live:** everything merged on `feat/particle-editor` since the last deploy (next section): the lore in the game,
  clans and clan chat, leaderboards, the Climb's 25 people, the prop fixes, the minimap and M map, the duel queue count.
- **Running again from a "Paused mid-work" commit on each branch (not merged yet):**
  Resume each by a new agent in its worktree (`git worktree list`) with its brief, telling it to finish and check from that commit.
- **Done and merged, not live (2026-11-15):** the Climb's open world stage 2, shared packs and scaling with players (PROTOCOL 18;
  `pipeline/designs/climb-open-world.md`, pictures `docs/tower/openworld/stage2/`). Signed-in players on a floor fight the same packs;
  the first to wake a pack runs it, it passes to the oldest player near if they leave; packs grow with the players in the fight
  (health x(1+0.6 per extra), blows x(1+0.15)); a kill counts for all who hit it in its last 10 s; a cleared pack respawns after 3 min
  when two or more are on the floor. Tested in two real tabs (screens agree within 0.1 m; hand-over in 0.3 s). 23 new server
  checks. Known: the phone frame with others' packs is not measured cleanly (the floor alone is already over a frame on phone-4x);
  the raid perf print moved (34f75b29, follows how the code loads, not the change); after any change to a floor's packs run
  `node pipeline/tools/climb-packs.mjs`. Stage 3 (doors and bosses together) is described in the design; waits on the user's look.
- **Done and merged, not live (2026-11-15):** the engine pieces for the twenty new heroes (`pipeline/designs/heroes20-engine.md`;
  tests `python pipeline/tools/heroes20-engine/run.py all`): 17 pieces from the sheets plus 3 found (enemy HP, facing, footprint
  trail, lines and strips, a second cast origin, what the CPU walks round, HP bar cuts, an engine channel over `stacks`, sleep,
  spell-stopping wards, leash and swap, a sealed key, tokens, one-sided ground, breaking cover, a bolt-pulling lantern, placed things
  with HP, a dash that fizzles, unseen, a cleanse), each tested, checked online with two bots. No hero or kit yet; nothing a player
  sees changes. Seventeen of the twenty can be built with no more engine work; Corbel (perching), Hesk (the golem that turns) and
  Thessa (the seam) only in a simpler form. Builders' notes are in the design file. The raid perf print varies run to run on the same
  code: fixed since (the leftovers entry in this section).
- **Fixed:** the server test "shop: timeout waiting for boards" failed on Sundays (the test moved its clock a day, into the next
  week, before its Tower report). Now 329 server checks pass.
- **Done and merged, not live (2026-11-15): the leftovers.** Grass kept off cliff faces on every Climb chapter (one rule, `grassStands`
  in `src/tower/world/land.ts`: the ground within 2.4 m may not rise faster than 31 degrees; the Sands' shrubs on faces over 45 degrees
  17 -> 0); the War's scenes past the edge seated on their hills as one piece (`seat` in `src/tower/world/scenes/war.ts`, at most 8
  degrees and 0.4 m; floating pieces 2-8 a floor -> none; tall walls lean a little with the hill, e.g. the burned mill on floor 42).
  Pictures and numbers `docs/tower/props/cliffs/index.html`. **The perf print is now the same every run** (the tool's clock starts at
  the same moment, late arrivals use their own dice): raid-party 9c4a9c48 every run; duel-harbour moved to d8b98583 (a measurement
  change). **The new baseline is `docs/perf/data/prints.json`** (menu, duels, raids, tower-horde, Climb floors 1, 11, 12, 21, 31, 41).
  Not yet run under the new clock: `arena-*`, `gen-2-*` and most phone profiles.
- **Decided (2026-11-15; the user: "you decide" on the open list):** textures: the painted underwear covered on every hero that
  shows it, no contact shadow, no gold edges (done with TextureCraft in the touches round, after the revamps: one Blender agent at a
  time); icons: VectorCraft for all 40, version B, Mum's "dusk / chalk" row into the art bible (agent running); the rulers' and
  enemies' line-ups accepted as built; the twenty unreleased heroes stay out of the game's Codex (story book included) until each
  ships; open world stage 2 accepted, **stage 3 next** when a slot frees; push and deploy once the revamps and the story land (ask
  the user then: a deploy drops live connections).
- **Stopped, saved on its branch (see the top) (2026-11-15): spell icons for all 40 heroes with VectorCraft**, in batches of 8 with a page each (`docs/icons/batch-<n>/`),
  built on the sample branch; the temporary `?icons=vc` hook becomes real lazy loading, the canvas icons stay as the fallback.
- **Next, the user said yes (2026-11-16): the hero framework.** One folder per hero (kit, spells, passive, weapon, look, icons, lore
  entry; found by the game on its own), spell building blocks (bolt, dash, ground zone, shield, summon, status) so a spell is mostly a
  description, a "new hero" command that makes the folder, lore entry, kit outline, model build file and checklist, a hero workbench
  page (change numbers live, fight the CPU, see the balance), and automatic checks on a hero change (simulator, online sync, icon at
  small size, model size, lore). Anka converted first as the sample, then the other 39 in batches, each checked in the simulator so
  none plays differently; the twenty new heroes built the new way. Steps 1 and 2 running (the icons are merged). Brief: `docs/pipeline/hero-framework-brief.md`.
- **Done and merged, not live (2026-11-16): the Climb's open world stage 3, doors together** (branch
  `t3/climb-stage3-doors-together` 6226e5b3, PROTOCOL 19; `pipeline/designs/climb-open-world.md`, multiplayer.md "stage 3", pictures and numbers
  `docs/tower/openworld/stage3/`). **Only a ruler's lair** (and a crown floor's Raid boss) is fought together; gates, trials and rivals
  stay alone (the gate and rival are CPU duels, not on the boss path). Walking into a lair with another player of the shard within 30 m
  holds the door 6 s (a line with "Go in now" for the first; the others near are invited to walk in); whoever walks in fights the ruler
  on the Raid's machinery (one brain, `NetLink`, revives, hand-over), set for the party (health and gauge x(1+0.75 per extra), blows
  x(1+0.15)); seats stay in the shard; all come out side by side in front of the door; the clear counts for whoever hit, nothing for one
  who never did, all down is a life each. Nothing on the accounts. Checked: server tests 364 (35 new), type check, build, a two-tab run
  (A Kaia, B Lyra, floor 1 then 2): both see the same ruler (its place within 0.05 m p95 after the 100 ms play-back delay, health within
  0.1 % p95), B struck down and got up by A's autopilot in 4.3 s, A's tab frozen 5.5 s: B took the brain in 4.7 s; A's tab closed: B took
  it in 0.37 s and won alone; the clear counted on both (lair won, 40 shards), both back side by side in shard 1.1; both connections
  dropped mid-fight: both out with nothing counted, lives kept, back in the same shard. Route bot (not signed in) clears 1, 11, 21, 31,
  41; perf prints the same (duel-temple 90b1abaa, raid-party 9c4a9c48). A crown floor's lair stays alone (not played on two screens). Known: the ruler's sentries,
  guard and called keepers are each screen's own (each hero clears its own; only the brain's felled sentries earn stagger or a kneel);
  the duel's boss health bar stays hidden in Climb ruler fights, alone or together, as before (the party list shows the heroes); a lost
  party fight wakes everyone at the door (alone: at the last waystone); nobody joins a fight once it began; a guarded or still ruler
  (floors 11, 41) and a party of three were not played in two tabs. After any change to a floor's doors or ruler: `node pipeline/tools/climb-packs.mjs`. Next (stage 4): invite a friend into
  your shard, friends shown on the Climb screen, CPU heroes that fight more than one player (to share gates and rivals).
- **Done and merged, not live (2026-11-16): the whole story, The Long Noon** (`docs/lore/codex/story/`, 14 chapters, about 34,800
  words; codex 114,105 -> 157,491 words; its own Codex book, 64 KB gzipped). Canon: the Tower (the Aumbry), built on another world,
  Senmere, by the vault-keeper Iselm (now the Sun Warden) to keep his dying daughter at her hour, collects worlds; it took the sun's
  noon at the Fall. Chapters 1-6 are history up to year 100; the rest (the climb, the last verse, a new sun, the epilogue with
  Frostfall, Aubade and the Gloaming still inside the Tower) is still to come. Six heroes are not simply Dial-born: Zambini and
  Kohaku (Returned), Tempo (Half-kept), Anka and Nyx (Spilled), Oblivion (Followed). The game's Codex names none of the twenty
  unreleased heroes (titles instead; a check enforces it). Ready texts to tell it in the Climb and the Raid: `story/in-game.md`
  (not wired in). Its new names were confirmed by the user (2026-11-16).
- **Done and merged, not live (2026-11-16): six heroes reworked to show their peoples** (page `docs/heroes/revamp/index.html`, one
  commit each): Opaline (Gloaming folk: amethyst crystal in her skin, violet-black hair, amethyst gown; the dark sister beside
  Silvane), Mr. Ledger (the Long Dead: vellum skin on bone, ember eyes), Kaia (Coast folk: sea-tanned, oilskin storm coat, tide lines,
  silver knot with a sea-green lock), Brannoc (Kilnborn: ash skin, glowing seams, ash beard), Hank (Wood folk: antlers sawn flat),
  Grandma Ironknit (Briarkin: pointed ears, silver eyes, long fingers). Sizes 449-584 KB. Kits unchanged. Hank's hit size kept (antlers
  aren't body). Known: faces too small to read from the duel camera (Ledger reads by robes and quill there); four are over the
  gate's ~25,000 triangles; the 2D portraits still show the old looks (remade in the next round). Pictures again:
  `python pipeline/tools/revamp-shots.py after --port 5263`.
- **Stopped, saved on its branch (see the top) (2026-11-16): the sixteen touches, the underwear cover and the portraits** (one Blender agent; page
  `docs/heroes/touch/index.html`).
- **Done, NOT merged (samples on their branches), waiting on the user (2026-11-15): the ArtCraft apps** (the user: "use the art
  craft tools"; `docs/ART_BIBLE.md`, "Outside tools the user allows"). VectorCraft 0.24.1 and TextureCraft 0.6.1 portable, checksums
  checked, in `C:/Users/erich/AppData/Local/Programs/ArtCraft/VectorCraft/` and `.../TextureCraft/` (delete the folder to remove).
  - **Spell icons (VectorCraft)**, branch `t3/vectorcraft-spell-icon-sample` (e49f19c): Anka and Mum, four spells each, versions A
    (inside the frame) and B (118%, over its edge; the agent's pick); page `docs/icons/sample/index.html` on that branch, 32 px sheet
    `zoom32.png`, bar pictures `bar/`. All 8 about 18 KB gzipped. Remake: `python pipeline/icons/vectorcraft/make.py`. About 10-15 min a
    hero, 7-10 h for the other 38, in batches of 8 with a page each. **Its `?icons=vc` hook (`src/heroes.ts`, `src/icons/vc.ts`) is
    for the sample only and comes out before any merge.** Questions: this style for all 40? A or B? Mum's proposed "dusk / chalk"
    palette row into the art bible? Keep every icon's lower-left corner clear (the key letter sits there).
  - **Hero textures (TextureCraft)**, branch `t3/texturecraft-hero-sample` (abc2797), on Big Yoko (`docs/heroes/texturecraft-sample/`
    on that branch): the pack's painted underwear covered by a skin layer (its mask works for every male-body hero), a light contact
    shadow on the rope and crimson cloth (reads close up, hardly from the game camera); gold on edges tried and turned off (thin pieces
    went all gold). 507 -> 554 KB, skeleton, clips and colours unchanged. Redo: `python pipeline/textures/texturecraft/sumo/run.py`.
    Questions: yes to the look? Underwear cover only for every hero that shows it (under an hour, no size cost), or the shadow too
    (heroes near 600 KB have no room)?
- **Phone speed after the rulers' models (2026-11-15), the machine busy (Radeon Software high), so noisy:** floor 41 the same (105
  vs 108 ms median, phone-4x); floor 21 slower, two runs each: with models 71 and 96 ms, before 50 and 67 ms (data
  `docs/perf/data/phone-models-*.json`, `phone-f21-*.json`). Likely the Sands' figures cost on a phone; measure on a quiet machine
  or a real phone before fixing.
- **Done and merged, not live (2026-11-15): the Climb's own rulers (15) and enemies (15) as models** (page
  `docs/tower/models/index.html`, 100 pictures; `public/models/tower/`, 11.5 MB for all 30, a floor loads about 1.5 MB). Three rulers a
  chapter, each on three floors under its own name and tint; three enemies a chapter (melee, ranged or casting, the big one); beasts,
  wraiths, escorts and guards stay drawn in code. Route bot clears floors 1, 11, 21, 31, 41, every ruler on the first try. Phone-4x
  within noise on floors 1, 11, 31; **floors 21 and 41 on phone not settled** (machine too loaded; one pair on 21 read 49.9 vs 24.3 ms):
  `python pipeline/tools/perf.py scenes --profiles phone-4x --scenes world-3,world-5` on a quiet machine. Climb prints moved (floor 1
  d862aa08, 31 19e8c310, 12 72213473), partly from three.js's random ids when a model file is parsed. **Waiting on the user:** a look at
  the line-ups; the names and which floors share a ruler, the Wood's and the Deep's enemy picks are the agent's calls. Left as is: the
  bowman's crossbow and the lurker's claws are small at rest, the slinger's and net caster's hoods read as caps, a ruler's basic
  attack is still its stand-in hero's.
- **Done and merged, not live (2026-11-15): the deep lore.** Twelve peoples of the Dial (Aubade folk, Dune folk, Gloaming folk,
  Northerners, Coast folk, Kilnborn, Wood folk, mole-folk, the Ninefold, Briarkin, the Long Dead, the Fallborn); the codex
  `docs/lore/codex/` (106 files, LORE.md + codex about 129,500 words from 13,790: history, realms, the Climb's chapters, bestiary and
  rulers, factions, all 60 heroes with biographies and voice lines); the in-game **Codex** screen (menu, and "More about ..." on a
  hero's Lore panel; own chunks, the page's start +1.7 kB) and each hero's people on the Lore panel and Play card. Checks:
  `python pipeline/tools/lore-page.py`, `python pipeline/tools/lore-codex.py`. Pictures `docs/lore/pictures/`.
  **The revamp plan** (`docs/lore/codex/revamp.md`, table on `docs/lore/index.html`): 6 revamps (Opaline, Mr. Ledger, Kaia, Brannoc,
  Hank, Grandma Ironknit), 16 touches, 18 unchanged; the twenty new heroes each have a people and a look brief.
  **Waiting on the user:** a yes on the plan (then the Opaline sample in Blender, one at a time); why the sun fell (the Hymn broke /
  the Tower took it / something came through the Tear); what the Tower is (a clock / a collector of worlds / the sun's own stalk);
  the new names (`docs/lore/codex/names.md`); whether the twenty unreleased heroes' names may show in the game's Codex.
- **Done and merged, not live (2026-11-15): the phone top bar and tabs.** At 600 px and less: four tabs (signed in Play, Raid, Tower,
  Clan; a guest Play, Raid, Tower, Shop) and More (the other tabs, Graphics and Log out in a panel); labels 11 px (were 7.5); the
  name ends in "..." and opens the Profile; coins open the Shop; every control at least 36 px; `--tabbar` 56 -> 60 px. Desktop the
  same, but a 16-letter name no longer pushes Log out off the bar. Pictures `docs/game/topbar/` (README there).
- **Built, merged into `feat/particle-editor`, not pushed, not live:** the Climb's minimap (top-left, follows the hero) and the whole
  floor on M or a tap (`src/tower/world/map.ts`); Online match says how many wait in the duel queue (`queue_size`, no PROTOCOL change);
  the tactics' second pass (above). News: the release "A map of the floor, and who waits to duel" (`live: false`).
- **Merged, not live:** the Climb's own people: 25 figures, five a chapter, no hero reused (`src/tower/world/folk.ts`,
  `public/models/tower/`, page `docs/tower/models/index.html`). The perf tool's Climb prints were retaken (2026-11-15, `docs/perf/data/prints.json`). Rulers and enemies are next for models (`docs/tower/models/README.md`), on the user's word.
- **Twenty new heroes designed:** cards `docs/heroes/next10/`, `docs/heroes/next20/`, full kits on paper `docs/heroes/kits20/` and `pipeline/designs/kit-<theme>.md`; lore `docs/lore/` (rebuild: `python pipeline/tools/lore-page.py`, `python pipeline/tools/kits20.py`). Waiting on the user's pick and the lore's open calls.
- **Merged, not live:** the Sea and the Wood's props set right: 37 faults fixed at their cause on floors 1-20 (`docs/tower/props/sea/`,
  `docs/tower/props/wood/`); taste calls left for the user there (white catch baskets, block benches, the root mound).
- **Merged, not live:** the Sands, the Deep and the War's props set right: 41 faults on floors 21-50 (`docs/tower/props/sands`, `deep`, `war`).
  Left: grass tufts on cliff slopes (shared land code), War scenes past the edge sit off the hills on their downhill side.
- **Merged, not live:** online leaderboards (duel rating, weekly duel wins, Raid, Tower, Climb, clans) and clans with a clan chat
  (create, join by code or by asking, 30 members, word filter, personal mute, leader's 24 h mute, Report to the log, online dots,
  unread count). **PROTOCOL 17:** open tabs reload at the next deploy. Docs: `docs/architecture/multiplayer.md`, *Leaderboards and
  clans*; pictures `docs/game/social/`; checks `node server/smoke-test.mjs --social`.
- **Running (worktree agents):** (1) the Climb's open world stage 2: shared packs, scaling with players, respawn (PROTOCOL 18);
  (2) the Climb's rulers and enemies get their own models (15 + 15; Blender); (3) the engine mechanics the twenty new heroes need
  (`pipeline/designs/heroes20-engine.md`), no hero yet.
- **Built, not live: the lore in the game** (2026-11-14, the user: "put the lore into game, small hero lore, from where, how old"):
  each hero's open row on the Heroes screen shows faction, home, age, line, legend and ties; the Play card shows faction and home;
  the loading screen names the tie when two linked heroes meet. Source `docs/lore/LORE.md` (every roster hero now has `- home:` and
  `- age:`), game data by `python pipeline/tools/lore-game.py` -> `src/game/lore.ts` (loaded on first need).
- **Next agent when a place frees: the deep lore** (the user, 2026-11-14: "revamps of some heroes, they seem all the same, like human;
  make the lore 10x deeper; match heroes to lore; from now on match all heroes to our lore"). The peoples of the Dial (not only
  humans), about ten times the lore in a codex (`docs/lore/codex/`), a Codex screen in the game, each hero's people, and a revamp
  plan (no / touch / revamp for all 40, the twenty new heroes' looks from their people) for the user's yes. The rule is in CLAUDE.md
  and `docs/pipeline/new-hero.md` (rule 0). The twenty new heroes' looks wait for the peoples.
- **Queued for the next Blender turn (after the rulers and enemies): the faction look check.** The user: "if we need to remake some
  heroes to match their region, do it". First line-ups of each faction's members side by side, and a proposal of what to change
  (a faction colour or sigil on a hero, or a remake) for the user's yes; then the changes.
- **The twenty new heroes: the user said "all of them, matched to the lore" (2026-11-14).** Plan: the engine mechanics now (3 above);
  the looks (gate 2) in batches of five in Blender once the rulers' and enemies' Blender work ends, each faction's colours and its legend in
  the figure, line-ups for the user's yes; then spells, CPU and balance per hero in the build order of `docs/heroes/kits20/`.
- **Merged (words only):** the heroes' lore: the world (the Dial), eight factions, a legend
  and ties for all forty, ten more new heroes, full kit sheets for all twenty new ones (`docs/lore/`, `docs/heroes/next20/`,
  `docs/heroes/kits20/`).
- **New project:** ArenaWorld, an original open-world RPG in Rust (`C:\Users\erich\ArenaWorld`, its own repo and session): stage 1, the
  world generator, in progress there.

## The Climb to 50 floors, the new scope (2026-11-14): all fifty floors done at five times the ground; scenes on every floor; **pushed and live 2026-11-14** (version e47791ff)

- Branch `tower-50`. All fifty floors (the sea, the Wood, the Sands, the Deep, the War) are made at the new size and checked; every
  chapter has its depth pass and its scenes (little stories in props, about 20 a floor, on all fifty floors: `src/tower/world/scenes/`,
  pictures in `docs/tower/climb50/<chapter>/scenes/`, `?scenes=off` leaves them out); the packs fight together with a pattern per kind, every special telegraphed (`src/tower/world/tactics.ts`, pictures `docs/tower/tactics/`); the scenes' refining pass is merged for all five chapters (bigger main pieces, painted ground, many more along the roads: `docs/tower/climb50/<chapter>/scenes/refine/`); every floor builds 1.5 to 3 times faster (the ground's noise); the first enemy's freeze is mostly gone (`prewarm.ts`); **the open world, stage 1** (signed-in players on a floor see each other, shards of 8, PROTOCOL 16: `pipeline/designs/climb-open-world.md`) is merged, waiting on the user's look before stage 2; the navigator is fast on large floors (same routes, tested), so the 2 s freeze is gone; the new models wait on the user's yes. Everything, with numbers:
  [pipeline/designs/tower-50.md](../pipeline/designs/tower-50.md), *Progress on the new scope*.
- **Waiting on the user:** yes or changes to the sea's new models (docs/tower/models/sea-lineup-front.jpg on the branch
  `t3/tower-sea-npc-models`).

## The Climb to 50 floors (2026-11-14): chapter 1 (floors 1 to 10) made and checked, and the renumbering done; on branches, NOT merged, NOT live

- The user: "we want to make 100 floors", then "okay lets make it up to 50 floors": five chapters of ten (Sea, Wood, Sands, Deep,
  War); today's five floors are the chapters' handmade floors; eight floors a chapter made by a generator; every tenth a crown (a
  Raid boss, alone). The plan and where it stands: [pipeline/designs/tower-50.md](../pipeline/designs/tower-50.md).
- **Done:** the sea's generator and floors 2 to 10 baked and checked (route bot 24 of 24 on floors 2 to 9, floor 10's Sun Warden
  beaten twice). Work is on the local branch `tower-50` (from `feat/particle-editor` at the floor 1 look); the renumbering (below,
  on `t3/climb-50-renumbering`, from `tower-50`) puts them in the game's list of floors.
- **The renumbering (stage 3), done 2026-11-14 on the branch `t3/climb-50-renumbering` (from `tower-50`); NOT merged, NOT live:**
  the sea's floors 2 to 10 are in the Climb's list; the Wood, Canyon, Deep and Banners are floors 11, 21, 31 and 41 and play the same
  fights (they keep their old number as `tunedAs` for their seeds and roaming enemies; the perf tool's `world-1` to `world-5` print
  the same before and after); "next floor" is the next one that exists (after 11 comes 21 until 12 is made); the Climb screen shows 50
  floors in five chapters (built, locked, "soon", a crown on every tenth); a browser's saves move once (version key
  `tower.world.version`: old 2 to 5 -> 11, 21, 31, 41 for stars, times, a run in progress and the floor reached; old 6 -> 42); a News
  item (`live: false`). Checked: type check, build, `npm run test:server`, the save test in a real browser
  (`pipeline/tools/climb-saves/`, four runs, all ok), floors begun and continued from the menu, the route bot cleared floor 11.
  Pictures: `docs/tower/climb50/`. Details: [tower-50.md](../pipeline/designs/tower-50.md), *The renumbering*.
- **Not done:** chapters 2 to 5; the story, secrets and the Stewards (the user has not chosen yet). Known: floor 10's roaming packs are
  about 1.95 times floor 1's health, the Wood's (11) 1.08 (the sea's made floors get the engine's growth by number on top of their own);
  left as it was.
- **New scope (2026-11-14):** all 50 floors, five times the ground in any shape (not a circle), the five handmade floors grown too,
  new models for people, enemies and rulers (a sheet for the user's yes first), agents working together. The plan:
  [pipeline/designs/tower-50.md](../pipeline/designs/tower-50.md), *The new scope*.

## Floor 1 as a real place (2026-11-13, night): first look built and committed; NOT pushed, NOT live; waiting on the user's look

- The user, of the Climb's floors: "make it more like real maps, not just like something inside somewhere; make those floors be
  like real world". Every floor was a round paved disc (floor 1 a stone platform in a dark sea, its quay wall all round). Done for
  **floor 1 only**, to be judged before floors 2 to 5 (the house rule: show one look first).
- **What changed (look only):** `src/tower/world/land.ts` (new) and a few lines of `zone.ts` (`STAGE` is daylight; the land
  replaces the paving, the quay wall, the brass ring and the rim's lantern posts; `TIDE_LOW` moved there from `floors/harbour.ts`,
  the same seven). A coast: grass, dirt roads on the old paths, cobbles in the market, flagstones at the lighthouse, the tide's low
  ground as tidal flats; past the rim a cliff along the north (grass on top, rock on its face), the town's houses and a dry-stone
  wall west, woods north and south, a beach into the sea east with two jetties and four boats. Cover, places, paths, packs, the
  door and the law are untouched. How it works: [architecture/tower-worlds.md](architecture/tower-worlds.md), *Limits*.
- **Checked:** type check; `_worldCheck` floor 1 the same (6349 m2 reachable, 38 spots, none unreachable); the perf tool's
  `world-1` plays the same fight (print `de2e692e`): desktop 8.2 -> 8.4 ms a frame, the phone profile 20.5 and 21.4 -> 22.5 and
  22.1 ms (about +1.3 ms; draw calls 268 -> 280; triangles 236k -> 413k); Low, Medium, Auto and two phone sizes draw it, no errors.
  Pictures: `docs/tower/worlds/land-before-*.jpg` and `land-after-*.jpg` (overview, a low view north, the camp, the east, the shore,
  the tide in). Started from the real menus (Tower, Climb, Start floor 1) with no error; the tide in daylight reads (the flat floods
  blue). The east shore runs 0 to 3 m past the rim, so a walk ends at the water, not on open sand; sand at the rim has dune bushes.
  The floor's words no longer say quay (its blurb, the law's, Old Barnacle's, the tide's banner).
- **Not done:** floors 2 to 5 (the Walking Wood, the Storm Canyon, the Lightless Deep, the Field of Banners); the zone is still
  round and the same size (a different shape needs the engine's walk limit to change); the route bot not run again on floor 1 (the
  ground it walks is the same).
- **Waiting on the user:** yes or changes to floor 1's look; then floors 2 to 5 the same way (the Lightless Deep is underground by
  design: what "real world" means there is the user's call).

## Stable versions (2026-11-13)

The user: "pull from github and push and lets make stable version", then chose "both": mark the version that was live as
stable, then check the new work, release it and mark that too. A stable version is a git tag `stable-<date>` and the branch
`stable` on GitHub, which always points at the last one. To go back to one: `git checkout stable-<date>`, then
`npm run cf:deploy` (its own request; it drops every live connection).

- `stable-2026-11-12` (commit c58a7fb, Cloudflare 98909059): quick cast, watching duels, the Reload bar, `PROTOCOL` 15, shop off.
- `stable-2026-11-13`: that, plus the smoother game (the Graphics setting) and the Tower's five floors as worlds. Checked on
  the second computer before the release: type check, build, `npm run test:server`; `_raidCheck` 234, `_raidAsh` 77,
  `_raidHeart` 246, `_raidUpgrades` 40, `_raidTwin` 143, all ok; `_worldVerbs` all done and every law; `_worldCheck` floors 1
  to 5 with nothing unreachable; quick cast and the controls 18 of 18; the four Graphics levels each running a CPU duel; Tower >
  Climb > Start floor 1 through the menus (camp, walking, a quest giver); an online duel through the hub with a watcher (all
  three screens the same HP, clock and spots for the whole fight); no page errors anywhere.
  Deployed from commit fbbe5de (the tag points there). The phone recorder (`2a80629`) reached GitHub while it deployed: merged
  after, pushed, NOT in this stable version and not live.
## The game runs smoother (2026-11-13): done, pushed and LIVE (2026-11-13, marked stable: tag stable-2026-11-13)

The user: "lets make new seison where we will optimalize this game so taht it can run smoothly", then "i just want you to make
the tolls to cathc ever bottleneck or everything taht could make lag log it all and lets fix all". The page with every number and
picture: [perf/performance.html](perf/performance.html). The tool and what was found: [pipeline/performance.md](pipeline/performance.md).

- **The tool:** `python pipeline/tools/perf.py` plays six fixed scenes of the real game in a browser with the real graphics card
  (an Intel UHD 630 here) and times every frame; `load` measures loading; `parts`, `passes`, `profile`, `census` and `flips` say
  where a scene's time goes. Each scene is the same fight every run, so a change that must not touch the rules is checked by
  its fights being the same ones.
- **What it found:** drawing held the game back, not its rules. Floors were shaded two or three times each pixel (the engine drew
  solid things by the age of their materials); the menu drew the 3D scene behind itself; every shader was compiled twice, the
  second time with the game frozen (the warm-up compiled for the canvas, the game draws into the post chain's target, and the
  engine swapped its shadow type at the first shadow); the cover and path checks made 50 MB of garbage a second in a raid.
- **Before -> now, a frame in ms (same picture, High):** desktop, full HD: Night Temple duel 38 -> 24.5, Sun Warden 38 -> 24,
  raid of ten 39 -> 29, Tower horde floor 33 -> 18, Play screen 17 -> 7. Mid-range phone (the phone screen, processor slowed
  4 times): duels 36 to 40 -> 21 to 22, raid of ten 106 -> 53, Tower 34 -> 22. In a visible browser: menu up after 2.4 -> 1.2 s;
  a fight's first 20 s: 20 -> 30 frames a second, frames over 50 ms 154 -> 47, the longest 884 -> 100 ms.
- **New: a Graphics setting** (a button at the top of the menu, on a phone with an account on the Profile screen; kept in the browser): High (the look as it was, **the default**),
  Medium, Low, Auto. Auto times the real scene behind each loading page and draws as many pixels as fit in a 60th of a second;
  where the processor is the limit it leaves out the shadows. With Auto the desktop duel is 14.7 ms (60 a second, drawn at
  1275 x 717), the mid-range phone's 17.5; a fight's first 20 s have 3 frames over 50 ms.
- **The rules are untouched.** With the spells built at the first cast as before, the changed game plays the live game's very
  fights (the scenes' prints match), in the six scenes, a duel in each of the nine arenas, Ash and Ember and the Heart of Noon; the
  same frames are the same pictures (apart by the film grain). `npx tsc --noEmit -p .`, `npm run build`, `npm run test:server`
  pass; `_raidCheck()` 234, `_raidAsh()` 77, `_raidHeart()` 246, `_raidUpgrades()` 40, `_raidTwin()` 143 pass;
  `python pipeline/sim/sim.py hero Lyra` ran 96 fights with no error. `PROTOCOL` is unchanged (15): nothing two screens or the
  hub must agree on changed.
- **The Rust port's guard** (`python pipeline/rustfull/guard.py`) lists `src/duel.ts`, `heroMode.ts`, `runtime.ts`,
  `obstacles.ts` and `nav.ts` as changed (beside the kit files it listed before). No rule in them changed (`hyp` in
  `src/obstacles.ts` gives `Math.hypot`'s number to the last bit); the port is paused and was not stamped.
- **Still slow, and why** (the page has the numbers): a raid of ten on a phone (760 draw calls a frame; 23 frames a second even
  with Auto: the Hall of Noon is some 120 small pieces, each drawn again for its shadow, and a hero is about ten pieces); High on
  integrated graphics is 34 to 54 frames a second at full HD, not 60; downloads were not made smaller (the 5 MB script, models
  sent uncompressed, every file asked for again on each visit).
- **Not measured:** a real phone (the phone rows are this computer with a phone's screen and a slowed processor), Safari, online
  play, a session longer than 25 s, how it feels.
- **A frozen copy of the code before the work** is at `C:\VFXTool-perf-base` (a git worktree at `ce334c4`; its `node_modules` is a
  junction to this checkout's): for measuring "before" again. To remove it: `cmd /c rmdir C:\VFXTool-perf-base\node_modules`
  (the junction first, or git empties the real folder), then `git worktree remove C:/VFXTool-perf-base`.
- **Waiting on the user:**
  1. Look at the Graphics levels on the page and say whether **Auto** should be the default (one word in `src/quality.ts`,
     `QUALITY_DEFAULT`, and the News item's text).
  2. Done for the work up to `48f7f60`: deployed on 2026-11-13 as `stable-2026-11-13` (News "A smoother game" live). The phone
     recorder (`2a80629`) came after that deploy: it goes live with the next one, on its own request (`npm run cf:deploy`).
  3. After a deploy, on the phone: open `https://arena-of-kits.arenachamp.workers.dev/game?perf=1`, play a fight, and on the
     card that comes up in the menu press Copy and paste it into the chat.
- **A follow-up after the push (2026-11-13, evening): pushed and LIVE (in `stable-2026-11-13`).** A second look found four things, now done:
  the one-go drawing of see-through glows judges a material by every shape it is used on, not the first (and never an
  instanced one that does not just add light); Auto takes a cut in pixels back when it bought nothing (a raid on a phone, a
  phone held to 30 a second) and aims at 60, not 52; on a phone with an account the Graphics button pushed the bar past the
  screen's edge, so it is on the Profile screen there; the page said shaders froze the first loading page for 2.5 s, which was
  a build of mine: the live game's is 1.3 s before the menu and 1.6 s behind the loading page (now 0 and 0.35 s). Checked on
  the merged code (the Tower's worlds in): type check, build, `npm run test:server`; the three scenes' fights are still the
  live game's; all 40 heroes played once as the player and once as the opponent, 20 s each, drawn, no error; a CPU duel, the
  Raid's hall, a Tower climb as a player and three bots through the real hub (`party-raid.py --players 3 --browser msedge`):
  the scene on screen, the flags right, no error. `party-raid.py` takes `--browser` (this computer has Edge, not Chrome).
- **A recorder for a real phone (2026-11-13, evening; the user: "do this task here", then "push it"): pushed (`2a80629`), NOT live.**
  The game opened with `?perf=1` at the end of its address records every fight on the device itself
  (`src/game/perfRecorder.ts`, its own 8 KB file, fetched only then): a small line during the fight (frames a second, the
  pixels drawn, the Graphics level), a card back in the menu with the numbers in plain words and Copy / Save for the whole
  record, the last six kept in the browser; nothing is sent anywhere. `python pipeline/tools/perf-phone.py record.json`
  prints a record as a table. How to use it: [pipeline/performance.md](pipeline/performance.md), "Measuring a real phone".
  Checked at a phone's size upright and sideways (pictures there): the line is clear of the bars and the stick and lets
  touches through, the card shows, Copy and the kept record work; without `?perf=1` no line, no card, nothing kept; the test
  fight is still the live game's; type check and build pass. Not tried: a real phone (it needs a deploy to reach one), the
  Raid's and the Tower's own bars beside the line.
- **The world floors are scenes of the tool** (`world-1` to `world-5`, commit `48f7f60`): desktop 22 to 25 ms a frame at High
  on all five (a Night Temple duel 24.5), mid-range phone profile 36 to 38 ms (a duel 22): a zone's step is about twice a
  duel's (routes and cover checks) and it makes 20 to 37 MB of garbage a second (a duel 10). Sent to the Tower's session.
- **Seen on the way, not changed:** on a phone the logged-in bar's "Log out" is cut by the screen's edge with a name of
  eight letters (it was so before this work).
- **Next, if wanted:** the Hall of Noon's blocks drawn as batches and a hero's pieces joined (the raid on a phone); models
  compressed and the built files kept by the browser (loading on a slow line); a real phone under the tool.

## The Tower's floors as worlds: five floors built (2026-11-13): pushed and LIVE (2026-11-13, marked stable: tag stable-2026-11-13)

- **The direction, decided by the user.** Asked what the game should be (four ways were put: boss fights first, competitive
  duels, a solo run game, a showcase), the user: "players and fun, lets go with boss fights first". Duels stay as a side
  mode; breadth (more heroes, more modes) is not the next work.
- **The idea, the user's:** "like those tower manhwas where on each floor there is like whole world and there is some quest
  npc, open world mobs and boss, and then the gates to upper floor that is guarded by gatekeeper". Shown the design page:
  "add there more content and yes after that lets build it and lets build at least 5 floors". The design:
  [tower-worlds.md](../pipeline/designs/tower-worlds.md), its page [tower-worlds.html](../pipeline/designs/tower-worlds.html).
- **Built:** the Tower screen has two tabs, **Climb** (new) and **Trials** (the weekly Tower, unchanged). Five floors, each one
  48 m zone with a camp (keeper, quest giver, trader), three enemy kinds in packs, an elite, a named enemy with a bounty, a
  main quest and two side quests, three caches, a lore stone, waystones, a rival (a race or a duel), a trial door, the ruler
  behind a door and the gatekeeper's duel: 1 the Drowned Harbour (the tide), 2 the Walking Wood (paths that change), 3 the
  Storm Canyon (a wall of sand, shelter in a lee), 4 the Lightless Deep (the dark), 5 the Field of Banners (take a side, four
  soldiers beside you). Three lives a floor, four stars, one boon kept as a sigil, the floor saved in the browser
  (`tower.world.*`), floor N+1 opens when floor N's gate is won. How it works:
  [docs/architecture/tower-worlds.md](architecture/tower-worlds.md). Code: `src/tower/world/` and one small edit in
  `src/game/main.ts`. News: the release "The Tower: five floors that are worlds" (`live: false`).
- **Checked, by the computer only:** the route bot (the autopilot with a route) clears every floor from camp to result card
  through the real ruler, trial, rival and gate: floor 1 in 9 to 16 min, 2 in 9 to 11, 3 in 16 to 18, 4 in 9 to 16, 5 in 9 to 13,
  with 0 to 2 falls, mostly at the gate. Every spot of every floor is reachable (`_worldCheck`); the chain "Climb to floor
  N+1" works from 1 to 5; a reload mid-floor continues; type check, build, `npm run test:server` and the weekly Tower pass.
  Numbers: `pipeline/designs/tower-worlds-build.md`, `-pieces.md`, `-floors23.md`, `-floors45.md`, `-join.md`. Pictures and a
  27 s clip of all five: `docs/tower/worlds/` (`five-floors.mp4`, `j-five-camps.jpg`).
- **Not done, honestly:** nobody has played any floor by hand; fairness is rough (floor 2's gate is 25 % for the autopilot at
  CPU level 4 and 100 % at level 3; Vesper does not clear floor 5 with the autopilot); looks are first pass (zones, props and
  enemies drawn in code, rulers are a hero's model drawn big); no friends on a floor; nothing on the account; never measured
  on a phone (10 to 14 ms a frame for a zone on the build machine, a duel 7.7 ms).
- **Waiting on the user:** play floor 1 (Tower, Climb, Start floor 1) and say what is wrong; then the looks with the artist.
  The deploy needs its own word (it drops every live connection).
- **Next (the design's step 3 to 5):** what playing shows; bodies of their own for the rulers and zones built in Blender;
  friends on a floor and the climb on the account; floors 6 to 10.
- **The performance session** (started the same day at the user's word, "lets make new seison where we will optimalize this
  game so taht it can run smoothly") works in the main checkout and reports on `docs/perf/performance.html`; it is the one
  writer on the engine files while it runs. A zone is started as a scene with `_world({ floor, hero })`
  (`pipeline/tools/world-tool.js`).

## Open tabs are told about every new build (2026-11-12, night): pushed and LIVE (version 98909059)

- After the A-key fix went live the user still had the instant A: the tab had reconnected on the old code, since nothing told a
  tab to reload unless `PROTOCOL` changed. Now each build has an id (`/build.json`); after a reconnect a page on another build
  shows "A new version of the game is out." with Reload ([architecture/multiplayer.md](architecture/multiplayer.md), *Rules
  version*). `PROTOCOL` 15, raised once with no rule change, so the tabs from before this check reload too. Checked on the built
  game under `vite preview`: no bar for the same build; the bar after `/build.json` changed and the socket came back.
- **Live, recorded 2026-11-13 from the first computer:** this section said nothing of a deploy, but one went out a minute
  after the commit (`5871833`): `npx wrangler deployments list` has version `98909059-ef48-4f8e-a479-2ccf10bf3230`,
  created 2026-11-12 22:21 UTC, as the newest. Checked on the live site, no account used: `/build.json` answers
  `20261112T222104` and the page's bundle holds the bar's text. GitHub `main` is at `5871833` too, so nothing waits
  to be pushed or deployed. Not checked: the bar itself appearing in a live tab across a deploy.
- **The first computer is level again (2026-11-13):** it pulled the 200 commits of 2026-11-10 to 12 (a fast-forward,
  nothing local was lost), then `npm ci`, type check, build and the server test passed there. It has the helper folder
  the hero builds need (`C:\projectG\xianxia\blender`) and the git name and e-mail set.

## Quick cast, as in League (2026-11-12, night): pushed and LIVE (version ca9551e2)

- The user, after a look at League's three cast modes: "yes build quickcast", with A attacking at the cursor at once in the
  quick modes, then push and deploy. Three modes, switched with "Casting" under the hero's name on the spell bar, kept in the
  browser: **Quick + indicator** (hold the key to aim, let go to cast; the start for everyone), **Quick** (casts on the press)
  and **Normal** (the old way). Only `src/heroMode.ts` (`CastMode`); no server change, same `PROTOCOL`. How it works:
  [architecture/hero-mode.md](architecture/hero-mode.md), *Cast modes*. Checked in Chrome by real key and mouse input: 17 of 17.
  A attacking at the cursor at once in the quick modes went live with it and was turned down ("that auto attack is not good, go back to A plus click"): A then a click in every mode again, pushed and live (version feaba8b2). The switch is on the spell bar's name plate, which a window under 860 px wide hides; phones are not affected.

## Watch a duel, and walking with a mouse side button held (2026-11-12, evening): pushed and LIVE (version 5cf1d450)

- **Watching duels** (the user: "make so that i can watch ongoing lobbys"; chose duels only for now, and the players see a count
  of watchers, no names). The Lobbies screen lists the duels being fought under **Live now**; Watch shows one from above until it
  ends. How it works and what was checked: [architecture/multiplayer.md](architecture/multiplayer.md), *Watching a duel*.
  `PROTOCOL` 14 (open tabs reload after the deploy). `npm run test:server` 249 passed. In Chrome, two bot pages fought and a
  third came in 4 s into a live round: for a minute all three showed the same HP, the arena's clock within 0.2 s, the same
  cover, both heroes within 0.3 m; no errors. Known: walls broken before a watcher came in stand on its screen until the next
  round (the hub does not know them). Not tried: a person watching, a phone, raids (not built).
- **Seen while testing, not looked into:** in all three bot duels Brannoc stood at 1 HP for a minute while Lyra fought on (all
  screens agreed, so it is the server's count). Worth a look: Brannoc's kit online, or the Lyra bot.
- **A mouse side button held** (Discord push-to-talk) stopped click-walking: a browser sends no `pointerdown` for a second button
  while one is held. The game now listens to `mousedown` / `mouseup` (`src/heroMode.ts`), and the back / forward side buttons
  no longer leave the page mid-fight. Checked in Chrome with a side button held: a right click walked 0 m with the old code and
  6.4 m with the new; the back button no longer leaves the page.

**Waiting on the user:** say "push and deploy" when wanted; both are in the News as one release, "Watch a duel".


The user: "can you like slowly push it and deploy it when finish", and chose: after the two half-done jobs (the Twin Forge, the
heroes' tuning), and **the shop off for now** (`wrangler.jsonc`: `"SHOP": "off"`; every hero free; obols earned and kept; the News
says the Shop is closed). `PROTOCOL` 13. Checked on the merged whole before the push: type check, build, `npm run test:server`
(235), `_raidCheck()` 234, `_raidAsh()` 77, `_raidHeart()` 246, `_raidUpgrades()` 40, `_raidTwin()` 143, six bots through the real
hub against the Sun Warden and the Heart of Noon. The night's queue and what came after: [QUEUE.md](QUEUE.md).

**Waiting on the user:**
1. Play Anka once (the last gate of the new-hero rules).
2. Look at the boss rooms (`docs/raid/hall-*.jpg`, `heart-*.jpg`, `twin-*.jpg`) and say if a look is wrong.
3. The Heart's paler face, and the hall's enrage at 3:15: both first values, to be judged by playing.
4. The shop: switch it on (`"SHOP": "on"` in `wrangler.jsonc`, then a deploy) when wanted; it was never tried with the live store's accounts.
5. A stash in git, "friend brackets: server half": half-built work, kept, not in this deploy.

**Not checked by anyone:** people playing any of the new raid fights; a real phone; Seal the Vents (20+) and The Changing of the
Flames (40) with that many players online; the shop on the live store.

**Next:** the Raid rework (`pipeline/designs/raid-rework.html`; the user chose: the one who slips pays, all three tiers, after this
deploy), then heroes reworked wave 1b (Zephyr, Sir Whiskers, Big Yoko) when the user says.

## Twin Flames in the Twin Forge (2026-11-12): finished, committed on `t3/twin-flames-party-raid-1`; NOT pushed, NOT live

A party (3+) fights Ash and Ember at once in their own room, built in Blender: two halls under one roofless forge, a wall of fire
between. Each twin's half cracks into islands joined by bridges that come and go at its 66 %; at the first one's 33 % the pit floods
to one last island for both teams. Lantern Chain from 10, Seal the Vents from 20, The Changing of the Flames at 40. How it works:
`docs/architecture/raid.md`, "The Twin Forge transforms"; decisions and numbers: `pipeline/designs/raid-party.md`, "The Twin Forge".
Pictures: `docs/raid/twin-*.jpg`. Five News items in the top release of `src/game/changelog.ts`.

- **Winnable:** each twin now has 0.485 of the band's HP (`RAID_TWIN.share`; half before). Six bots, unhelped, band 10, six tries
  each: half won 2 of 6, 0.44 won 3 of 3, 0.47 won 5 of 6, 0.485 won 4 of 6. A big party: twelve bots in one fight (band 15, so Lantern Chain comes; each bot helped by 12 HP a second so the fight ends in the time, `party-raid.py --players 12 --boss ash --boost 12`): won at 2:12, nobody down at the end; all twelve screens agreed on both bars within 1.3 % at every moment compared, on which halves had cracked, on every bridge (within 0.5 s) and on the flood's edge (within 0.1 m); nobody across the standing wall; no errors.
- **A duo is unchanged:** two bots through the hub played the tag team in the small pit (7,100 HP), screens agreed, won, no errors.
- **Checked:** type check, build, `npm run test:server` (235), `_raidTwin()` 143, `_raidAsh()` 77, `_raidCheck()` 234,
  `_raidHeart()` 246, `_raidUpgrades()` 40.
- **A glitch, cause not found:** in 6 of 21 tries some screens showed a bridge or two up for a second or two that screen 0 never
  showed (two cases looked at; none in the twelve-screen run). Each screen judges its own hero; no errors came of it.
- **The share applies to every party size:** a pair's `raid_stage.hp` and `raid_end.bossMax` are now 0.97 of the band's HP (the
  server test changed with it).
- **The helped runs:** the twelve-bot run had `--boost 12` (band 15); the duo run `--boost 25`, once.
- **Not checked:** people playing; Seal the Vents and The Changing of the Flames through the hub with 16 or 31+ bots (the server
  test and `_raidTwin()` cover them); a real phone; a higher tier.
- **`PROTOCOL` is 13.**
- **Not live.** For the user:
  1. Look at `docs/raid/twin-*.jpg` (start with `twin-room`, `twin-islands`, `twin-island-far`, `twin-chain-pair`, `twin-change`).
  2. Push: `git push origin feat/particle-editor:main` (once this branch is merged into `feat/particle-editor`).
  3. Deploy (`npm run cf:deploy`), on its own request: `PROTOCOL` 13 tells open tabs to reload.

## The hero shop, raid ranks and the week's boards (2026-11-12): built and committed; NOT pushed, NOT live

User: "i want you to think how could we implement herous some lock in shop behind like ingame currency que this idea also and make it
dont ask just do it". Design and every decision: `pipeline/designs/hero-shop.md`. Pictures: `docs/shop/shop.html`.

- **The shop is ON in the code.** With the next deploy, heroes are locked behind obols for new accounts: 12 starters are free, 6
  more each week, the other 28 are bought (600, 900 or 1,200; Anka 1,500 until 2026-12-10). Obols are only earned by playing
  online (a duel 40, a win 40 more, the first win of the day 120; a raid boss with others 60, a cleared tier 150). No real money.
- **Accounts that exist when it arrives keep every hero** (all 40), and get the 900 obols a new account starts with. The server
  writes down the moment the shop first starts; every account from before it is a founder.
- **Whether it goes live is the user's call at the deploy.** To deploy with it off: `"vars": { "SHOP": "off" }` in
  `wrangler.jsonc` (the hub's `shop` option; `SHOP=off` in the environment for the Node servers). Off, every hero is free as today,
  and obols are still earned. Switching it on later is safe: founders are counted from the first time it is on.
- **Also built:** raid ranks (Ember, Ash, Noon, Eclipse: the most bosses in one run with others) on the profile, in a raid room
  and on the Raid screen; the week's boards: the best raid runs with others on the Raid screen, the highest Tower floors on the
  Tower screen (floors are each page's own word: the Tower is offline, so that board is not verified and pays nothing).
- **Checked:** `npm run test:server` (the older checks unchanged, run with the shop off as they were written; 42 new ones with it
  on), `npx tsc --noEmit -p .`, `npm run build`; the page headless against the real hub with seven bots, no console errors
  (`python pipeline/tools/shop-shots.py`); the Cloudflare store on a local `wrangler dev`: a purchase, obols and a board row
  survive a restart, and an account made with the shop off is a founder once it is on.
- **Not checked:** the live worker and its real accounts; a person playing; a real phone. The prices and the pace of earning are a
  first guess. Against a local worker the old smoke test stops at Twin Flames' revive: it seats six bots at once and expects
  them in order, which a worker does not always do (2 rooms of 10); the revive code is not part of this change.
- **Tools that make new accounts** (`party-raid.py`, `hero-gate5/`) now start their own dev server with the shop off, since a new
  account may only take the starters and the week's six online. `online-bot.js` in tabs of a running dev server: start that
  server with `$env:SHOP = 'off'; npm run dev` to queue any hero. The fight simulator and the raid and Tower tools are not affected.
- **`PROTOCOL` is 13** (11 for the shop; 13 with the Twin Forge, below): open tabs are told to reload at the deploy.
- **Waiting on the user:** look at `docs/shop/shop.html`; say whether the shop goes live with the next deploy or stays off; the
  starters, the prices and what things pay are one table (`HERO_SHOP` and `SHOP` in `server/protocol.mjs`).
- **Next:** obols for the Tower once the server can see a climb; friends.

## The Tower, a new game mode (2026-11-12): first version built and committed in its own worktree; not merged, not pushed, NOT live

User: "i want to make like tower idea", "new gamemode tower, left raid untouched"; agreed the design (`pipeline/designs/tower.html`):
alone first, the same Tower each week. Built by a helper in its own worktree (branch `t3/7223ef81`).
- **Done:** the mode (menu entry and screen, a climb, six kinds of floor, 17 boons, the week's seed, the best floor per week, a
  saved climb past each guardian), the stair-well room, the tool and the pictures. How it works: `docs/architecture/tower.md`;
  what was built, measured and what differs from the design: `pipeline/designs/tower.md`; pictures: `docs/tower/tower.html`.
- **Checked:** type check, build, `npm run test:server`; the Raid's `_raidCheck` (133), `_raidAsh` (77), `_raidHeart` (71),
  `_raidUpgrades` (40) all pass; the autopilot's climbs with no errors (ten heroes: the middle climb ends on floor 14.5 this
  week, 12.5 and 11.5 in the next two; from 5 to 23); a climb played in the page in real time by script (floors, a boon, the
  stairs, falls, the card, the saved climb). Command: `python pipeline/tools/page-shots.py pipeline/tools/tower-climbs.js <out> --page /game --timeout 590 --port 5199 --json tower-climbs.json`.
- **Not checked:** nobody has played it; not on a real phone.
- **Waiting on the main agent:** merge it, and add the seven `TOWER-HOOK` methods to the engine once its one writer is done
  (`docs/architecture/tower.md`, "Hooks the engine should get"; five in `src/tower/hooks.ts`, one in `boons.ts`, one in `floors.ts`).
- **Waiting on the user:** play a climb and say what feels wrong; direct the room's look (first pass, drawn in code).
- **Next:** friends and a shared board, with the accounts work.

## The Heart's room transforms, and its mechanics for 10, 20 and 40 (2026-11-12): built and committed in a worktree, NOT merged, NOT live

Branch `t3/heart-noon-party-mechanics` (worktree `C:/Users/erich/.t3/worktrees/ArenaChamp/t3-c8c60bc4-b55167368df1759c`), on top of
`4e60c65`. How it works: `docs/architecture/raid.md`, "The Sunburst transforms, and what comes only for a big party"; what was
decided and measured: `pipeline/designs/raid-party.md`, "The Sunburst transforms, and the Heart's three party mechanics are built".
Code: `src/raid/heart.ts`, `src/arenas/sunburst.ts`, `src/raid/bodies/heart.ts`; small additions to `src/raid/types.ts`,
`script.ts`, `fight.ts`, `upgrades.ts`, `server/protocol.mjs` (one reward).

- **Done.** A party's fight with the Heart of Noon in the Sunburst: the floor of the well turns as three rings in its second phase
  and carries whoever stands on it; in its last phase the rings stop and after each Heartbeat one ray with its slice of the well
  glows and drops into the sun for good. Shade the Heart together for a raid of 6 or more, Take the Blade for 16 or more, The Ring
  of Hands for 31 or more. The raid for one and two is untouched. Five News items in the release that is not live yet.
- **A bug found and fixed on the way.** Online, Hold Still's beats in the Heart's second and last phase reached only the screen
  that ran the boss: every other player could walk through them. (The hub drops a cast whose move's name is not letters; they
  were `still2` and `still3`.) It was so in the room for two as well. The Heart is not live yet, so no player met it.
- **Checked.** Type check, build, `npm run test:server`. `_raidHeart()` 246 rows (118 new; 3 of the old 128 changed, said in
  raid-party.md), `_raidCheck()` 234, `_raidAsh()` 77, `_raidTwin()` 72, `_raidUpgrades()` 40. The autopilot at the four sizes, 80
  fights, no errors and none that never ends (4, 6, 6 and 9 clears of 20); at band 10 over 40 fights 9 clears against 14 before.
  Six bots through the real hub, twice: the floor turned the same way on all six screens, the rings rested at the same angles,
  six sectors fell on six of six screens within 0.34 s, every screen saw the same casts, no errors.
- **Not checked.** A person playing. Take the Blade and The Ring of Hands through the real hub (six bots are a fight tuned for
  ten: both are checked on one screen with the hub's answers fed by hand). A real phone. Tiers above 1.
- **Not built as asked.** A blade's carrier walks at 85 %, not "slowly": the raid's files have no other slow (`src/duel.ts`). A
  plate's place never falls with a sector: the plates fall on the spokes of crust that stay, so the Heartbeat can always be
  sheltered from.
- **Before a deploy.** `PROTOCOL` in `server/protocol.mjs` must be raised: the room's rules and one new reward changed.
- **Pictures:** `docs/raid/heart-*.jpg` (thirteen; retaken by `python pipeline/tools/heart-phase-shots.py docs/raid`).
- **Waiting on the user:** to look at the pictures and play it with a party. The numbers (9 and 6 degrees a second, 9 s of glow,
  25 % a second over the sun, 8 % for a plate left lying, twice the damage for 12 s, 45 % for a broken ring) are first values.

## The Sun Warden's hall transforms, and his mechanics for 10, 20 and 40 (2026-11-12): built and committed in a worktree, NOT merged, NOT live

Branch `t3/sun-warden-party-mechanics` (worktree `C:\Users\erich\.t3\worktrees\ArenaChamp\t3-ed97e38e-8c88ddb4d58c99cd`), on top of `ba6d97e`. How it
works: `docs/architecture/raid.md`, "The hall transforms, and what comes only for a big party"; what was decided and why:
`pipeline/designs/raid-party.md`, the section of 2026-11-12. Code: `src/raid/wardenHall.ts` (new), `src/raid/sunWarden.ts`,
`src/arenas/sunhall.ts`, `blender/arenas/real/sunhall.py`.

- **Done.** A party's fight with the Warden: the hall breaks open as his second stage begins (the four corner blocks crack and fall,
  the cross becomes a round court with rubble as cover); sunfire spreads from the Sun Well for the whole last phase and he hunts the
  party group by group; Branded for a raid of 6 or more, Carry the Sun for 16 or more, The Four Hours for 31 or more. The raid for
  one and two is untouched.
- **Checked.** Type check, build, `npm run test:server`. `_raidCheck()` 234 rows (the 133 as they were, 101 new), `_raidAsh()` 77,
  `_raidHeart()` 71, `_raidUpgrades()` 40, `_raidTwin()` 72. The autopilot at the four sizes, 80 fights, no errors and none that never
  ends (6, 4, 2 and 0 clears of 20: one hero cannot do a party's mechanics). Six bots through the real hub, twice: the hall broke on
  all six screens within 0.36 s, same cover and boss HP, no errors, won. Sixteen bots once: Carry the Sun cast and a shard picked
  up on sixteen screens, no errors.
- **Not checked.** A person playing. The Four Hours through the real hub, and Carry the Sun to its end (both are checked on one
  screen with the hub's answers fed by hand). A real phone: one frame at phone size is 684 draw calls with the hall whole.
- **Not built as asked.** A shard's carrier can still cast: stopping its spells needs `src/duel.ts`, which was another helper's.
- **Before a deploy.** `PROTOCOL` in `server/protocol.mjs` must be raised: the hall's shape and five new rewards are rules two
  screens and the hub must agree on. Rebuild after a change to the hall:
  `"C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" --background --factory-startup --python blender/arenas/real/sunhall.py`
- **Pictures:** `docs/raid/warden-*.jpg` (fifteen from the game's camera, three from the six bots' screens).
- **Waiting on the user:** to look at the pictures and play it with a party. The numbers (6 s of warning, 6 % a second in the
  sunfire, 30 % in a brand's burst, 36 s to carry the sun, 18 % for an arm of The Four Hours) are first values.

## The Raid grows (2026-11-11): omens, rarer upgrades, side doors committed; the third boss and 40 players in progress; NOT live

User: "lets enchance the raid more lets evolve it more"; chose all five options of `pipeline/designs/raid-next.html`, then asked for
a raid for up to 40 players (`pipeline/designs/raid-party.md`: difficulty in bands, a public list and codes, built now, Rewards after).
- **Done, committed, not live:** Omens (`6830cc4`), rare, legendary and dark upgrades (`6830cc4`), side doors to the Vault and the
  Shrine (`dad6273`). Checked: type check, `npm run test:server` (with a side-door case), `_raidUpgrades`, the raid tool with each
  omen and the new upgrades (no errors), pictures of the hall, a dark fight with lava, the rarities, the doors and the Vault. Not
  checked: the side doors for two in two browsers; the Shrine's room on screen.
- **In progress:** the third boss, the Heart of Noon. The user approved its look (`docs/bosses/heart_sheet.jpg`, `e4bd0d1`); a
  helper builds its room and fight in its own worktree (port 5191; its `PROTOCOL` 7 bump is only there). Merge it when it reports.
- **In progress:** the raid for 40 (`pipeline/designs/raid-party.md`). Not in code yet.
- **Waiting:** Rewards (option E), after the raid for 40.
- **The friend brackets' server half is in `git stash`** ("friend brackets: server half"), out of the working tree. So the three
  server files are no longer uncommitted, and older lines below that say so are out of date.

## The Heart of Noon, the Raid's third boss (2026-11-11): built and committed, NOT live

The look the user agreed (`docs/bosses/heart_sheet.jpg`) is now a fight: `src/raid/heart.ts`, its body `src/raid/bodies/heart.ts`, its
room `src/arenas/sunkenHeart.ts`. A tier is now the Warden, Ash and Ember, then the Heart (`RAID_RUN`, `PROTOCOL` 7); its gate stands at
the north centre of the hall. Two mechanics: Lock a ring and Shade the heart; and its own, Hold Still (stand still on each beat; built
2026-11-11 on branch `t3/heart-hold-still-mechanic`, pictures `docs/bosses/heart-holdstill-*.jpg`, not yet played by a person). How it works: `docs/architecture/raid.md`; what was built and
measured: `pipeline/designs/raid-heart.md`; pictures: `docs/bosses/heart-fight-*.jpg`, `heart-hall-gate.jpg`. Tier 1, the autopilot
alone, 10 heroes x 4: the Heart 14/40, Ash and Ember 11/40. `_raidHeart()` 38 rows pass (71 with Hold Still, which left the clears
where they were: 20 of 80 before and after, with another ten heroes).
- **Blocked:** `npm run test:server` fails 5 checks from `server/smoke-test.mjs:503` on: the test expects the run to end after Ash and
  Ember. It needs a third boss walked through (pick, enter, `raid_stage` for `heart`, kill it) before "the last boss falls". Also
  `server/accounts.mjs:99` counts a clear at `bosses >= RAID_RUN.length`: runs stored as two-boss clears no longer count as cleared.
  Not edited here: `server/` was another agent's.
- **Not checked:** a raid for two in two tabs, a person playing it, a real phone. The face is paler in the game than on the sheet (the
  gold made matte in code so it would not bloom white): for the user to judge.

## Balance pass (2026-11-11): Sirix, Cantor, Nyx changed; committed, NOT live

User: "lets try all battles duels in simulator" and "balance them after". Whole roster run (3,120 fights,
`docs/balance/roster-2026-11-11-before.html`), then the 14 heroes at the edges re-checked as the player's side
against the six benchmark heroes. Changed only the heroes outside 40-60% in BOTH checks:
- **Sirix:** HP 720 -> 640. Player's side 83% -> 53%; both sides 52%.
- **Cantor:** HP 680 -> 740, Resounding Chord 52 -> 60. Player's side 13% -> 55%; both sides 39% (the opponent CPU
  plays him badly: not a kit problem).
- **Nyx:** HP 640 -> 680, Umbral Cut 54 -> 58 (93 from behind). Player's side 29% -> 57%; both sides 56%.
- Roster after: `docs/balance/roster-2026-11-11-after.html`. Not changed, on purpose: Pip (strong only against Cantor),
  Hank (strong as the opponent, 58% as the player's side), Auriel (76% as the player's side, weak as the opponent).
  Hank, Auriel and Cantor show the two computer players are unequal: a CPU fix, waiting on the user.
- News item written (new release, `live: false`). The Rust port's copy of Sirix is now out of date
  (`python pipeline/rustfull/guard.py` says so); it is paused anyway.

## The full Rust simulator (2026-11-11): STOPPED by the user at 7 of 40 heroes; committed, not pushed

User, 2026-11-11: "stop it take to long just make python simulator". The port is paused, not deleted: Brannoc,
Isolde, Kaia, Auriel, Sirix, Mr. Ledger and Barry Cloudsley are in Rust and graded; Bram was being ported when it
stopped (his unfinished helper copy, if any, is in `.claude/worktrees/`). Real-fight yardsticks are recorded for Bram
and Professor Puff (`pipeline/rustfull/data/yard-bram.json`, `yard-puff.json`). For balance numbers use the Python
simulator (`python pipeline/sim/sim.py`). Waiting on the user: what "a Python simulator" should be (see the chat).


- **Heroes in it, each graded against 800 real fights (against Brannoc and Isolde, both sides, Frost arena):**
  Brannoc, Isolde, Kaia, Auriel, Sirix, Mr. Ledger. All have their win rates inside the real runs' noise. Known gaps,
  each said in its commit: Mr. Ledger as the player's hero against Isolde casts his ultimate 0.71 times a fight in
  Rust against 0.81 in the game (cause not found); Sirix's W (Hive Shell) is cast 8 to 15% more often in Rust, from
  only 51 to 106 real casts. How to port the next: `docs/pipeline/rust-port-hero.md`. Heroes are ported by helpers in
  their own copies of the repo (`.claude/worktrees/`, git-ignored), two at a time, then merged and graded again here.
- **Next:** Bram and Barry Cloudsley, then Professor Puff, Referee Whistler, Madame Cleaver, Cantor, The Great
  Zambini; then the engine parts the other 26 need (dashes the CPU aims, units, charges, curving and bouncing bolts,
  breakable walls). A leftover helper copy from an earlier session, `.claude/worktrees/agent-ae3b062ad31cdddea`
  (locked, at b65a991), is not mine to remove.


User, shown the rough model and asked whether it was enough: **"then lets make full functionality"**, then **"make
that simulation tool first"**: the full copy of the fight rules in Rust. Plan, state, how a hero is ported and what is
out: [pipeline/rust-sim.md](pipeline/rust-sim.md). Page: `docs/balance/rust-slice-2026-11-11.html`.

- **Done:** `pipeline/rustfull/` plays whole duels without a browser: the frame in the game's order, the opponent's
  CPU and the autopilot, casts, hit resolution, the passives' engine, bolts, and the first two heroes (Brannoc,
  Isolde) with their eight spells. 32 tests pass (`cargo test --release --manifest-path pipeline/rustfull/Cargo.toml`).
  The game's numbers come from its own export (`pipeline/rustfull/export.js` -> `data/game.json`).
- **Graded:** Brannoc against Isolde in the Frost arena, 1,800 real fights beside 20,000 Rust fights: win rates
  84.7/85.8, 32.1/32.5, 67.9/67.5, 15.3/14.2 (all inside the real run's noise), and all 54 finer numbers (casts, hits
  for each cast, damage of a hit, damage a second) within 3%. Frame over frame a real and a Rust fight are the same to
  the centimetre until the dice differ. Rust plays 300 to 500 fights a second on eight threads (real: 3 to 4 on
  eight browsers). **Checked on a second arena with nothing tuned on it** (the Glade, 500 real fights): 92.8/93.7,
  25.6/24.3, 74.4/75.7, 7.2/6.3, again all inside the noise (`docs/balance/rust-slice-glade-2026-11-11.html`).
  A hero against itself cannot be a check: the game never plays it (both tools now refuse it).
- **Found in the game on the way** (nothing changed in the game; each is kept in Rust as it is):
  1. Isolde's second icicle cast (Shatter) is held back with one clock and opened with another. In simulated fights
     they round differently, so in some stretches (minutes 4 to 9, 17 to 35, 70 to 140 of fighting on a simulator
     page) the CPU fires a Shatter that hits nothing after every icicle and stands still half a second, and in the
     stretches between it never does. So the real simulator's numbers for Isolde depend on how long a run is. Whether
     it happens in a game somebody plays was not checked. A one-line fix.
  2. A pushed opponent is seen without its push on every frame it walks (`moveFoe` -> `setHome`).
  3. The computer players' walking state (strafe side and timer) is not reset between fights.
  4. From before: the two computer players are not equal (Auriel 50% as the player's side, 10% as the opponent's).
- **Not ported, and it stops with a message instead of a wrong answer:** the other 38 heroes, summoned units, spells
  that dash, flee, summon or bank, ammo charges, breakable walls (the Night Temple), arena events and closing stages,
  the Raid.
- **Next, in this order:** (1) the 12 heroes whose kits need nothing the engine lacks (Kaia, Auriel, Sirix, Cantor,
  Bram, Professor Puff, Mr. Ledger, Referee Whistler, Madame Cleaver, Barry Cloudsley, The Great Zambini; Anka last),
  each recorded (`python pipeline/sim/sim.py duel A B --fights 200 --arena frost --keep`) and graded
  (`python pipeline/rustfull/grade.py`); (2) breakable walls, so the Night Temple and the 600-fight yardstick
  (`data/slice-six.json`) can be used; (3) dashes (15 heroes), units (7), charges (7); (4) several processor threads.
- **After a change to the game:** `python pipeline/rustfull/guard.py` lists the ported files the change touches.
- **Waiting on the user:** whether to fix the icicle's two clocks in the game (it also makes the real simulator's
  Isolde numbers wobble); whether to fix the opponent CPU's play of Auriel and Cantor; whether to rebalance Hank and
  the others the real roster shows; Anka's gate 5 (parked).

## Rough Rust model of fights (2026-11-11): built, first check done, committed, not pushed

User, after the simulator: "I think we should remade this [simulator] into some language". Asked which remake, of
four they chose **"Rust, rough model first"**: a small program, each hero a short sheet, quick what-ifs, its numbers
estimates, the real simulator the judge.

- **How it is built** (`pipeline/rustsim/`, [pipeline/rust-model.md](pipeline/rust-model.md)): the sheets are not
  typed by hand. `export.js` reads HP, speed, attack, cooldowns and each spell's own damage from the game; a real
  roster run kept fight by fight (`sim.py all --reps 2 --keep`: hits and casts per spell now recorded) gives how
  often each source of damage lands, how hard, and how much damage a hero really takes before it falls. A fight in
  the model is two such sheets racing with some luck. `rustsim check` fits on half the fights and grades on the
  other half; `rustsim whatif "Anka" hp=480 q.damage=58` gives before and after with the same luck.
  `python pipeline/rustsim/refresh.py` does it all again after a change to the game.
- **First check** ([page](balance/rough-model-2026-11-11.html)): fitted to half of 3,120 real fights and graded on
  the other half, it misses a hero's win rate against the roster by 6.2 points on average; chance alone moves the
  real numbers 6.9 between the two halves. Anka's real balance steps (59, 63, 69% for three numbers changed back):
  the model says 52, 55, 60: the right direction, half to two thirds of the size. It cannot see a rule change, a
  matchup or how the CPU plays. Plain rules for all 40; no special rule was needed. **Nothing was rebalanced from
  it, and nothing should be.**
- **The roster as measured for it** ([page](balance/roster-2026-11-11b.html), 3,120 fights, Anka's final numbers
  in): Anka 44% against everyone. Strong: Hank 80, Grandma Ironknit, Bram, Vitriol, Marin above 60. Weak: Cantor,
  Auriel, Mr. Ledger, Referee Whistler under 40.
- **Also found on the way:** this computer runs other heavy things beside this session (Warcraft III, another
  session's `node test-sim.mjs`, an orphan `find / -iname PyCASC` that has used a processor core for hours). They
  are not this session's and were left alone; they are part of why simulator runs were slow and the machine laggy.
- **Answered:** the user wants the full copy too (section above). The rough model stays in use until that passes.

## Fight simulator (2026-11-11): built, committed, not pushed

User: "can we make like simulator of fights so we dont need to test all the duels ... faster to balance all heroes ...
make it in rust or in python", "and make like visualization for everything you make, like page or something". Asked
which kind, they chose **Python on the real game** (not a Rust rewrite of the rules).

- **What:** `python pipeline/sim/sim.py hero <Name>` / `duel A B` / `all` ([pipeline/simulator.md](pipeline/simulator.md)):
  real CPU duels of the game's own code in hidden browsers (Playwright, the installed Chrome), results as a page:
  win rates with the 40-60% band and the reach of chance, who beats whom, damage a second by source, stalls, errors.
- **Speed here:** one hero's check (96 fights) 45 s; the whole roster twice each way (3,120 fights) 12.7 min with 14
  browsers at normal priority, which left the computer barely usable (a plain `tail` took over a minute).
- **Made gentle** (user: "can we make it somehow not that laggy"): by default HALF of the processor's threads are
  never touched and every process of the run has a low priority (Windows' BELOW_NORMAL: the idle class starved the
  browsers, which then took minutes to load or never started). Earlier wording: a quarter of the threads, the lowest
  priority (Chrome's working processes must be asked
  again and again: `keep_low`). Measured while 12 browsers fought: `git status` 0.11 s (idle 0.05), starting a
  program 1.3 s (idle 0.15), pure work 0.43 s (idle 0.30); 3.4 fights a second. Lowering only the parent's priority
  did NOT work (Chrome's renderers stayed normal). `--priority normal --workers 14` is the old behaviour.
- **Asked and answered** (user: "in rust would it lag much smaller, why chrome, can it be just simulation in
  python"): see "Why a browser" in the simulator page. A rewrite in Rust was not started. The middle way (the real
  fight code in Node, without a browser) is named there and not built; **waiting on the user** whether they want it.
- **First whole-roster run** ([page](balance/roster-2026-11-11.html), 156 fights a hero, about plus or minus 8
  points): no errors, no fight without a winner, all nine arenas used. 27 of 40 inside 40-60%. Strong: Hank 78,
  Grandma Ironknit 72, Mortis 63, Lyra 61, Oblivion 61, Bram 60. Weak: Anka 18 (not tuned yet, see below), Cantor
  22, Nyx 31, Auriel 35, Shiori 37, Referee Whistler 39, Ada 39. This is each hero against all the others, a harder
  and different measure than the six benchmark foes the 40-60% target was set with: nothing has been changed on it.
- **Anka's first number:** 29% against the six benchmark foes, 18% against the whole roster. Fan the Flames deals 1.5
  damage a second and Ember Flight 0.2: the CPU hardly uses them (it holds W until the enemy stands in a ring, and
  the enemy stamps an ember at its feet within a second). Gate 5 work: teach the CPU first, then the numbers.
- **Waiting on the user:** whether to rebalance the strong and weak heroes the roster run shows, and by which
  measure (the six benchmark foes as before, or the whole roster).

## Hero 40 and the new rules for creating a hero (2026-11-11): Anka is finished but for the user playing her once; committed, not pushed, not live

User: "okay lets make it 40 heros total so made new one", "and lets make like what need to be done when we are
creating new hero, like docs"; of four ideas offered they picked the **Phoenix fire dancer** (the first true fire
hero: ember red and gold, flame wings, a fan; she rises once from her ashes). Then: "dont follow the same path",
"lets just make new rules for hero creation".

- **Done:** [pipeline/new-hero.md](pipeline/new-hero.md): what changes from before, ten rules, six gates (card,
  look, kit on paper, spells, plays, release; each ends in a picture and the user's yes), the checklist of every
  file, and what is still to be proven on hero 40. Linked from docs/README.md and CLAUDE.md. Committed, not pushed.
- **The rules:** the user answered "continue"; taken as yes.
- **Gate 1, card: done.** **Anka, the Firebird** (`pipeline/designs/kit-phoenix.md`): theme `phoenix`, a fragile
  ranged mage. The new thing: a second life the enemy can take away (her feathers stay on the floor as embers; she
  rises at one when she would fall; embers can be stamped out). The user's pick of the idea counts as its yes.
- **Gate 2, look: agreed** (user: "yes this look good")**.** `blender/heroes/real/phoenix.py` ->
  `public/models/heroes/phoenix_v4.glb` (600 KB). Pictures: [between Sefu and Kaia](heroes/anka_look.jpg) (front,
  face, side, walking, attack, game camera, in the game's own light) and [the model as built](heroes/anka_model.jpg).
  Her fan is in the LEFT hand, held upright by the pack's torch arm (`REAL_STYLE` Anka: `hold: 'torch'`, already in
  `src/motion/real.ts`), so her attack flicks it; in the right hand it stayed at her side while the empty left
  hand struck. The pictures used a stand-in kit pushed into the page (`game.api.kits.push({ name: 'Anka', model:
  'models/heroes/phoenix_v4.glb', ... })` before `_v4sheet('x.jpg', ['sand', 'phoenix', 'storm'])`): she is in no
  list yet, so the game does not show her.
- **Known in the look:** the fan covers her face in the sheet's face view (the Blender picture shows the face); the
  skirt's two scalloped layers are bright; the wings stand out to the sides rather than hang.
- **Anka no longer blocks a deploy (2026-11-11, was "THE TREE IS NOT DEPLOYABLE"):** her looks are done (gate 4) and
  every check of gate 5 the computer can make has passed (below). Before a deploy that carries her, still: (1) the
  user plays her once (gate 5's last line: `npm run dev`, http://localhost:5173/game, CPU duel, the last tile);
  (2) her commits are merged from their worktree (branch `t3/finish-anka-hero-40`) into `feat/particle-editor`; (3) the raid change
  that raises `PROTOCOL` to 8 is merged too: she raises no number of her own, and that one covers her (an old tab
  must reload to know her). Push and deploy are the user's own requests, each on its own.
- **Gate 3, kit on paper: agreed** (user: "nice yes build her").
- **Gate 4, first step: her rules and plain working spells, done and proven offline.** `src/traits/phoenix.ts`
  (the ember book, stamping, Ashborn, the CPU's rules), `src/effects/parts/phoenix.ts` (palette and stand-in looks),
  `emberQuill.ts`, `fanTheFlames.ts`, `emberFlight.ts`, `firebird.ts` (real rules and timing, stand-in looks),
  `src/kits/phoenix.ts` (stand-in icons and portrait), registered in `heroes.ts`, `traits/index.ts`,
  `spells/targeted/index.ts`. Proven on the tool page with scripted hits and real CPU duels: she rises at the nest
  with 144 HP when a hero's hit would fell her; a hit while she is ash does nothing; a second killing hit in the
  same round kills; with no ember she dies; a stamped nest gives no life; the arena's own damage kills her for good
  (it passes no trait: said in her passive's text); a whole CPU duel against Brannoc ran with no error (the CPU
  stamps an ember at its feet within a second; she rose at 23.5 s and won at 28 s). She is kept safe in the egg by
  `taken` swallowing hits, not by the `sealed` status (the engine refuses it after a stun). **Not proven:** two
  screens online (gate 5); the CPU's use of Ember Flight and Firebird, looked at closely.
  **Testing note:** after an edit under `src/`, `import('/src/traits/phoenix.ts')` in the page is a second copy of the
  module with its own empty book: read her embers through `duel.heroRt.trait.meter.value(duel.heroRt)` instead.
- **Gate 4, the looks: done, shown, waiting on the user's yes.** Two helpers in parallel: one drew the five effect
  files (`parts/phoenix.ts` and the four spells; rules untouched, checked by diff), one the portrait and icons
  (`src/kits/phoenix.ts`, from the agreed model). Mine after them: the firebird's hit now follows its beak as drawn
  (one line in `firebird.ts`); her wings' glow in the model went from 0.7 to 0.3 (under the game camera she bloomed
  into one orange blob). Pictures, one sheet a spell, taken by the game in a real duel:
  [the page](heroes/anka.html) (`docs/spells/anka/*.jpg`, `docs/heroes/anka_kit_art.jpg`), made with
  `python pipeline/tools/page-shots.py pipeline/tools/anka-shots.js docs/spells/anka`. Type check, build, and 96
  simulated fights with the real effects: no error.
- **Lesson, written into the tools:** review pictures are taken in a headless page (`page-shots.py`), not in the
  hidden browser pane, where even a `MessageChannel` message took 3.8 s. And a script that owns the game's clock
  must never let it go back: switching between the real clock and the fight's turned whole rounds white (the screen's
  hit flash grows without end on a negative time step, `Finish.update` in `src/post.ts`). It cost an hour to find
  and was not a bug of the game.
- **Not done in gate 4:** her rising flare has no burst of its own (the egg's ring and the burn puff only); Ember
  Flight's picture hardly shows the flight (she is fast); her page in the game's Heroes screen was not looked at.
- **Gate 4: agreed** (user: "i think this is good").
- **Gate 5, first part: done.** Her kit did not work against the CPU (25-29% wins): a quill that hit left its ember
  under the enemy, who stamped it (0.6 s) before Fan the Flames (0.8 s) could use it. Now a new ember cannot be
  stamped in its first second and stamping takes 1.0 s. With that alone she won 69%; then rise 25%, W 54, Q 54 and
  460 HP: **48% over 192 simulated fights against the six benchmark foes**, every spell in use, no errors, no fight
  without a winner. The steps are a table in `pipeline/designs/kit-phoenix.md` ("Gate 5"). Her effects cost the same
  per fight step as any hero's (0.18 ms against 0.23).
- **Gate 5, the rest: done (user: "Finish Anka now").** One page with the pictures and tables:
  [heroes/anka-gate5.html](heroes/anka-gate5.html). Every line below was run on the finished code:
  - **Simulator:** `python pipeline/sim/sim.py hero Anka --fights 32`: **52%** over 192 fights (five runs that day: 56,
    52, 56, 54, 52; the last: Isolde 19 of 32, Sirix 19, Cantor 19, Brannoc 17, Oblivion 15, Kaia 11); with `--events`
    55% over 96 (three runs: 46, 48, 55). No errors, no fight without a winner, every spell in use. She was 48% before
    the balance pass of the same day (Sirix: 6 of 32 then). Pages: `docs/balance/anka-gate5-2026-11-11.html`,
    `anka-gate5-events-2026-11-11.html`.
  - **Raid** (`_raid([...], 30)` through `page-shots.py`, port 5192; three runs of 30, the last on the finished code):
    the Sun Warden 72 of 90 (Vitriol 78, Kaia 76; the last run 25, 28, 25); Ash and Ember 33 of 90 (Vitriol 54, Kaia
    48; the last run 10, 13, 20), 29 of her 57 falls being Ash's Charge. `_raid.errors()` empty in every run. **Her
    second life against a boss:** an ordinary hit that would fell her turns her to ash and she rises at the nest with
    115 HP; a `lethal` hit (Ash's Charge) passes no trait and kills her for good, nest or no nest, and in the egg; she
    has an ember about 70% of a fight and the boss stamps about one in twelve; Stubborn and Phoenix Heart are kept
    for the blow after her own life; with Blood Pact she rises with 1 HP.
  - **The game page through its own menus,** 1280x800 and a phone (390x844 with touch): picked in the grid, fought
    (a tap and a key cast, then every spell), rematch, then as the CPU's hero. No console errors. She rose with 115 HP.
    `?figs=old` shows her as she is. Pictures (from the first of three runs): `docs/heroes/anka-gate5-*.jpg`.
  - **Online, two screens** (two bots through this worktree's own server; six matches, in four of them Kaia keeps her
    distance and steps from side to side, as a person does): no errors; the same embers on both screens in 99% of
    2,500 moments; the nest more than a metre apart in 7 of 1,750 moments (the tenth of a second before the quill's
    true end arrives); 11 rises, each seen on both screens at the same spot. The throwaway accounts are deleted.
  - `npm run test:server`, type check and build pass.
- **Found and fixed on the way** (her own files only: `src/traits/phoenix.ts`, `emberQuill.ts`, `firebird.ts`,
  `fanTheFlames.ts`; no number changed. On one screen, a CPU duel or the Raid, fix 2 changes nothing: no ember
  moved in 16 duels and 8 raid fights. Fixes 1 and 3 do change a fight on one screen too, in the cases they name):
  1. **The two screens could disagree on her nest for 12 s** (the first online match: the same embers only 45% of
     the time, with her HP agreeing all the while). Embers were ranked and numbered by which LANDED first, and a
     quill lands at a different moment on each screen. Now an ember carries the number of the cast that laid it
     (`castNo`: counted alike on both screens), the nest is the ember of her latest cast, and Fan the Flames burns
     the embers of every earlier cast, also one that lands after the flare.
  2. **A quill the enemy sidestepped planted her nest in two places.** A bolt flies on both screens and only the
     enemy's screen decides its hit, so a quill that hit on one flew on to its full reach on the other: with a
     sidestepping Kaia the nest was more than a metre apart a tenth of the time, by up to 7 m, and the egg of her
     rising was shown where she did not rise. Now the deciding screen tells her client how far the quill really got
     (`noteOwner('lay', ...)`), and the ember moves there. Bots that stand still never showed this.
  3. **A hit that fells her only after rounding** (55.6 on 56 HP) started no second life (shown on the old line). It
     does now.
  4. Her passive's text said "a hero's hit": a boss's hit counts too, so it says "a hit".
- **Gate 6: done.** `docs/catalog/heroes/phoenix.md`, her rows in `docs/catalog/heroes/README.md` and
  `docs/catalog/effects.md` (287 effects), her palette row in `docs/ART_BIBLE.md`, the counts (40) in `CLAUDE.md`,
  `docs/README.md`, `docs/SHOWCASE.md`, `docs/architecture/hero-mode.md` and `traits.md`; two News items at the top
  of the release that is not live ("Anka, the Firebird: hero 40" with `public/news/anka.jpg`, "She rises once from
  her ashes" with the clip `public/news/anka-rise.mp4`); what she showed is written back into
  [pipeline/new-hero.md](pipeline/new-hero.md). **`PROTOCOL` was not touched here** (see above).
- **Seen, not changed** (each is one small job, waiting on the user's word): while she is ash a row of small green
  "+2" runs from where she fell to the nest (her HP climbs in steps); the computer plays her
  badly against Ash and Ember (the Charge); the Play screen's card at laptop height holds about six lines of a
  passive's text, hers and Vitriol's run past the box (`src/game/game.css`); a damage number stands for one frame
  in the top left corner before it is placed (`Arena.say` in `src/arena.ts`, every hero); the Raid for two was not
  played with her.
- **Tool lessons:** `clip-film.js` takes one take a page load (a second take starts on a clock that went back: its
  first seconds are black); four raid fights are noise, 30 a hero take under a minute; two screens are compared by
  what each has on the floor, not by HP, and against an enemy who sidesteps. The scripts of these checks are in
  `pipeline/tools/hero-gate5/` (its README says what each does), as they ran for her.
- Gate 3's text: (user: "lets make some interesting kit for her").
  `pipeline/designs/kit-phoenix.md`: everything lays embers or spends them; an ember is a blast (W Fan the Flames), a
  place to fly to (E Ember Flight) and her second life (P Ashborn); Q Ember Quill and R Firebird lay them; 480 HP.
  Every answer is checked with the game's numbers; what the engine has and what is to be proven is listed there.
  Notes for it: no hero has a revive; Sir Whiskers's lives (`hpChunks`, `src/traits/cat.ts`) are the nearest
  thing; `taken` can swallow a hit (`TraitHit.blocked`); heals are limited to 15 per spell and 50 on an R.

## Push and deploy (2026-11-11): pushed and live

User: "then lets push and upload" (read as push and deploy, as on 2026-11-10).

- **Pushed:** GitHub `main` carries `6e761cd` (27 commits: all 39 heroes in the fourth style, the four new arenas,
  `PROTOCOL` 6, the News release set `live: true`) and the status commits after it.
- **Live:** `6e761cd`, deployed 2026-11-11 (`npm run cf:deploy`, worker version
  `3e1c1d7a-b5d2-4c99-ab9d-8d0684bd606a`), https://arena-of-kits.arenachamp.workers.dev/game. `PROTOCOL` is 6, so a
  tab left open gets the Reload bar. Type check and server test passed before. Checked on the live site, no account
  used: the page loads `game-BChllblO.js` and `runtime-tWonPdeN.js`, the names this build made; the four arena
  models, a v4 hero model, the animation pack and the News picture answer 200 with their sizes; a News clip answers
  a byte range with 206; the script holds the new arenas' names and the News text. **Not checked on the live
  site:** a duel played there, anything needing an account, the server's answer to protocol 6, a phone.
- **Two Cloudflare accounts (lesson):** this computer's `wrangler` was logged in to another account of the user's,
  so the first try made a stray Worker there: https://arena-of-kits.spacebuild-signalling.workers.dev (version
  `08d61f99-c982-486e-8601-7e7bbdcbca12`, its own empty account database). The user then logged in to the right
  account (`npx wrangler login`). **Before every deploy run `npx wrangler deployments list`: the newest entry must
  be the version this file names as live; after it, the address printed must end in `arenachamp.workers.dev`.**
- **Waiting on the user:** whether the stray copy is deleted or kept (to delete: `npx wrangler login` into the other
  account, `npx wrangler delete`, then log back in to the game's account). Not deleted without a yes.
- **New pictures and clips of the new look: live** (user: "after you upload it make new pictures images and clips
  from the updated look and put it there"; read as the login picture and the News page, the only baked pictures
  the game shows). `92cec77`, deployed 2026-11-11, worker version `3547a832-afcb-42ae-9696-c9b4e78b0835`, bundle
  `game-BCi6U-U2.js`. This is what is live now.
  - `public/login-bg.jpg`: eight heroes of the fourth style on the Drowned Harbour (also behind the loading page).
    `_keyArt` in `pipeline/tools/key-art.js` with: arena harbour,
    `light: 0.4, disc: 0.1, h: 1.9, ty: 2.5`, own spots per side. Its first run after a page load throws in the
    light setup; the second works.
  - News release 2026-11-11: lead clip `duel4.mp4` (Lyra and Hank, the swell and the tide pools, the game's own
    view), `events4.jpg`, `heroes4.jpg` (the line-up of all 39), `attack4.mp4` (Hank), `run4.mp4` (Lyra). The
    older releases keep their own pictures.
  - `clip-film.js`: `shift` (events and stages on, stage clock jumped), `game` (the game's steep view), and
    `_showClip` works with the fourth style (`room: 1.5` fills the frame; its run does not stop by itself, cut the
    loop out: the run repeats every 33 frames).
  - Checked on the live site: the page loads the new bundle; the login picture, the five News pictures and the
    three clips answer 200 with their sizes, the clips answer a byte range with 206. Locally the News page lists
    them in their places. **Not checked:** the clips playing on a phone; how the login picture crops on a phone.

## Four new arenas in the heroes' style (2026-11-11): done, pushed, live (see above)

User: "save the arena we have now and make 3 new ones with all the effect and closing stuff, realistic like the
heroes"; of four themes offered they took all four. The five older arenas are untouched; there are nine now.

![The four new arenas](arenas/four_new_arenas.jpg)

- **What:** Drowned Harbour, Sandstone Canyon, Crystal Cavern, Fallen Battlefield: each with its cover, its backdrop,
  its event and its three closing stages plus Last stand. Tables and how they are made:
  [architecture/arenas.md](architecture/arenas.md) "The four in the heroes' style". Events and third stages:
  [picture](arenas/four_new_events_stages.jpg).
- **The look took three tries** ([picture](arenas/harbour_three_tries.jpg)): scans as photographed ("too much
  realistic"), the same scans painted flat ("walls and background still too realistic"), then, after three agents
  agreed it was the shapes and not the colours, everything built by hand with the heroes' kit: accepted ("that last
  style is good, make those new arenas in that style"). Rules: `blender/arenas/real/STYLE.md`; lesson in CLAUDE.md.
- **Who built what:** the harbour and the shared parts (kit, `real.ts`, `PoolLook`, tools) in the main session; the
  other three by three agents in parallel, each in its own files, then looked at and corrected here (fire from red to
  amber, quicksand darker, the arrow strips thinned so lanes of about 3 m stay).
- **Checked:** `node pipeline/tools/arena-check.mjs harbour canyon cavern battlefield`: all rules hold (the cavern also
  with its four fallen slabs); each arena's event and each stage seen in the game; AI rounds with events and stages on
  ended without errors on all four (the cavern's slabs are gone again in the next round); cost on the game page equal
  to the older arenas (188-296 draw calls a frame against the temple's 208, the same frame time on this desktop);
  type check, build, server test.
- **Not checked:** a person playing them; a phone (cost and look); a real two-screen net duel (the events and stages
  draw only from the seed, as the older ones do); whether the CPU dodges each new event as well as the old ones; hero
  balance on the new cover (not measured: one `_tourney` per arena would tell).
- **`PROTOCOL` is 6** (committed with this): the arena list's length decides which arena a match id gives, so tabs left
  open from before must reload. The friend brackets' server half is still uncommitted in `server/hub.mjs`,
  `server/accounts.mjs` and `server/game-server.mjs`; when it lands the protocol must go up again, because it adds
  messages.
- **Open, small:** the harbour is 93k triangles (the chests and cannons could lose half); the canyon has the most draw
  calls (296); meshes reach up to 0.3 m past their capsules on the battlefield's wagons and catapults; Quaternius'
  Fantasy Props MegaKit (CC0) was found as a possible source of small clutter and never tried.
- **Waiting on the user:** to play them (`npm run dev`, http://localhost:5173/game; `?arena=harbour`, `canyon`,
  `cavern` or `battlefield` pins one for CPU duels) and say what to change.

## Current state (2026-11-05)
**2026-11-10, second computer: committed, not pushed, not deployed**
- `b2246ee` Heroes stand tall (user, with screenshots of Isolde and Brannoc: "in the showcase of champ some of the champ
  has werid legs"). The pack's figure has a long thigh and a short shin, so its leg directions copied as they were put our
  heroes' feet behind the hips with the knees pushed forward. Standing, walking and running now fit the legs to each hero
  (`fitLeg` in `src/heroFigure.ts`); the Heroes stand shows everyone at ease (`atEase`: 35% of the idle's crouch, no fist
  guard). Knees on the stand 16-22° (were 31-56°); walking foot slide down (Sefu 42 → 33%, Hank 36 → 28%). Write-up:
  [hero-holds.md](../pipeline/designs/hero-holds.md) "Legs fitted to the hero".
- `2313c57` Hank's axe (user, with a drawing: "hank shoud have axe like this and holding it like this"): one bit on a
  one-handed haft, held low by its end at his side, head out in front, swung in one hand; portrait, Q icon and thrown axe
  match. New hold `low` in `heroFigure.ts`. The model was patched in Blender here (`blender/heroes/patch_hank_axe.py`),
  because the figure build needs helper modules from `C:\projectG\xianxia\blender`, which this computer does not have
  (SETUP.md now says so). `restyle_batch1.py` builds the same axe (`hank_axe.py`) but that path is **not run yet**: on
  the first computer, rebuild `timber_v3` once and compare it with the committed model.
- `0e5ad3c` Items held up stay up (user: "check more heroes which have wrong direction holding their weapon"): the
  stance, walk and run clips' empty hand pointed every held-up item level and ahead; a caster's scepter, wand, mirror or
  needles now stay as modelled, a fighter's blade on guard (Vesper, Opaline, Shiori, Silvane, Madame Cleaver, Grandma
  Ironknit, Zambini, Sir Whiskers, Pim and Pom).
- `ec4642b` Arms hang by the side when standing (user: "look at all heroes spotlight and make it be correct"): the
  idle's arms were the pack figure's 40° out; now each hero's own modelled hang (`Hero.armOut`). Walk and run unchanged.
- `ceb6c6b` Sirix's wings (user: "sirix wings are not correct"): rebuilt after his portrait, two pairs rising behind the
  shoulders; and the game now keeps a model's own see-through parts (it drew Sirix's wings and Marin's water sash
  solid). Patched in Blender here (`patch_sirix_wings.py`); `hero_figures.py` builds the same wings but that path is not
  run yet: rebuild `hive` once on the first computer and compare.
- Waiting on the user: Gus's mop is modelled head-up; Grandma Ironknit's needles now point up; Shiori's brush stands
  bristles-down. Each is as the model has it; the user may want them changed.
- `00ec31a` Arms kept out of the body (a body outline per hero, arms pushed clear); research in
  [knowledge/retargeting-arms.md](knowledge/retargeting-arms.md). The user still found it wrong.
- `0fb938c` Standing from a new pack: Quaternius' Universal Animation Library (CC0), a realistic figure like ours
  (`pipeline/assets/ual/`, `pipeline/tools/bake-ual.js`, `src/motion/ual.json`). **Approved by the user ("this looks
  good", 2026-11-10).** Baked and ready, not in use: its walk, jog and sprint; offered to the user next.
- **One hero style (v4), decided 2026-11-10: "real", for all 39** (user, after seven directions for Lyra: "yes and make
  all heroes like that"). Realistic bodies (Quaternius' Universal Base Characters, CC0) moved by the Universal
  Animation Library's own clips. **Done (2026-11-10):** the engine path (`src/motion/real.ts`,
  `HeroFigure.followReal`), the clip file (`public/models/anim/ual.glb`), the kit (`blender/heroes/realkit.py`), and
  **all 39 heroes** (40 models, `blender/heroes/real/`), now the default; `?figs=old` shows the older models. Every hero
  loads and fought a 10 s AI duel with no errors. **2026-11-11:** every hero drawn standing, walking and striking, and
  one CPU duel played on the game page; that found and fixed melee heroes falling to the floor when they struck (a blow
  now takes a third of the legs), Gus striking with an empty hand (he thrusts his staff), and Hank's axe held up in
  front of his chest (it hangs low, as drawn). Not checked: a person playing, a real phone, every cast. Details, the
  builders' own choices for the user to overrule, and open points:
  [style-v4/README.md](../pipeline/designs/style-v4/README.md) "Checked on 2026-11-11".
  **Waiting on the user:** to look through the roster (`npm run dev`, http://localhost:5173/game) and name heroes to
  redo. **Next candidates:** new 2D portraits and catalog pages to match; more face variety (the paid pack has more
  bodies); the game page and a phone, played by a person. Dropped: the five small model fixes (capes, lyre, wand,
  forearm), since every model is replaced.
- The News page's next release (`live: false`) is now "Every hero remade, in one realistic style"; its earlier items
  about fixes to the older models were folded into it.
- Not checked: a person playing; a phone; Hank in a real fight from the game camera (pictures were taken on the Heroes
  stand rig, stepped by hand).

**Second computer set up (2026-11-10):** cloned, branch `feat/particle-editor` tracking `origin/main`, `npm ci`, and
the type check, build and server test all pass. The lock file named a private registry from the first computer
(`npm ci` failed with 401); it now names the public npm addresses, same versions and checksums (`9a3947e`). `SETUP.md`
now also sets the git author (Dextonek). Not pushed.

**Continuing on another computer (2026-11-10):** everything is on GitHub `main` (`Dextonek/ArenaChamp`). Set up with
[SETUP.md](SETUP.md), read the rules in [CLAUDE.md](../CLAUDE.md), then this file. Not in git by design: the Meshy
files, `server/data/` (local accounts and test passwords) and three old gameplay recordings (SETUP.md, section 4).

Everything below is committed on `feat/particle-editor` unless marked. The 2026-11-02 and 2026-11-03 entries that
said "uncommitted" now name the commit that holds them.

**Commits since 2026-10-30, newest first**
- `45bb30f` League kit research: docs only, no code or kit change (entry below).
- `bc0f830` A Random tile first in every hero picker (entry below).
- `a0832f4` Zephyr and Marin rebalanced for the CPU's new walking (entry below).
- `e0b96b4` League walking and controls, the hover outline (entry below).
- `ae9e4cb` Arena events and real pathfinding round cover (entry below).
- `ebfaebb` Play vs CPU with five levels, Novice to Master (entry below).
- `0a0279a` The first five v4 kits: Lyra, Vex, Marin, Mortis, Zephyr ("v4 opener done" below;
  [kits-v4.md](../pipeline/designs/kits-v4.md)).
- `c17cfc2` The VFX tool and the game as two apps on one runtime (`src/runtime.ts`, `src/tool/`, `src/game/`).
- `af47bbe` Kit shapes v3, batches 1-3 (15 heroes); Sefu and Auriel models; the v4 design.
- `0ed55d1` Arena remake, breakable walls, sculpted v2 heroes, phone play.
- `c7f2039` Hero identity (traits and passives), kit identity v2, the motion pass.

- **Pushed:** GitHub `main` carries `56b9f2b` and this status commit (2026-11-10, at the user's request: "puish it and uplaod it", then "Yes, fix and deploy"). Push: `git push origin feat/particle-editor:main`, when asked.
- **Live:** `56b9f2b`, deployed 2026-11-10 at the user's request ("Yes, fix and deploy"; `npm run cf:deploy`, worker version `309d2aeb-2c7f-4323-ab65-6efa6d84c4a4`). Only the Worker changed: the News clips (`/news/*.mp4`) are answered in byte ranges (`clip` in `worker/index.mjs`, `/news/*` added to `run_worker_first` in `wrangler.jsonc`), because Cloudflare's static assets sent the whole file for a range request and Safari on iOS will not play a video without ranges. The standalone Node server answers ranges for every file too. Page bundles unchanged (`game-Ba4uYuza.js`). **Checked:** locally on `wrangler dev` and the Node server, then on the live site: each clip whole (200), its first two bytes and its last 500 (206 with the right `Content-Range`), a range past the end (416, locally), the bytes of a range equal to the file's; the three clips play and seek in the browser pane; no console errors; server smoke test. **Not checked:** an actual iPhone.
- **Live before that:** `8b52de2`, deployed 2026-11-10 at the user's request ("puish it and uplaod it"; `npm run cf:deploy`, worker version `45ee8a52-05e8-45bd-bfce-0936b0d5cb8c`), https://arena-of-kits.arenachamp.workers.dev/game. Brings everything since `755ce08`: click walking and A+click, the 19 restyled heroes, the menu restyle, the CPU duel inside Play, the hero motion from the KayKit clips (standing, walking, running, attacks, four casts) and the News page. `PROTOCOL` stays 5 (no server message changed), so a tab left open keeps the old page until it is reloaded. Type check, build and server smoke test passed before the push. Checked on the live site, no account used: the page loads bundles `game-Ba4uYuza.js` and `game-BeQAXgqF.css`, the names this build made; the News page opens from the login screen with its ten releases and "Live now" on the newest; the lead clip plays in the browser pane (Chromium); the three clips are served as `video/mp4`; no console errors. The clips were then sent whole to a byte-range request, which Safari on iOS needs: fixed in `56b9f2b` (above).
- **Before that:** `755ce08`, deployed 2026-11-09 at the user's request (`npm run cf:deploy`, worker version `05e1070e-d1ed-4954-b666-849893a688ee`), https://arena-of-kits.arenachamp.workers.dev/game. Brings the Play screen remade as a hero select (entry below). Only the page changed (`game.html`, `game-DFxnDJrd.css`, `game-B2r-VA2X.js`); the server and `PROTOCOL` (5) did not, so a tab left open keeps the old Play screen until it is reloaded. Checked on the live site, no account used: those bundle names, the script holds "Choose your hero" and the full-kit link, the CSS the new `.hs-` rules; vs CPU by a real click shows all 40 hero tiles the same size; no console errors. Not checked on the live site: the Play screen itself (it needs an account, and none is made on the live server), a real phone.
- **Before that:** `7438db2`, deployed 2026-11-09 at the user's request (`npm run cf:deploy`, worker version `ec3bfa29-b84f-4b58-8bd7-06a4e829502a`), https://arena-of-kits.arenachamp.workers.dev/game. Brings everything since `1d80674`: Noonfall, the bosses' upgrades and lairs, stages, enrage, soak and summons, the hard bosses, the mechanics' effects, the attack animations, and Ash's four pillars with his one-shot Charge. `PROTOCOL` is 5, so a tab left open gets the Reload bar. The type check, build, server test and raid checks passed before the push. Checked on the live site, no account used: bundles `game-hBU5S4cq.js` and `runtime-B8xrUy3F.js`, the names the deploy uploaded; the server takes protocol 5 (a made-up resume token is refused) and answers protocol 4 with "A new version is out: reload the page"; "Raid · no account needed", Start alone and the upgrade altars before the Sun Warden by real clicks; the live runtime holds the Charge's CRUSHED and STUNNED, the pillar breaking, the pillar pips and the hiding autopilot; no console errors. Not checked on the live site: Ash's pit itself (a run starts with the Warden), anything needing an account, a person playing, two real people, a real phone.
- **Before that:** `1d80674`, deployed 2026-11-07 at the user's request (`npm run cf:deploy`, worker version `5662ee54-cee3-49d8-9bb3-55401ec436b0`), https://arena-of-kits.arenachamp.workers.dev/game. The Raid shows to everyone. `PROTOCOL` is 4, so a tab left open gets the Reload bar. Checked on the live site, no account used: bundles `game-BdYwCsFd.js` and `runtime-kEr1sT5w.js`, the names the deploy uploaded; the online server accepts a connection; on plain `/game` the button "Raid · no account needed", Start alone, an upgrade card by a real click, the Sun Warden in the Sun Court; a real click on the hero's own portrait left the same fight, the same boss and the same hero; Leave back to the Raid screen; no console errors. Not checked on the live site: anything needing an account, so no room for two and no online match; a person playing, two real people, a real phone.
- **Earlier still:** `6fc031d`, deployed 2026-11-06 at the user's request (`npm run cf:deploy`, worker version `6cf44f13-74d8-4aea-9486-967c13205cc1`). The Raid only at `/game?raid`. `PROTOCOL` is 3, so a tab left open gets the Reload bar. The type check, build and server test passed before the push. Checked on the live site, no account used: bundles `game-DKp8yfgp.js` and `runtime-mlvnutja.js`, the names the deploy uploaded; at `/game?raid` the button "Raid · no account needed", Start alone, an upgrade card by a real click, then the Sun Warden in the Sun Court on the autopilot with both HP bars falling and no errors; on plain `/game` no Raid button; the online server accepts a connection. Not checked on the live site: anything needing an account, so no room for two and no online match; a CPU duel (run locally on this code); a person playing, two real people, a real phone.
- **The deploy before that:** `3dfa9c6`, deployed 2026-11-05 at the user's request (`npm run cf:deploy`, worker version `2e61dff4-d62f-4c14-829d-439c823b92e8`). All 39 heroes. Build and server tests passed before the push. Checked on the live site: bundles `game-DvC1lgcZ.js` and `runtime-Dlw_1tV3.js`, byte for byte the local build; the first fetch a moment after the deploy still served the old page, and the new one followed within a minute; the online server connects (no account used); 12 stepped CPU fights in the real game on all 5 maps, including Pip and Bram on Frostfall Lake, every one with a winner and no errors, with 5 bolt hits on walls waiting for the bolt and all 5 landing. Not checked on the live site: a person playing a real fight, two real people, a real phone.
- **And before that:** `5abd80b`, 2026-11-05 at the user's request (`npm run cf:deploy`, worker version `a2055259-90f5-4bfe-ab88-56d8c79c53f3`), https://arena-of-kits.arenachamp.workers.dev/game. All 39 heroes. Checked on the live site: bundle `game-MAwePjzM.js`, the online server connects, a CPU fight from the real buttons with a real right-click to a result card (Nyx against Opaline on Normal), a CPU fight at phone size with the touch layout and the attack button (Nyx against Oblivion), no console errors. Not checked live: two players (no accounts were made on the live server), login, a real phone.
- **The fight with no winner, found (user, 2026-11-05: "Check the pip, one small quirk fix and run tournament"):** it did not come back in 195 Pip fights on the code of that day or 1,482 on the older `33efe70`, so it was rare; a forced unreachable parcel did not cause it either (78 fights). `kit-balance.js` now names any fight with no winner and where it stood, and the tournament caught it: Bram against Pip on Frostfall Lake, 208 HP to 64 HP after 120 s. Gerald had landed on Pip's knocked-loose parcel, so both CPUs wanted a spot inside him. The route put Bram's goal on the far side of a snow drift, 2.86 m from Gerald, and he stops walking at 2.8 m (reproduced on `33efe70`: walking in from the south he stops at the recorded (2.10, 9.42) and stands; a forced run held for at least 7 s, not the whole 120 s, because the other CPU broke it). Pip stood just past his 4 m rule and just out of pick-up reach. With no sight of each other neither acted. Fixed in `6dd7ec5`: a CPU that stands still short of a trait's goal drops it for 4 s and fights (`Duel.reachableGoal`; Bram leaves that spot after about 2 s and lands a hit at 4.5 s), and a parcel with cover raised on it is reached from the edge of that cover.
- **Found on the way (`6d05058`):** Pip and Sir Whiskers still read the old duel ring's cover, which no arena has any more. About 1 in 16 of Pip's parcels and drops lay inside a real wall or pillar on Temple, and an enemy on open floor where the old ring had a pillar signed for Final Delivery and took nothing (old code 0 damage, new code 80). Traits now have `t.cover()` and `t.arenaCover()`; all parcels on all 5 maps are at least 1.7 m from real cover, and the old layout is gone. Online, both screens placed the parcels the same on every round.
- **The wall quirk, fixed (`1bb3b1e`):** a bolt's hit on a breakable wall is still counted at the cast on both screens, but the wall cracks or falls after the longest wind-up and slowest flight of any bolt (0.5 s + distance / 12 m/s), so the bolt stops at it. Checked: last hit, enemy behind the wall takes 0, the wall falls at 0.75 s, the next shot goes through; the slowest bolts from 6.5 m (Swarm Surge, Caber Toss, Sawn in Half) stop too; two bolts on the way; an area spell still breaks at once; a new round forgets what was on its way. Online on Temple: hit at the cast, the wall falls about 0.6 s later on both screens, the same wall state, 0 errors.
- **Tournament (`6d05058`, the commit before the goal rule), all 39 against all 39, 1,521 fights, no spell errors, 1 with no winner (above), average 23.3 s:** Pip 67, Mortis 64, Grandma 64, Bram 61, Auriel 56, Opaline 56, Mum 56, Isolde 54, Lyra 54, Tempo 54, Vesper 51, Sefu 51, Zephyr 51, Sirix 51, Puff 51, Gus 51, Bo 51, Vitriol 49, Kaia 49, Fenna 49, Whiskers 49, Ada 46, Oblivion 46, Shiori 46, Hank 46, Ledger 46, Cleaver 46, Barry 46, Marin 44, Yoko 44, Zambini 44, Brannoc 41, Silvane 41, Mabel 41, Wick 38, Cantor 36, Whistler 31, Pim and Pom 26, Nyx 23. Noise is about ±15 at 39 fights. The goal rule was then measured on the 11 heroes with a CPU goal, no errors, every fight with a winner. 78 fights each: Pip 58, Bram 51, Nyx 28, and Pim and Pom 29, who has no goal but was low. 39 fights each: Brannoc 54, Kaia 49, Yoko 46, Cleaver 44, Wick 44, Silvane 41, Fenna 38, Gus 33. All within noise of the tournament except Gus, down 18, a little outside it. In those last 312 fights the rule fired 28 times, about once in 11 fights. Nyx and Pim and Pom are really low. Not tuned: nobody asked yet.
- **Sight, third pass (user, 2026-11-05: "recheck this and fix them, push and deploy"):** the hero who stood still after a cancelled wind-up was a pathfinding bug, not Lyra or the wind-up. A walk order into cover ends on the walker's side, and that route stayed in use for any new order within 0.6 m of the old spot, so a target across the cover left the walker standing on its old goal until the target moved. Reproduced on purpose and by replaying the first failure (Bo clicking behind the pillar just before). Fixed in `src/nav.ts` (`982d4c0`). A phone tap on a skillshot fired into the wall with no strip shown (found by the touch test); it now follows the enemy into sight (`0ed8d46`, `5abd80b`). An independent reviewer read the code and found 7 things, all reproduced or checked in the game and fixed in `5abd80b`: a cast at a spot just behind cover left the hero standing with it queued; a melee CPU froze across thin cover (Mum's wall); Mum's strip ended at her own wall; a recast's strip ended at cover; a tap fired at the spot where the enemy stood at the tap; a bolt cracked a second wall behind the first, or none with a short aim; lightness tests read linear values (Bo's pale accent missed the grey blocked colour, and Barry, Mabel, Pim and Pom, Grandma and Brannoc lost their foil colour on the HUD). **Left as it is:** a bolt that takes a breakable wall's last hit removes the wall at the cast, so that one bolt flies on past where its strip ended. Both screens agree and it happens once per wall.
- **Sight (user, 2026-11-05: "make the line of sight also visible for that ghost projection"; taken as a yes to melee needing sight too):** the aim strip of line skillshots and targeted spells ends where cover stops the spell and turns the kit's pale `foil`; the red cast strip ends there too, on both sides' casts (`bd94efc`). Checked by stepping the game: strip 2.71 m where the real bolt dies, 9 m on open floor, Nyx's strip at the pillar, and The Shove, Gerald, No!, Feather Step, TIMBER! and Black Hole keep the whole strip (`overCover`). Basic attacks, melee or ranged, need line of sight (`src/attacks/attacker.ts`). A kept route is planned anew when cover stands between the walker and its next point (`src/nav.ts`), so an attack order across a wall walks round and hits in 1.3-1.6 s. 12 melee heroes, 39 fights each, no errors, nothing outside noise: Whiskers 46, Brannoc 41, Sirix 49, Gus 46, Bram 44, Mabel 54, Nyx 31, Zephyr 46, Yoko 46, Hank 56, Pim and Pom 51, Oblivion 49.
- **Sight, second pass (user, 2026-11-05: "fix them and refine it", taken as the open items of the sight work):** clicking through a cut strip walked the hero round instead of firing, and so did spells that pass over cover and bank shots when the cursor lay behind a wall: a line skillshot now fires along its aim at once (`HeroMode.confirm`). A cut strip ends flat at the wall with no arrow (`capStrip`). The blocked colour is no longer the kit's `foil`, which is nearly black on Referee Whistler: it is pale, or grey on a kit whose accent is pale (`blockedTint`). The range ring is pale on every kit. Cover coming between attacker and target cancels a wind-up (`src/attacks/attacker.ts`); a released bolt flies on. Commit `3e1a61b`. The hero panel's text and rims no longer use a dark `foil` (`hudInk`), and the panel no longer squeezes at 1024 px (`0042b2e`).
- **Checked for that pass:** real mouse and keyboard events on the tool page's duel (Marin): the strip ends at the wall, a click fires at once, the bolt dies there, no damage. Scripted pointer events: Opaline and Silvane bank, Feather Step, Black Hole and TIMBER! fire at once, Nyx and Kaia still walk into sight and then cast. Each line skillshot whose strip stops at cover was fired with the foe in the open and behind a pillar, except Shear (it needs a sheep) and the Pebble of Pim and Pom (on the second twin; by reading, it is a real bolt like the rest): all reached the foe in the open, none through the pillar. A wind-up cancelled by cover, 55 runs: in 54 the hero walks round and hits within a second. In the first run Lyra stood still after the cancel; the third pass found the cause. All 546 balance fights below reached a result, so none stalled. Online through the local server with bots, 4 pairs (Bram v Gus, Hank v Whiskers, Brannoc v Nyx, Mabel v Marin), 0 errors, both screens agreeing on the winner; the winner's last HP matched exactly in the one pair sampled at the same moment. 1 of 62 attacks was released with cover between them on the receiving screen (positions lag; the receiver trusts it by design). `npm run build` and `npm run test:server` pass. Balance after the pass, 78 fights each against all 39, no errors: Nyx 36 (the same as before the sight work), Brannoc 46, Mabel 49, Lyra 53, Marin 56, Sir Whiskers 49, Hank 55. Noise is about ±11 at 78 fights.
- **Checked for the third pass:** a sweep of all 5 maps, 47 obstacles, 8 directions, a melee and a ranged hero, with and without a leftover order in cover: 1,016 chases with no frame showing the stall. One run recorded no hit because Lyra died mid-test: the arena hazards wear a hero down between runs in a play duel (glade 210 HP a minute); that case alone, fresh, hits in 0.4 s. 254 casts at spots just behind cover all went off. A full fight against the live CPU with real mouse and keyboard events (Marin against Nyx, a result at 19.9 s, 1,192 frames, no stall, no errors). A real right-click on an enemy behind a pillar walks 3.4 m round and hits in 1.3 s. At phone size (375x812, touch emulated, not a phone): tap, drag-aim, ground spell, attack button, joystick and a whole fight on the game page. Two screens through the local server, one desktop tab on the mouse against one phone-size tab on taps (Marin against Mabel): 2-0 in 89.5 s, positions and HP the same on both screens, the same result text, 0 errors. Bots: Brannoc v Nyx, Hank v Whiskers, 0 errors. Online on Temple, Marin v Lyra with the arena forced in both tabs: both screens hold the same wall HP in every round, and a skillshot past two walls and one aimed short both crack only the first wall. `npm run build` and `npm run test:server` pass on `5abd80b`. Balance, no errors: Nyx 29 at 78 fights (26 and 28 at 39 fights), Lyra 41, Mabel 54, Pip 59, Mum 49, Bo 54, Brannoc 49 at 39 fights. Nyx may really be down from 36 (the first balance figure after her last raise); not tuned, since she was reported too strong and tuning waits for a person playing.
- **Not checked:** a person playing a real fight, two real people, a real phone. The tests above used real mouse events, emulated touch and two tabs on one machine.
- **Built:** all 20 v5 kits and all 19 new heroes, each filmed in a real fight (`pipeline/tools/fight-film.js`). Docs cover all 39: `docs/catalog/heroes/`, `effects.md`, `hero-mode.md`, `mechanics.md`; HP, basic attacks and cooldowns were compared with the code by script.
- **CPU wall fix (`160d5c0`):** someone pressed against a wall counted as inside cover (a rounding error at touching distance), so a chasing CPU walked to its own side of the wall and stopped as if it had arrived. Half the ranged CPUs tested never got sight of a wall-hugger; now all do, with a first hit in 3-5 s (`src/nav.ts`). A trait's own goal now takes the planned route round cover (`Duel.goalStep`); Nyx's straight walk froze both heroes in 4 of 12 fights against Sefu. None froze in 62 always-behind fights after the fix, 20 of them against Sefu.
- **Nyx (`src/traits/shadow.ts`, `umbralCut.ts`, `src/kits/shadow.ts`):** Q 54, 86 from behind; attack 11; 640 HP. Measured two ways, because the balance AI plays her worse than a person should: 36% against everyone (78 fights); 18 of 32 against eight strong heroes when she always strikes from behind. Before: 7 of 8 always behind at 108 a strike (too strong); then 19% and 5 of 16 at 80 with attack 9 and 610 HP (too weak); then 26-38% over three runs at 85 with attack 11 and 640 HP (still a little low). The user confirmed on 2026-11-05 that "kinda broken" meant too strong.
- **Balance, the tournament before that, 39 fights each, no spell errors:** Vesper 51, Brannoc 38, Isolde 56, Lyra 56, Vitriol 69, Kaia 54, Sefu 41, Nyx 26, Fenna 21, Auriel 64, Marin 72, Zephyr 44, Mortis 67, Ada 41, Opaline 46, Sirix 51, Cantor 41, Oblivion 54, Shiori 51, Tempo 49, Silvane 46, Bram 41, Hank 49, Puff 31, Whiskers 46, Ledger 38, Yoko 38, Mum 49, Whistler 23, Cleaver 38, Pip 61, Gus 46, Mabel 51, Grandma 69, Barry 46, Bo 54, Zambini 41, Wick 46, Pim and Pom 38. Noise is about ±15. The outliers re-measured at 78 fights: Marin 49, Vitriol 55, Grandma 50, Mortis 56, Fenna 40, Whistler 42, so those swings were noise. Nyx and Puff stayed low and got a last raise (`33efe70`): Nyx 36, Puff 44. Tuning is finished unless a person playing finds otherwise. One of those 1,521 fights ended with no winner (a Pip fight): see the fight with no winner above.
- **Checked:** `npm run test:server`, `npm run build` and the type check pass on `33efe70`. Online with bots through the real local server (`pipeline/tools/online-bot.js`), 13 pairs, all with rounds running, 0 errors and both screens agreeing on HP: Ledger v Puff, Bram v Zambini, Pim and Pom v Zambini, Wick v Silvane, Bram v Kaia, Gus v Mum, Yoko v Mabel, Shiori v Whiskers, Cleaver v Whistler, Bo v Silvane, Grandma v Mum, Pip v Barry, Hank v Whiskers. That testing found the server refusing the name "Mr. Ledger" (fixed). A local phone-size layout: login, Heroes table, hero detail, a fight with the touch controls, a tag from a tap. CPU levels against the balance AI, 24 fights each: Novice 0%, Easy 13%, Normal 38%, Hard 67%, Master 58% (noise about ±20).
- **Known, not changed:** The 19 new heroes have no `ART_BIBLE` rows. `kit-tide.md`, `kit-bone.md`, `kit-shadow.md` and `kits-v5.md` show older numbers in places; the code is the truth. These files stay uncommitted on purpose: `blender/meshy/`, `docs/heroes/void-meshy-ingame_sheet.jpg`, `docs/heroes/void_meshy_15.png`, `docs/heroes/void_meshy_posed_15.png`.
- **Cleaned up:** the bench worktree and its `launch.json` entry, preview servers, 18 throwaway local accounts (`v5check####`, `v5bot*`). The older local test accounts stay.
- **Designed (user, 2026-11-06):** `pipeline/designs/duels-and-raid.md`: Loser picks, Arenas that change, Friend brackets, Spectating and the Raid. Decided by the user the same day: the Raid is co-op, a first boss then a second boss; Last stand stays, so a long round always ends (this changes the 2026-10-30 ruling of no time limit); the build order stands: version check, Loser picks, Arenas that change, Raid, brackets, spectating.
- **Live since 2026-11-06 (build order steps 0 and 1):** the version check (`ab20b51`): `PROTOCOL` in `server/protocol.mjs`; a tab on an older build gets a Reload bar and stops reconnecting, and a tab from before the check gets the same text on its login screen. **A deploy of this makes every tab left open reload first:** tabs from before the check see the text on their login screen. Arenas that change raises `PROTOCOL` to 2 in its own commit. **Loser picks is switched off for every match (user, 2026-11-06):** the code stays (`8e562d9`), `createHub({ loserPicks: true })` turns it on, and only the smoke test does. Off, the break between rounds stays 3 s and no panel opens. With it on, a round's loser has 15 s to swap hero, choose the next arena or keep things as they are. Checked with it on, before it was switched off: `npm run test:server` (a refused swap, a refused second pick, both directions, a pick nobody answers, keep, stats); the type check and build; two tabs through the local dev server with bots: a swap reaching both screens with the right HP on each (Mabel to Bram, 800), a swap to a long name and to Pim and Pom with no errors over a whole match, the same arena and event seed on both screens after a choice, the note on the loading page for 2.2 s, a pick nobody answers changing nothing (the 15 s itself is timed by the server test), a 2-0 with no second pick, the other player leaving during a pick, `Mabel → Bram` in the history, the panel at phone size (375x812, emulated) with a real click. Not checked: a person playing, two real people, a real phone, a two-kit hero swapped while in its other form (the forced test did not leave Pim and Pom in it). Whether a counterpick decides matches can only be judged from real matches.
- **Pushed and live on 2026-11-06:** everything from `017746b` to `6fc031d`: the designs, the version check, Loser picks (switched off), Arenas that change, the Raid (behind `?raid`).
- **Live since 2026-11-06 (build order step 2): Arenas that change** (`src/arenas/shifts/`, `docs/architecture/arenas.md`, stage 3 pictures in `docs/arenas/stage3-*.jpg`): stages at 35, 60 and 85 s, Last stand at 105 s. Temple's walls fall, its columns topple and hit for 45, then sunfire; Frost gets water channels, then sinking ice; Caldera's lava rises and covers the vent; Glade's roots rise, then thorns; Sky Ruins' floor really breaks away and the ring shrinks. CPUs keep out of the hurting floor. `PROTOCOL` is 2. Checked: `npm run test:server`, the type check and build; a CPU fight through every stage on each arena; a CPU on Caldera at stage 3 never on hurting floor (63 samples) and walking round the ridge to the hero; one online match per arena in two tabs with bots, with the clock jumped forward: each arena reached Last stand and each match finished, no errors, no pick panel, a 3 s break, and no HP difference between the screens lasting past one 0.5 s sample (657 pairs of samples). Everything stands again next round (Temple and Sky Ruins checked). Not checked: a person playing, two real people, a real phone (the floor shader is the new cost there), rounds that reach the stages at their real times online (the tests jump the clock). **Not measured:** how often real rounds reach each stage, and which heroes gain or lose: the balance run the design asks for has not been run. All the art is drawn in code, a first pass for the artist to direct.
- **Live since 2026-11-06, behind `?raid` (build order steps 3 and 4): the Raid, first boss, alone and for two** (`src/raid/`, `docs/architecture/raid.md`, plan `pipeline/designs/raid-build.md`). The Sun Warden with all three phases and nine moves, a placeholder model (Bram's, drawn twice the size). Shown only at `/game?raid`. His own arena, the Sun Court, at the user's request ("different dedicated arena for the raid"; `src/arenas/suncourt.ts`, pictures `docs/arenas/suncourt*.jpg`): radius 16, under an eclipse, not in the duel list; the temple's cover code moved unchanged into `templeCover`. For two: a room by code, the boss's HP, phases and stagger on the hub, side 0 runs the brain, falling and getting up, someone leaving. `PROTOCOL` is 3. **Checked:** `npm run test:server` plays a whole raid; the type check and build; `_raidCheck()` forces each move: what it costs, walking out, cover, the boss's own rules, the shadows drawn for Noon against what blocks the light (2.4 % of spots wrong, at their edges); all 39 heroes against the boss with no errors; all 39 heroes' four spells and attack replayed as a partner (195 replays) with no change to this hero or the boss; two tabs with bots: a whole raid cleared in 95 s at 5,600 boss HP, then one in 127 s at the final 6,500, ending with 23 and 30 HP left, with the same boss HP and phase on both screens within a report's lag, a fall and a revive, no errors; side 0 leaving mid-fight, the other screen taking the brain; after the last edits a normal CPU duel on each of the five arenas and a normal lobby match in two tabs, with no errors and Find match open again afterwards; Anchors and Shared Burden with one, both or no heroes in the gold (a late report could settle a zone twice: fixed); desktop and phone-size layouts (375x812, emulated). **Not checked:** a person playing, two real people, a real phone. **Not measured:** real difficulty. The balance autopilot cleared 8 of 34 alone before the last cut in damage; two bots cleared both full runs, the last one barely. **Known:** a hero behind the giant is hidden by it. All art is a first pass: a placeholder model, moves and floor drawn in code, the temple's props in the court. Found on the way: leaving a lobby's fight left the page offering "Back to lobby"; the hub now clears it.
- **Live since 2026-11-06, behind `?raid` (build order step 5): the run round the bosses** (user, 2026-11-06: "Continue", taken as: build it before any deploy). Ten upgrades, three seeded offers before each fight, 30 s, time out takes the first (`src/raid/upgrades.ts`, `offer.ts`). Tiers: boss HP +15 %, shown times 10 % shorter and never under 1 s, one extra move. The second boss, Ash and Ember, a tag team with one HP bar and nine moves plus the tag (`src/raid/ashEmber.ts`), in their own arena, the Cinder Pit (`src/arenas/cinderpit.ts`, picture `docs/arenas/cinderpit.jpg`). For two, the hub leads the run (`raid_offer`, `raid_stage`, `raid_won`, `raid_next`); upgrades stay on each screen. The score goes on both accounts, apart from the duel record; alone it stays in the browser. Still only at `/game?raid`. **Checked:** `npm run test:server` plays a whole run through both bosses into tier 2; `_raidUpgrades()` each upgrade's number and each tier's; `_raidAsh()` each new move, walking out, the tag, the lava at Together; all 39 heroes against each boss with no errors; through the real page alone, the upgrade cards by a real click, then a whole run in two tabs with bots: both bosses cleared in 2:44, then tier 2 at 7,475 boss HP with the upgrades kept, a partner leaving there, the other taking the brain, and the run ending with its score on the card and the profile; the upgrade screen at phone size (375x812, emulated), one card a row with nothing off screen; after the last edits one normal CPU duel through the real page at phone size (Lyra's autopilot beat Easy Mortis), no errors. **Not checked:** a person playing, two real people, a real phone, the new clear-card line on a real clear for two (its text was read from the code's output). **Not measured:** real difficulty; the numbers are starting values. The balance autopilot alone, all 39 heroes once each, no errors: the Sun Warden 24 of 39, about 96 s, damage per second 23 to 45; Ash and Ember 28 of 39, about 101 s, 23 to 41, at 3,000 HP, since raised to 3,300 so the second boss isn't the easier one (that raise not re-measured). All ten upgrades on six heroes at tier 3 against Ash and Ember: no errors, 5 of 6 cleared. These say the tier-1 fight can be won and is not free; they say nothing about a person. All art a first pass: placeholder models (Brannoc and Vesper for Ash and Ember), moves drawn in code, the caldera's props in the pit.
- **Retested 2026-11-07 (user: "retest all the functionality and refine it"), committed (`6ce58ff`, `8181c57`; `PROTOCOL` is now 4, so open tabs had to reload), pushed and live since the same day.** Real taps at phone size (375x812, emulated, touch layout on), bots for the second player, and one read-only code review. **Bugs fixed:** a click on your own portrait replaced a raid with a frozen duel on another arena and changed hero in any fight, **this one was on the live game until this deploy**: the shortcut is now the tool's only (`heroCycle`); Stone Skin and Glass Edge's HP did nothing, because a boss's share was of the max HP with upgrades (`hitBase`); a hero still down when the boss fell had the run ended under them if the partner left at the pick, with no way off the screen; being signed in elsewhere left a raid running that no longer counted; a Noon death left a flash stuck over the card, and the boss's bar stopped short of 0; the late floor's clock stopped on a fallen hero's screen, so the two screens drifted; Pim and Pom's second half was never told to the partner's screen; leaving a solo run lost its score; no way out of the upgrade screen; an empty offer showed a blank screen; a hostile client could crash the partner's frame or end the run. **Refined:** the phone starts a boss fight zoomed out; arrows to off-screen gold zones and a fallen partner; a countdown on the clear card; raid stats on the Profile; screens open at their top; Leave and Forfeit clear of the duel's bar; "1 match". **Checked:** `npm run test:server` with new cases; the type check and build; `_raidCheck`, `_raidAsh`, `_raidUpgrades` (two new checks for the HP upgrades); all 39 heroes in a normal duel before and after, no errors, no timeouts; all 39 against the Sun Warden and against Ash and Ember at tier 2 with four upgrades, no errors; a solo run by taps through both bosses, clear card and tier 2; two players through both bosses, the 30 s running out, going on to tier 2, a fall and a revive, the partner leaving at the pick, Tag Out on the partner's screen, a sign-in elsewhere; a queue match with rounds and a forfeit; a CPU duel with a summoner and a two-kit hero through the stages; every boss move looked at mid-warning at phone size. **Measured:** the autopilot alone clears Ash and Ember at 3,300 HP 23 of 39 in about 107 s and the Sun Warden 23 of 39 in about 96 s, so they are now level. A hidden tab was checked too: it keeps simulating from a timer and nothing piles up on its return. **Not checked:** a person playing, two real people, a real phone (touch was dispatched pointer events, and taps were mouse clicks at phone size), how hard it really is. **Left for the user to choose:** five things, done in the entry below.
- **The five open choices, done 2026-11-07 (user: "Yes fix all"; which way to take each was my call), committed (`73fcbd7` to `c2117a9`), pushed and live since the same day.** `PROTOCOL` stays 4: it isn't live yet, so the new messages ride on it. **The Raid shows to everyone**, in the top bar and on the login screen, in its own commit (`73fcbd7`) so it can be held back: a deploy now shows it to all. **Upgrades don't run out:** once fewer than three are left, Whetstone (8 % damage), Thick Hide (10 % max HP) and Steady Breath (cooldowns 5 % shorter) fill the cards, and each can be taken again. **Ember backs away** from a hero under 6 m, between her moves, at 2.4 m/s, round cover and off the edge and the rising lava. Backing straight into a rock cluster left her stuck at first (found by the test below, fixed in `af196e6`). **Slow, Weakened and Vulnerable on a boss count on both screens** (`boss_debuff`, `peer_debuff`); Vulnerable wasn't asked for, but had the same bug. **A boss between the camera and a hero fades** to 10 %, for this hero or the partner, the one on the rim too. The camera stays put because the controls follow it. 40 % still looked solid and hid the hero, because it blends in linear light. **Checked:** the type check, build and `npm run test:server` with new relay cases; `_raidCheck`, `_raidAsh`, `_raidUpgrades` with new checks; Ember stepped from 16 directions: none stuck, no jitter, and in Together she stayed on the safe floor; two tabs with bots: the boss walks 2.0 m/s, 1.2 m/s when slowed from the other screen, then 2.0 again; a hit of 160 became 112 when weakened from the other screen; a hit of 130 became 169 when made vulnerable from the other screen; the fade on this hero and on the partner, seen in a screenshot on desktop and at phone size (375x812, emulated); a filler card picked by a click at tier 5; Leave on the upgrade screen by a click; the autopilot against Ember on the real page, no console errors; 36 normal CPU duels with six heroes who use the changed code, no errors, every one with a winner. **Measured, autopilot alone, all 39 once each, no errors:** Ash and Ember 22 of 39 in about 124 s (23 in about 107 s before her retreat). Melee heroes clear them 36 % with the retreat (4 of 11) and 36 % without (8 of 22), at 23 and 26 damage a second, so there is no sign the retreat is why melee is low there, though samples this small can't say much. **Not checked:** a person playing, two real people, a real phone, how hard it really is, whether the fade feels right in a real fight, and whether a hero skirting the boss's edge makes it pulse. Not run on this code: the 39 heroes against the Sun Warden, and a whole run for two. **Known:** the first fade in a session builds a shader, a pause of about 50 ms on a desktop, not measured on a phone.
- **Noonfall, built 2026-11-07, committed (`cd7b5ce` to `85b0ffd` and the status commits), pushed and live 2026-11-09 (`7438db2`)** (user: "make like dedication like new place for them", "make the bosses be different than from heroes", "all should have like phases and spells to dodge", "so players can do mechanics of the boss when playing"; asked and answered the same day: one place to walk through, the same bosses with new bodies). Design: `pipeline/designs/raid-noonfall.md`; how it works: `docs/architecture/raid.md`. `PROTOCOL` is now 5, so a deploy makes open tabs reload. **The hall:** between fights a hero walks onto one of three altars to take its upgrade (or taps its card and walks there), then through the gate to the next boss, with a fade instead of menus; for two the hub's order is offer, gate, loading, fight (`raid_gate`, `raid_enter`). The boss rooms got the hall's gates, in and out; their floors and cover are as they were. **The bodies:** the Warden is a floating stone sentinel with a halo, a sun and two free fists; Ash a magma brute on his knuckles; Ember a flame in a burnt mantle with two lanterns. Rigid parts posed in code, a look per phase, built by a Blender subagent (`blender/bosses/boss_bodies.py`, sheets in `docs/bosses/`). **Mechanics players do, all by walking:** Turn the light (carry a sun shard to the altar while Noon gathers: he kneels and pays 5 %), Break the ray (Pillar Fall's stones stay 8 s, and his ray breaks on them: +40 on the gauge), Burn your own (carry Ember's mark onto the one in the ring: 4 % and +40), Seal the vent (hold the vent 4 s in Together: the lava waits 20 s, +40). What each earns is in one table the hub pays once per cast (`RAID_REWARDS`). **Found and fixed on the way:** Turn the light could never finish for two, because each screen had only its own hero's delivery and the partner's report found nothing (found by the final review; seen working after the fix in two tabs with bots: both shards, both deliveries, a kneel on both screens and exactly 5 % off); in a raid for two the hall's gate waited out its 15 s, because a tap on a card kept the hero on the altar; the autopilot walked back onto a spot something was about to hit; the cards overlapped on a phone. **Checked:** the type check, build and `npm run test:server` (new cases: a spot to the first report, rewards from the brain's screen only and once per cast, capped, the gate); `_raidCheck` 55 rows (three for Turn the light for two), `_raidAsh` 43, `_raidUpgrades` 37, with new rows for each mechanic; a solo run by real clicks through the hall's card, the gate, the Warden with his new body, then Ash and Ember; two tabs with bots through hall, Warden, hall, Ash and Ember into tier 2, a hall visit about 8 s, no errors; the hall at phone size (375x812, emulated) with a real tap on a card and through the gate; 36 normal CPU duels with six heroes, no errors and every one with a winner. **Also seen online:** a vent held by the partner holding back the lava on this screen. **Measured, autopilot alone, all 39 once each, no errors:** the Sun Warden 34 of 39 in about 98 s on the final code (23 before): turning the light takes his deadliest hit away, and at 3,600 HP he was still 33 of 39, so his HP stays 3,200 and how hard he should be waits for a person; Ash and Ember 23 of 39 in about 119 s at 3,000 HP alone (cut from 3,300, at which they fell to 17 with the mechanics). For two the HP is unchanged. **Not checked:** a person playing, two real people, a real phone, how the bodies' poses feel in a long fight (each seen on screen in passing), the glow strengths against the game's bloom (Ash's core is the brightest). **Known:** Ash's model is wider than his body, so a hit on a forearm counts only where the body is; a reward rides on the brain's screen.
- **The bosses upgraded and their lairs, 2026-11-07, committed (`4a5c895` to `6e19e6a` and the docs commit), pushed and live 2026-11-09 (`7438db2`)** (user: "Continue to upgrade them", then "make the boss room different from the arena, it is supposed to be where the boss lives"). **Bodies:** a pose sheet tool (`pipeline/tools/boss-poses.js`) showed the halo, Ash's core and Ember's flame blooming over the rest of each body; their glow is held down so the shapes read. **A move each that uses the body:** Fists of the Court (the Warden's fists fly out and land where you stood, three of them), Knuckle Quake (cracks from Ash's fists cross where you stand), Lantern Toss (Ember's lanterns burst either side of you: stand still). A move names a body action (`BossMove.body`) and the body sends a part to where its zone is (`BodyParts.toward`). Ash's body widened to 1.8 m. **The lairs:** the Sun Court is the Warden's sanctum, the Cinder Pit Ash and Ember's den, each with its own Blender prop kit (`sanctum_props.glb`, `den_props.glb`, sheets in `docs/arenas/`), floor, backdrop and air (drifting rocks and motes; embers). Every obstacle is where it was, so no move changed. The hall shows both kits. **Checked:** the type check, build and `npm run test:server`; `_raidCheck` 57 rows and `_raidAsh` 47, with rows for each new move; each new move's body seen on screen landing in its zone (a fist lands at its target at 1.4 s, the lanterns in their circles, Ash's slam over the crossing cracks); both lairs and the hall in the game page with no console errors; the sanctum's cracked and broken walls drawn from its kit; six CPU duels on the Temple, whose cover code now takes a kit, with no errors and a winner each; both lairs at phone size (375x812, emulated), the south gate and props clear of the hero. Pictures: `docs/arenas/suncourt.jpg`, `cinderpit.jpg`, `noonfall-hall.jpg`, `suncourt-phone.jpg`, `cinderpit-phone.jpg` (the old Noon picture of the temple look is gone). **Measured, autopilot alone, all 39 once each, no errors:** the Warden 32 of 39 in about 102 s after one tune (37 with two fists, before three fists and shorter pauses); Ash and Ember 26 of 39 in about 130 s. The autopilot dodges circles perfectly, so these say little about a person. **Not checked:** a person playing, two real people, a real phone, the lairs at phone size, the new moves for two (they are casts like any other), the props' look against the game's bloom beyond these screenshots. **Known:** Ember's core still glows white; the Ridge reads as a mound from above; the floating rocks are plain; the props are first pass for the artist to direct.
- **Boss stages, enrage, a soak and summons, 2026-11-08, committed (`cb1b9c4`, `2f5899f` and the notes after), pushed and live 2026-11-09 (`7438db2`)** (user: "refine how the boss works: more phases/stages and an enrage timer, and more mechanics like dodge, soak or summons"). Design and numbers: `pipeline/designs/raid-noonfall.md` ("Stages, enrage, soak and summons"); how it works: `docs/architecture/raid.md`. **Four phases each, one of them a stage at 50 %:** the Warden's **The Long Hour** (he floats behind the Sun Well, unhittable; three Hour Stones beam through one hero and then the other; break them in 32 s and he kneels, or the dial strikes for 55 % unless cover is between you and him) and Ash and Ember's **Eruption** (the one in the ring sinks into the vent, the one on the rim keeps throwing; three Coal Hearts lob lava on and round you; put them out or the vent erupts for 45 %, no cover). One move builds both (`src/raid/stage.ts`); the adds are summon units on the boss's side (looks in `src/raid/bodies/adds.ts`), with each screen's hits passed to the other (`boss_add` → `peer_add`) and each death an objective. **Enrage:** a timer in the boss's name row, 4:00; then hits cost half as much again and the quiet between moves is 60 %. **Soak:** Ember's Falling Star (10 % alone under it, 30 % split for two; 30 % / 45 % if nobody). **Checked:** the type check, build and `npm run test:server` (new: a hit on an add reaches the other screen, capped; a bad one doesn't); `_raidCheck` 88 rows, `_raidAsh` 65, `_raidUpgrades` 37, with rows for the stages (adds, unhittable, the relay, kneel, fail and its cover, a kneel landing with the phase, a big hit past two phases), Falling Star alone and for two, and the enrage; a two-tab bot raid online through the local server: both stages opened at the same moment on both screens, each add's HP matched across screens with both heroes hitting, all died on both, both knelt, no errors (the Warden fell; the Ash fight was left at 13 %); both stages seen at phone size (`docs/bosses/long-hour-phone.jpg`, `eruption-phone.jpg`); `_raidPartners` over all 39 heroes (195 replays) touched nothing, with the summon system's changes in. The online run came before two client fixes (the kneel landing with the phase, the cast bar held by the stage); those have `_raidCheck` rows. **Protocol:** the phase lists changed in `RAID_BOSSES`, inside `PROTOCOL` 5, which has never been pushed (the live server is on `d58db64`): no new number needed, and the deploy makes every open tab reload. **Fixed on the way:** a kneel landing with the stage's phase let the boss be hit before the stage came (it now stays safe until the stage's cast comes); a move from the rim took the stage's cast bar; the timer under the bar pushed the cast bar into Leave on a phone. **Measured, autopilot alone, all 39 once each, no errors:** the Warden 32 of 39 in about 114 s (102 before), every hero won the Long Hour; Ash and Ember 22 of 39 in about 130 s (26 before), Eruption won 38 of 38, after Falling Star was cut from 20 % and taken off the rim (9 of 39 with it). No fight reached the enrage. **Not checked:** a person playing, two real people, a real phone, the enrage online. **Known:** the partner's attacks are drawn at the boss while it hits an add; the adds' looks and the shell are first pass for the artist to direct.
- **The bosses made hard, 2026-11-08, committed, pushed and live 2026-11-09 (`7438db2`)** (user: "test it by playing it and make sure the bosses are hard"). Played a solo run through the real menus at the autopilot's Normal level (Bram: the Warden won at 1 HP thanks to Stubborn, then Ash and Ember killed him at 27 %; hall, upgrades, gate and the result card all worked, no errors). Then measured every hero at Normal (the stand-in for a person) and Hard: before, the Warden was beaten 64 % / 79 % of the time, Ash and Ember 38 % / 51 %, no fight reached the enrage, and the stages were nearly always won. **Now:** the Warden 36 % at Normal, 54 % at Hard; Ash and Ember 22 % and 45 % (78 fights each). **Changed:** HP alone 4,300 and 3,300, for two 8,700 and 7,100; the enrage at 2:30 and 2:50 (later at higher tiers by the HP's growth); enraged hits cost twice as much and moves come twice as often; the stage 30 s, its shots 8 %. Table and knobs: `pipeline/designs/raid-noonfall.md`, "Made hard". **Checked:** the type check, `npm run test:server` (its boss HP now read from `RAID_BOSSES`), `_raidCheck` 89 rows (new: the enrage at tier 3), `_raidAsh` 65, `_raidUpgrades` 37. **Not checked:** a person playing (the autopilot dodges better than one, so a person will find it harder), two players with the new HP, a real phone, tiers above 1 (there the stage's window shrinks with the shown times while its adds' HP grows with the boss's, so it gets harder from both sides).
- **Big effects for the bosses' mechanics, 2026-11-08, committed (`401f664`, `cf5219a` and the fix after), pushed and live 2026-11-09 (`7438db2`)** (user: "make some VFX super effect for the mechanics"). A new effect player per fight (`src/raid/fxShow.ts`, `PlayContext.show`): shockwaves, rising columns, shards, a meteor with a streak, lava arcs, floor rays, charge-ups, beam flashes, a rim-lit stage shell and the enrage's red heat; a small camera shake for the biggest moments. On every stage moment (call, shots, an add's death, the win's shattering shell, the Warden's flare and the vent's geyser on a fail), Falling Star (now a meteor), the four mechanics done right (the light turned, the ray broken, burn your own, the vent sealed), and the enrage (red blast, red heat, the bodies lit red, a red throb). Table: `pipeline/designs/raid-noonfall.md`; pictures `docs/bosses/fx-1` to `fx-7` and two at phone size. **Checked:** the type check and build; `_raidCheck` 92 rows (new: the stage leaves nothing in the scene and no effect still playing; a new boss after an enraged fight isn't red), `_raidAsh` 65, `_raidUpgrades` 37, so no zone, time or cost changed; every moment seen on screen at desktop size, the beams and the meteor at phone size (emulated); 50 frames through the geyser with no blank frame; about 10 ms a frame on this desktop in a quiet moment, 11 to 14 ms in the heaviest. **Fixed on the way:** the meteor first fell from above the top of the screen; the summon's shockwave was gold (gold on the floor means stand here); the win's column and the enraged red tint were too strong; the red tint put the boss's light back every frame and so wiped its hit flash (it now only shifts the light while enraged, and a hit still lights the boss up); a fight left with Leave while enraged left the next boss red (`_raidCheck` row). **Not checked:** a real phone (the frame cost and the first stage's shader build), a person's eye on the shake, two players (the effects run from casts on both screens).
- **Every boss attack acted out on time, 2026-11-08, committed (`cfe1ab5`, `5442d29` and the notes after), pushed and live 2026-11-09 (`7438db2`)** (user: "if the boss is attacking he should make some animation for it so that it does make sense", then "look at it closely"). **What was wrong:** a cast's pose struck at 70 % of the cast bar, so the boss hit up to 1.5 s before its zone landed; the shared figure code capped a cast pose at 2.5 s (meant for heroes), so Gathering Noon struck at 1.75 s of 8 and Sun Order, Eclipse, Pillar Fall and Falling Star early too; the pose ignored the tier; the steps of a move that overlap (Pillar Fall, Fists, Vent Bombs, Cinder Rock, Eclipse) replaced each other before they landed, so a fist sent for the first stone never came down; and the one on the rim never acted. **Now:** one strike timing for all three bosses, landing with the zone, at the tier's time, no cap for a boss; a body keeps every live step and each limb shows the step striking with it; the rim acts. New actions: Stone Sweep (the fists across the cone), Pillar Fall (a fist up, then down at each stone), Sun Order (a punch with each wedge), Eclipse (near: fists down; far: flung wide), Knuckle Quake (fists thrown down ahead, unlike Ground Slam's beside him), Cinder Rock (thrown from the rim), Vent Bombs (a lantern flung with each pair). Table: `docs/architecture/raid.md`, "Bodies". **Checked:** the type check and build; `_raidCheck` 95 rows (new: Noon's strike at 8 s, the tier's timing, two overlapping steps live together), `_raidAsh` 65, `_raidUpgrades` 37, `_raidPartners` over all 39 heroes clean (the hero figure shares this code). **Looked at frame by frame round the landing** (`pipeline/tools/boss-anim.js`, sheets `docs/bosses/anim-1` to `anim-8`), the strike and the zone in the same frame: Stone Sweep, Pillar Fall, Fists of the Court, Sun Ray, Gathering Noon, Sun Order, Eclipse, Ground Slam, Knuckle Quake, Cinder Rock (from Ash's perch on the rim), Vent Bombs and Fan (from the rim), Lantern Toss, Falling Star. **Not looked at, on the shared timing only:** Charge, Drag Under, Marked, Lava Wave, Tag, Anchors, Shared Burden. **A visible change not asked for by name:** the stages' channel pose (The Long Hour, Eruption) now holds for their whole 30 s, not 2.8. **Known:** from the camera's height Ember's lanterns are small, so her actions read less than the others'; Sun Order's punches go left and right, not at each wedge's own direction; a cast pose's wind-up fades over 0.1 s while its strike comes down over 0.18 s, a small overlap. **Not checked:** a person playing, a real phone.
- **Ash's six pillars and his one-shot Charge, 2026-11-08, committed, pushed and live 2026-11-09 (`7438db2`)** (user: "6 pillars noticeable from others, a charge attack that targets the player, the player goes behind the pillar, the boss gets stunned and there is a window to damage him, if he hits you it's a one-shot, so kill him before all pillars are down"). On Ash, whose Charge already stopped at cover. **The pillars:** the Cinder Pit's only cover now, six at 7.5 m from the vent (`PILLARS` in `src/arenas/cinderpit.ts`, drawn in code by `src/arenas/cinderPillars.ts`): basalt with veins and a crown of pale blue sun-glass, a glass ring on the floor round each; a pip each in the boss bar, red with one left. The old spires, slag walls and anvil stones are gone. **The Charge:** first 6 s in, then every 12 s Ash is in the ring, before any other move (`BossMove.due`). 3.5 s wind-up: he turns after the one he fixed on and rakes the floor; a lane runs from him through you to the rim, the pillar that would stop him lights up blue, and the floor the pillars hide shows gold. Then he runs through where you are then (aimed at that moment, so stepping aside doesn't help) and kills whoever he reaches (`Threat.lethal`: past every shield; only Sealed and Stubborn save). A pillar in his way breaks (it topples away and shatters) and he is stunned 5 s (`RAID_REWARDS.ash.charge = { stun: 5 }`, a new reward that kneels without emptying the gauge; hub `raidStun`). With no pillars left every Charge kills. **The autopilot:** a warning zone (`Threat.warn`) it never ignores, a wider and finer search for a hidden spot, and it stays hidden until the run passes. **Measured** (39 heroes twice, tier 1): level 3 21/78 (27 %, was 22 %), level 4 27/78 (35 %, was 45 %); about 3 Charges blocked a fight and 2.8 pillars standing at the end; the autopilot hides from 93 % of Charges, and most it doesn't were from 10 m or more from any hidden spot once pillars had broken. **So the pillars run out only in long fights, around the enrage at 2:50:** Ash is in the ring about half a fight. To make them the main clock: fewer pillars, a faster Charge, or Ash charging from the rim too (a bigger change: the one on the rim can't be hit). **Checked:** type check, build, server test (new: the stun on both screens, the gauge kept), `_raidAsh` 76 (new Charge rows: the wind-up hurts nobody, in the open it kills, in front of a pillar it kills, behind one it doesn't and the pillar breaks, he stops against it and kneels, a broken pillar saves nobody, a shield doesn't help, a new fight stands all six up), `_raidCheck` 95, `_raidUpgrades` 37. Pictures: `docs/bosses/charge-1` to `charge-3`, `charge-phone`. **Not checked:** a person playing, a real phone, two players online (the second screen breaks the same pillar from the cast; tested only alone).
- **Ash's pillars cut to four, 2026-11-09, committed, pushed and live 2026-11-09 (`7438db2`)** (user, given the choice after six outlasted most fights: "Fewer pillars (4)"). Four pillars on the diagonals at 7.5 m (where the old spires stood), four pips in the bar. **First try, same timing (3.5 s wind-up, every 12 s):** level 3 10/78 (13 %), level 4 14/78 (18 %), 107 of 132 losses to the Charge. The logged Charges showed why: with pillars 90 degrees apart a hero near the rim with Ash beside them can be 12-17 m from any hidden spot, and 11 of 12 such Charges killed. Unfair, not hard. **So:** the wind-up is 4.5 s at tier 1 (about 15 m of running for a person after a moment to see it) and the Charge comes every 14 s he is in the ring (still 5 s stunned, so his other moves keep a slot). **Measured** (39 heroes twice, tier 1): level 3 13/78 (17 %), level 4 21/78 (27 %); about 2.5 Charges blocked a fight and 1.5 pillars standing at the end (2.8 with six), so a slower fight does run out. Harder than six pillars (27 % and 35 %) and than before the pillars (22 % and 45 %). **Checked:** type check, `_raidAsh` 77 (new: four pillars; the positions now come from the first pillar), `_raidCheck` 95, `_raidUpgrades` 37. Pictures redone: `docs/bosses/charge-1` to `charge-3`, `charge-phone`. **Not checked:** a person playing, a real phone, two players online.
- **The Play screen remade as a hero select, 2026-11-09, committed (`f1bf868`, `755ce08`), pushed and live 2026-11-09** (user, with a screenshot of the old screen at 1920x1032: "can u remade this so it will be better"). `src/game/main.ts` (`menuScreen`, `heroShowcase`, `playBar`, `howToFight`), `src/game/game.css` (`.hs-*`). **Left:** the chosen hero on the Heroes page's turning model (the big portrait for Random), name, title, HP and melee or ranged (Pim and Pom: both), the passive and Q W E R as icons; pointing at one or tapping it explains it (range, cooldown), and the slot stays open from hero to hero; a link opens the Heroes page with that hero's row just under the header (checked at 1920 and on the phone, where the header is 134 px). **Right:** the roster. **Bottom:** one bar with Lobbies, Play vs CPU and Find match; while searching, the search and Cancel sit in that bar (no second bar over it; on the phone it wraps to two lines inside the bar). "How to fight" folds away and no longer says every hero has 600 HP. The stat tiles left the Play screen (they are on Profile; W-L is in the header). **On a desktop** it fits the window (checked at 1920x1032, 1600x900 and 1280x720: no page scroll; at 1280x720 the roster scrolls inside itself and keeps its place when a hero is picked). **Stacked** under 860 px with the bar pinned to the bottom; **on a phone** (375x812, touch emulated) a compact card, so the first row of heroes shows above the bar; the explanation is cut to three lines and a tap shows the rest. **Shared:** the hero grid now has even tiles everywhere it is used (vs CPU, Raid, a lobby, a lost round's pick), checked on vs CPU, Raid (all 40 tiles one size) and a lobby; a lost round's pick was not opened. `HeroPreview` now resizes on a height change too. Type check and build pass; no console errors. Not checked: a real phone, a person using it.
- **The CPU duel moved into Play, 2026-11-10, committed (`bf56b3c`), not pushed, not deployed** (user: "lets move the cpu page into play somewhere ttry to figure something out"). The Play screen has two tabs over the roster, Online match and CPU duel (`playMode`, kept in `localStorage` as `play.mode`); the CPU tab shows difficulty and opponent over the hero grid (`cpuOptions`) and the bar's button becomes Fight (`cpuBar`). The vs CPU tab is gone from the header and `cpuScreen` is deleted; `state.screen === 'cpu'` still exists for a player without an account (the same screen, CPU tab only, the online tab leads to the login) and as where a finished CPU fight returns (with an account it is turned into Play in CPU mode in `render`). **Checked** in the browser: a real click on the CPU tab, level and opponent change the button ("Fight Kaia · Hard"), a fight started from it and Leave duel lands back on Play in CPU mode, the online mode's bar (Lobbies, Find match), the screen without an account, phone size (no overflow); type check and build. **Not checked:** the greyed CPU tab while a search or a lobby is on (read in the code only), a real phone.
- **Interface restyle, part 1 (the menu screens), 2026-11-10, committed (`357bbfc`), not pushed, not deployed** (user: "restyle all interfaces we have make it look user friednly and exaiting"). Direction, before and after, and what is left: [ui-restyle.md](../pipeline/designs/ui-restyle.md). `src/game/game.css` is rewritten and `src/game/main.ts` changed: every menu screen on the darkened key art with embers rising; lacquer panels with a gold hairline and corner marks; gold display headings; buttons that lift, press and catch the light; a new screen rises in and the hero tiles deal in; tabs with icons. Login puts the two fights that need no account first. vs CPU and Raid use the Play screen's hero select (and get a small header without an account). On a phone the tabs sit along the bottom and the header is one line. No font file added (a display-serif stack). Sheets in `docs/ui/`. **Checked** in the browser at 1280 and at phone size (375): login, Play, vs CPU (also without an account), Raid, Lobbies, Heroes, Profile; no layout overflow; type check and build. **Not checked:** the motion itself (the browser pane was hidden, so animations stood still in the screenshots), a lobby with two players, the round pick panel, the loading page, a real phone. **Found on the way:** a Python rewrite of `game.css` left Vite serving an empty stylesheet (it read the file mid-write); `touch src/game/game.css` fixed it. **Part 2, not started:** the screens over a fight (hero panel, duel bar, result cards, touch controls, raid HUD and hall), about 80 inline styles in `src/heroMode.ts`, `src/duel.ts`, `src/touch.ts`, `src/raid/`; the shared engine files, so one writer at a time.
- **Hand-over to any computer, 2026-11-10, pushed** (user: "put everything into git hub so taht i can continue elsewhere on diffrent computer and upadte docs"). New: `CLAUDE.md` at the root (the user's rules and the lessons, which until now lived only in this computer's Claude memory, so a session elsewhere starts with them), `docs/SETUP.md` (install, clone, checks, what is not in git and how to make or copy it, deploying, Blender's path), `docs/SHOWCASE.md` (the pictures and clips), a "Start here" table in `docs/README.md`. Two tools that lived only in a temporary folder are in the repo now: `pipeline/tools/frame-sink.mjs` (saves filmed frames for `clip-film.js`) and `pipeline/tools/save-shot.py` (saves a picture a browser call returned). **Checked:** a fresh clone of GitHub `main` into an empty folder installs (`npm ci`), type-checks, builds and passes the server test.
- **News: the change log page, with pictures and clips, 2026-11-10, committed, pushed and live 2026-11-10 (`8b52de2`)** (user: "Make also new page with the change log and fill it out. And also after you are done make some representative photo and small clips"). A News tab in the game's header (the sixth tab on a phone; it fits at 375 px), also open without an account and linked from the login screen ("What's new: ..."). Content in `src/game/changelog.ts`: ten releases from 2026-10-29 to now, written as what a player has, checked against this file (left out: Loser picks, switched off; Ash's six pillars, now four; the hand-built strikes, replaced; the in-fight restyle, not built). The newest release is marked "Coming next" until it is deployed, the newest deployed one "Live now". **Keeping it:** add each change a player can see to the top release while it is `live: false`; on a deploy set `live: true` and the deploy's date (the file's head comment says how). Pictures and clips in `public/news/` (1.5 MB): three clips filmed frame by frame at true speed (`fight.mp4` Big Yoko vs Hank in a real AI duel, 5 s; `attack.mp4` Hank's chop and Oblivion's slice, 6 s; `run.mp4` Sir Whiskers, 2.3 s; H.264, muted, poster pictures, nothing loads until play is pressed) and six pictures. Clip tool: `pipeline/tools/clip-film.js` (`_clip` films a real duel, `_showClip` one hero) with a small local sink for the frames and `ffmpeg`. The standalone Node server now sends `.mp4` as video. **Checked:** type check, build (the files land in `dist/news/`), the page on desktop and at 375 px logged in and out, every picture and clip loads (durations read back), no sideways scroll, no console errors; screenshots `docs/ui/news_desktop.jpg`, `news_phone.jpg`, `news_phone_2.jpg`. **Not checked:** the clips playing on a real phone (Safari wants range requests: the live site's Cloudflare assets do them, the standalone Node server does not); the raid and arena pictures are reused from earlier docs, not new shots.
- **Hero motion replays an animator's clips (KayKit, CC0), 2026-11-10, committed (`941855c` the attacks, `aec3d67` standing, walking and running, and the commit after it), pushed and live 2026-11-10 (`8b52de2`)** (user: "Or just find some free asset for this and replicate it", then "Try it"). Standing, walking, running, every basic attack and four cast styles (`thrust`, `point`, `raise`, `channel`) are clips from the free KayKit Character Animations pack (Kay Lousberg, CC0; four clip files and the licence in `pipeline/assets/kaykit/`), baked by `pipeline/tools/bake-motion.html` to what any humanoid can follow (`src/motion/kaykit.json`, `src/motion/clips.ts`) and replayed on our rig (`HeroFigure.replay`, `Hero.turnBone` / `pointBone`). This replaces the hand-built strikes of `a3be66a` and the hand-built idle and walk. Which clip plays for which hero, how a clip is fitted to the game's attack timing and to each hero's speed, and where the copy leaves the clip on purpose (a two-hander's second hand, a tall staff, the fist guard at 60%, robes): [hero-holds.md](../pipeline/designs/hero-holds.md), "An animator's clips, replayed". **Checked:** `pipeline/tools/motion-check.js` on all 39 heroes: every limb the clip drives is within 3 degrees of the clip through the basic attack, but for the four two-handers' arms, which are moved so both hands stay on the weapon (within 0.13 m); all 39 through walk, idle and seven cast styles with no error; four AI fights with no error; strips of the hand-built casts (`slam`, `burst`, `lunge`, `swing`) over the new stances on Hank, Oblivion, Big Yoko and Zephyr, of an attack with the hero walking off after the hit, of a backpedal and a side-step; sheets beside the pack's own figure (`docs/heroes/motion_kaykit_*.jpg`); type check, build. `follow()` costs about 0.27 ms a frame per hero on the development machine. **Not checked:** a person playing; a close look from the game camera in a real match (the fight film's cells are too small to judge a pose); a phone, where the frame cost matters most; online. **Not done:** hit reactions and deaths from the pack, the cast styles `slam`, `burst`, `lunge`, `swing`, a backpedal and strafes (still the built walk), turning on the spot. **Known:** where the pack's walk and run are mixed (most heroes at their game speed) a foot on the ground still drifts: 37% of the way the hero goes for a long-legged hero at 4 m/s, 10% for a short-legged one (numbers in hero-holds.md).
- **Strikes rebuilt frame by frame against real footage, 2026-11-10, committed (`a3be66a`), not pushed, not deployed** (user: "still; it is not good and revise it agian and lets compare frame by frame with real movment of weapons from pepoles"). Real clips (a slow-motion longsword cut from the side, a man walking with one pole) were cut into frame strips in the browser, and the game filmed at the same moments (`pipeline/tools/motion-strip.js`). Against the real frames the old attack lifted straight arms, snapped back in one frame, had no reach, no lean, no step and no follow-through. Now a weapon's strike runs the real phases (`STRIKES`, `strikeOf` and `carry` in `src/heroFigure.ts`): drawn back to the shoulder, driven to full reach as the hit lands (slow off the mark, fastest at the end), carried through, recovered over 0.42 s; the body turns, leans and steps into it. Four strikes: `cut` (Oblivion, Hank, Pim), `smash` (Brannoc, Bram), `thrust` (Sir Whiskers), `sweep` (Zephyr, Gus); bare hands and claws keep the old swings. A staff swings and leans more while walking. The twins' own attack is read from the kit now (Pim was treated as ranged). Write-up with the sources: [hero-holds.md](../pipeline/designs/hero-holds.md). **Checked:** 16-frame strips of each strike beside the real frames, eight AI fights of 10 s with no error, type check, build. **Not checked:** a person playing; thrust, smash and sweep against clips of their own; casts; online (a remote attack arrives with no wind-up, so only the hit and the recovery play there).
- **Heroes hold their weapons the way people do, 2026-11-10, committed (`04a06a2`), not pushed, not deployed** (user: "lets look at all movment animation for everyonw and try to correct the weapon taht they are holding", then "reserch ho the real human hold the weapons in real life ... and reamke it"). The research, with sources, and the design: [hero-holds.md](../pipeline/designs/hero-holds.md). Before, a weapon did whatever its arm did: staffs swung with the walk, pointed backward on a cast, and every arm hung straight. Now `Hero.measureHeld` reads from each model what each hand holds, and `HeroFigure.carry` holds it by kind: a staff like a walking staff (elbow bent, tip on the ground, planted with the opposite foot), a melee sword in a guard (hilt at the hip, point at the enemy), a wand or mirror up in front, a hammer, greatsword, mallet or long axe in both hands. The weapon hand casts and attacks (mirrored for Kaia, Isolde, Vesper); a held-up weapon is cocked back and brought down. New in `src/effects/weapons/hero.ts`: `held`, `arm`, `reachHand` (two-bone reach), `steadyHand`, `slideItem` (a staff slid down through the fist at load, so a raised hand keeps its foot on the floor). The hero select's turntable (`src/game/heroPreview.ts`) now uses the same figure, at rest. Also toned down three parts that bloomed white in the game (Silvane's mirror, Mum's gloves, Barry's cloud mantle; those three models re-exported). Sheets: `docs/heroes/motion_holds_before.jpg`, `motion_holds_after.jpg`, `motion_holds_closeup.jpg`. **Checked:** all 39 on the pose sheet (idle, walk, thrust cast, basic attack), twelve AI fights of 10 s with no error, the Play screen's turntable, type check, build. **Not checked:** a person playing, each hero from the game camera in a real match, the other cast styles on every hero, a phone, online.
- **All 19 new heroes restyled, 2026-11-10, committed (`e92e193`), not pushed, not deployed** (user: "Yes, all 16", after the three pilots). Each is rebuilt as the mythic version of its job (dark cloth, gold trim, one glow in the kit's colour, a clean face); names, kits and spells are unchanged. The table of all 16 with what is still open on each: [heroes-restyle.md](../pipeline/designs/heroes-restyle.md). Built by three parallel workers into `blender/heroes/restyle_batch1.py`, `2`, `3`; exported with `blender/heroes/export_cli.py` (Blender in the background); the game loads the `_v3` files (`MODELS` in `src/heroes.ts`, the two `model:` lines in `src/kits/twins.ts`); `HERO_BODIES` follows where a build or a tall piece changed. Portraits redrawn, titles changed with the look (for example Hank "the Moss Hewer", Gus "the Temple Keeper", Pim and Pom "the Changeling Twins"), catalog pages, heroes README, `hero-mode.md` and `effects.md` updated. Sheets: `docs/heroes/lineup_39_before.jpg`, `lineup_39_after.jpg`. Tools: `pipeline/tools/hero-sheet.html` on the `sheet-dev` server (port 5175, no hot reload): `_sheet`, `_lineup`, `_size`, `_tris`, `_holds`. **Checked:** each model from the front and the game camera, the 39 lineup, eight short AI fights with no error, type check, build. **Not checked:** a person playing, the game's bloom on each model, a phone, online. **Open, the user's call:** the kit effects that stay cartoon (comic words, the FRAGILE parcel, smiling clouds) and the goofy names.
- **The new heroes restyled to the game's look: three pilots, 2026-11-09, committed (`fac86ba`), not pushed, not deployed** (user, after a sheet of all 39: "the new batch of herous are too funky", then "kinda no in the style of the game let's revise it deppply"). Why they read as another game, the rules and a re-concept for all 19: [heroes-restyle.md](../pipeline/designs/heroes-restyle.md) (the art bible's "mythic and elegant, never cartoon-goofy"; the 19 were modern-job jokes in bright plastic colours). **Built as `_v3` beside the `_v2` models and used in the game:** Barry as the Sky Augur (a storm-slate coat, a cloud mantle, a weathervane staff with a glowing orb), Big Yoko as the Mountain (the same giant dressed like a grand champion: rope belt, paper charms, crimson stole, apron with a glowing crest, plates and guards), Pip as the Wingfoot (capelet, winged circlet and heels, a pack of sealed scrolls with a glowing seal). Classes `WeatherMythic`, `SumoMythic`, `CourierMythic` in `blender/heroes/moba_figures.py`; `export("<theme>_v3")` writes `<theme>_v3.glb`. Their canvas portraits are redrawn and their titles follow the look (names kept); catalog pages, the heroes README, `hero-mode.md` and `effects.md` follow. `HERO_BODIES`: radii kept (same bodies), Barry's height 3.06 for the staff, Pip's 2.36. Sheets: `docs/heroes/lineup_39_before.jpg` (all 39 before), `docs/heroes/restyle_pilots_sheet.jpg` (old and new). **Checked:** front and game-camera renders, AI fights with the camera close (Barry against Pip, Big Yoko against Sefu) with walk, casts and arms following, a vs CPU fight on the game page, no console errors, type check and build. **Not checked:** a person playing, a phone, online. **Next:** the other 16 wait on the user, with two questions in the design note: restyle the kit effects that stay cartoon (comic words, smiling clouds, the FRAGILE parcel), and rename the goofy names.
- **Click walking and A+click refined, 2026-11-09, committed (`d70acee`), not pushed** (user: "lets refine the movement with click and that A+click autoatack"). All in `src/heroMode.ts`, plus one line in the Play screen's "How to fight" and the HUD hint. **Clicks on cover:** the mouse ray met the floor behind a pillar or wall (a 4.5 m pillar hides about 3 m of floor), so a click on one sent the hero round the far side (measured: a click on Sky Ruins' tall pillar at z 4 ordered z -2). Now the ray is walked down each obstacle (`cursorOffCover`): a walk goes where the ray meets the cover and the route stops the hero against it on the side it comes from (front: z 5.4; from behind: z 2.5), and the marker shows where it will stop; spell aims use the foot of the face under the mouse. Same check in Verdant Glade (a tree: the old point 4 m behind it, now the hero stops in front). **A held:** the basic attack's reach shows round the hero, as in League, and the enemy the click would hit gets a ring (red in reach, pale when the hero must walk up first) and the duel outline; the pick is the enemy under the mouse, else the one nearest the cursor (2.2 m), as the click itself now uses. **Attack-move:** picks up the enemy in reach nearest the click (was nearest the hero), and when that enemy goes (down, or untargetable) walks on to the click and picks up the next; before, it stood still. **Left-click on an enemy** attacks it, like right-click (it walked to the floor behind it, under the sword cursor). **A click during a dash or knockback** is kept and carried out on landing (it was dropped). **Checked by scripted clicks in a vs CPU duel with the CPU held still:** each case above with positions read back; right-click and left-click walks on open floor and S unchanged; A-click on the floor with the enemy in reach attacks at once without a step; Marin's Coral Spire aimed at an Ember Caldera pillar's top puts its circle at the pillar's front foot in her colour (not the blocked one); a held right-click dragged across that pillar to the floor beyond follows the cursor and arrives (no give-up); no console errors; type check and build. **Known:** a hero standing behind a pillar whose mouse strays onto it now aims a ground spell at its front foot, out of sight from there (before: the hidden floor on the hero's side); rare. **Not checked:** a person playing it, two enemies at once (the nearest-the-click pick is only exercised with one), touch (taps share the cover fix but were not tried), online.
- **Next in the build order:** friend brackets, then spectating. Before those, a person should play the Raid: nothing in it has been played by anyone.
- **Waiting on the user:** playing the Raid (live since 2026-11-09) and saying how hard it is, the Warden above all now; whether to raise Nyx (reported too strong before her nerf, a person playing her has not been measured) and Pim and Pom, and whether Gus, down to 33 at 39 fights after the goal rule, needs a longer run.
- **Not checked by anyone yet:** a person playing any v5 kit, a real phone, two real people online.

**Kit remake v5 (2026-11-04, user: "All kits should be remade")**
- Design: [kits-v5.md](../pipeline/designs/kits-v5.md), all 20 heroes against the League checklist, with cooldowns and every counterplay
  line checked with the numbers. A second reader recomputed every line against the code; its corrections are in. It replaces kits-v4.md.
- User's decisions: Nyx loses full invisibility; Vex is renamed Vitriol (shown name only); commit after each finished batch without asking.
  Push and deploy still wait for the user. Never commit the Meshy files.
- Each hero keeps look, theme and role. Spell and passive names were checked against League's 865 ability names: no exact match.
- Build order: engine E1-E14, then the five built kits, then Vesper, Brannoc, Sefu, Cantor, Tempo; Isolde, Kaia, Fenna, Auriel, Ada; Sirix,
  Shiori, Opaline, Oblivion, Nyx. Then a full tournament, the catalog refresh and the rename.
- Balance tool: `pipeline/tools/kit-balance.js` and `pipeline/tools/duel-tourney.js`, in the VFX tool page (`vfx-dev` in launch.json).
- Done: the five built kits (Lyra, Vitriol, Marin, Zephyr, Mortis) and these engine pieces: lock cap, own state visible, trait hits,
  channel, recast arming, charm, sealed, grounded, confine ring, victim-side and enemy-cast hooks. How workers build a hero:
  [kit-build-brief.md](../pipeline/designs/kit-build-brief.md).
- Balance so far, 96 fights each against the six old-kit heroes: Vitriol 53%, Lyra 42%, Mortis 29%, Zephyr 17%, Marin 15%. Then a first raise for
  the last three, not re-measured. Those foes still run old kits, so the real tuning is a full tournament once all 20 are in. Do not chase these numbers per batch.
- Notes for later batches: `isBehind`'s default cone is the front 120° (back 240°), so Nyx's "back 120°" needs `cone = 4 * PI / 3`. A pull stops 1.0 m short, so Kaia's
  "within 1 m" must allow equal. Auriel needs a shield that a smaller one does not refresh (`shieldFigure` restarts the clock), and her `shieldMul` 1.3 goes.
- Also done on the way, at the user's request (2026-11-04): easier CPU levels (`CPU_LEVELS`; the kits now balance against a separate `CPU_BALANCE`), a tab
  icon (`public/favicon.svg`), a login background (`public/login-bg.jpg`, made with `pipeline/tools/key-art.js`), a loading page then 3-2-1 and "DUEL!" for both
  CPU and online fights (`src/game/loading.ts`), the eight `_v2` models as the default everywhere (they were behind `?figs=v2`), the Heroes tab as one table of rows, and a
  vs CPU tab when logged in. Hit boxes: a spell no longer hits outside its drawn shape (the old 1.6 m rule only applies to casts with no shape), and each hero has
  a hit size measured from its model (`HERO_BODIES`), which also fixes clicks on tall heroes' heads. Not measured yet: how the easier levels play.
- New heroes: the user asked for all of [new-heroes.md](../pipeline/designs/new-heroes.md) ("Yes make them", then "All"): 19 heroes, each with a kit, effects and a model,
  for 39 in total, after the 20 kits. First write full kits for the 16 still sketched and run their numbers. Build order: Bram and Gerald, Silvane and Hank first, then the
  rest, with the largest (Pim and Pom, Pip) late.
- Server edit waiting on the next deploy: `server/hub.mjs` allows the statuses `charm`, `sealed` and the debuff `grounded`. A deploy also brings the renamed Vitriol.

**League kit research (2026-11-04, user: "research deeply the kits from League of Legends... make docs knowledge", then
"go through all champions... make big docs"; committed `45bb30f`, not pushed)**
- [knowledge/league-kit-design.md](knowledge/league-kit-design.md): why the kits work, how ours compare, a 35-question checklist,
  a ranked list of what to do first, a verdict on each of our 20 heroes. About 12,000 words.
- [knowledge/league-champion-kits.md](knowledge/league-champion-kits.md): all 173 champions, about 55,000 words, with counts across
  the roster. Notes and tags in [knowledge/league-research/](knowledge/league-research/).
- Sources: the two Fandom pages the user named (read in a browser, since Fandom refuses automated reading, and out of date), the
  official wiki for champion pages, Riot's Data Dragon 16.22.1 for checks. About 40 of 173 entries were corrected against Riot's text,
  6 of them with swapped slots. Pages were read through a summarising tool, so small errors can remain.
- Main finding: the counterplay lines of three built kits fail on the numbers, checked in the code: Lyra's Meteor Mark, Mortis's Bone
  Fan, Marin's Moon's Pull. The doc also finds hidden state on 4 of 5 built kits, and few second decisions.
- Not changed: no code or kit design. **To decide (user):** which items of the ranked list to do, before v4 batch 2. Also League has a
  champion named Vex, the same as ours.

**Random pick in the hero grid (2026-11-04, user: "make also icon for random pick at first place"; committed `bc0f830`, pushed, deployed)**
- A Random tile comes first in every hero picker (`src/game/main.ts`), with its own icon: a gold question mark in a ring
  of one dot per hero, in each hero's colour. The CPU screen's random opponent shows the same icon.
- Play card and CPU screen: Random stays chosen and is drawn when the match or fight starts, never the chosen opponent. A
  Rematch keeps the hero drawn. Lobby: drawn at once, never a hero already in the lobby. A toast names a queue or lobby draw.
- Checked in the browser, desktop and 375 px: the real tile, 14 CPU draws (10 different heroes, never the opponent), the
  choice surviving a reload. The Play card and lobby used a fake profile with the server messages captured, not sent.

**Five v4 kits rebalanced for the new walking (2026-11-04, user: "yes do it"; committed `a0832f4`, deployed)**
- Before, 48 fights each against Brannoc, Kaia, Isolde, Sirix, Cantor and Oblivion: Zephyr 71%, Marin 23%, Mortis 48%,
  Vex 50%, Lyra 44%.
- Changes: Zephyr's Gust +25 to +20, Q 42 to 38 (recast 25). Marin's Q 60 to 68, W 55 to 62, basic attack 8 to 10.
- After, 96 fights each (`pipeline/tools/kit-balance.js`, new): Zephyr 51%, Marin 49%, Lyra 47%, Vex 53%, Mortis 54%.
- Wide single matchups remain: wins of 16 against Brannoc, Kaia, Isolde, Sirix, Cantor, Oblivion are Zephyr 2 16 15 6 8 2,
  Marin 1 14 8 8 9 7, Lyra 3 14 13 2 13 0, Vex 3 13 9 6 11 9, Mortis 10 12 3 0 16 11. Brannoc and Oblivion are strong and
  Kaia weak; all three are still on kits from before v4.
- Not rerun after this: the CPU level ladder, the other 15 heroes. Not played by a person.

**Walking and controls like League, hover outline (2026-11-04, user: "do it like league of legends", "make like outline
on enemy hero when u hover mouse over the hero", "retest it multiple times"; committed `e0b96b4`, not pushed, deployed
with `a0832f4`)**
- Sliding (`steer` in `src/obstacles.ts`) rewritten: the part of the push along the edge, never against it; pressing
  straight at cover goes round by the nearer end and keeps that side. The stick's dead zone now stops the hero (it kept
  walking the old way). The CPU no longer dances at corners (`Duel.steer`).
- Like League: hold the right button to keep walking at the cursor; a right-click counts as "on the enemy" only when the
  mouse is on its body (it used to be anything within 2.2 m on the ground); green marker for a walk, red for an attack;
  the body turns very fast instead of snapping. Left click still walks too.
- Hover: a red contour round the enemy hero (`OutlinePass` in `src/runtime.ts`, off unless shown) and a red sword cursor.
  A first try with grown mesh copies left patches inside the figures. Units get the cursor, not the contour.
- Tested: `pipeline/tools/walk-test.js`, new, seven suites over five arenas and five seeds, before-and-after table in
  [mechanics.md](architecture/mechanics.md#walking-round-cover-navts). Real right-clicks and hover in the game page;
  hold, and the touch stick at phone size, with pointer events dispatched in the page (not a finger).
- Ladder after the walking change, 50 fights per level: 0 / 26 / 46 / 68 / 76 %.
- Hero balance moved, since melee heroes now reach their targets, and was rebalanced (entry above).
- Not found: in 2 of 5 AI runs a figure stood inside cover for 22-38 frames of about 70,000. It did not come back in 30
  more fights watching for it; the seven earlier runs had 0-2 frames.
- Not checked: a real phone; two players online; a person playing it.

**Arena events and pathfinding (2026-11-04, user: "make like some effect for arenas like ray-laser" and "fix
pathfinding", then "push it and build it"; committed `ae9e4cb` and pushed; deployed with `a0832f4`)**
- Arena events: every arena has its own timed event (`src/arenas/hazards/`, table in
  [arenas.md](architecture/arenas.md#arena-events-hazards)): the temple's sweeping rays (walls and columns stop them),
  ice rifts, the lava vent and bombs, spore pods, marching lightning. First at 8 s, then every 9-13 s after the last;
  pale zones in their own colour for at least 1.2 s; 35-45 damage, at most a slow; both heroes alike.
- Online: seeded schedule from match and round, on a clock that starts at FIGHT; each client decides its own hero's
  hits and sends the new `hazard` message (server capped at 60, can KO; smoke test passes). **No two-player test yet.**
- Off in AI-vs-AI runs unless `duel.hazardsInRuns`, so `_tourney` and `_ladder` stay comparable. In 20 AI fights with
  them on: 1.1 events per fight, 8 hits (hero 3, opponent 5), no timeouts.
- Pathfinding: `src/nav.ts` plans real routes round cover for clicks, walking into range, attack chases, the CPU and
  summoned units. The stick still walks straight and slides. Same 200 clicked walks before and after: walks with 3+
  sharp turns 81 → 0; clicks on cover that end 0 of 40 → 40 of 40; path length 1.05× → 1.02× a straight line.
  Normal against Normal afterward: 52% over 64 fights, no timeouts. The Hard and Master numbers in mechanics.md were
  measured before routes: spot runs since gave Novice 0 of 12 and Master 8 of 12, not a full ladder.
- Fixed on the way: the Night Temple's see-through floor hid warning zones on its far half, spell zones too (lessons.md).
- Not checked: two players online; a person playing the events; walking on a real phone.

**Play vs CPU with five levels (2026-11-03, user: "add button as play against cpu ... 5 difficulty of cpu";
committed `ebfaebb`, not pushed, not deployed)**
- The game: **Play vs CPU** on the Play card and **Play vs CPU · no account needed** on the login screen open a CPU
  screen: Novice, Easy, Normal, Hard, Master (a tick on beaten levels), your hero, the opponent (random by default),
  Fight. An offline AI duel, one round, Rematch on the card, a Leave button during the fight
  (`src/game/cpu.ts`, `src/game/main.ts`, `game.css`). No server messages; choices and ticks in `localStorage`.
- The levels: `src/cpuLevels.ts`, read by `Duel.cpuLevel` (`src/duel.ts`): walk speed, a pause after casts,
  cooldown factor, aim error, lead, bolt dodge, a new zone dodge, guard chance and R timing. Normal is the AI the kits
  are balanced with (the old constants, no extra rules); the autopilot always plays Normal. The tool has View → CPU
  level. Table and numbers: [mechanics.md](architecture/mechanics.md#cpu-levels).
- Measured against the Normal autopilot (`pipeline/tools/duel-ladder.js`, new): the CPU won 2% / 25% / 52% / 63% /
  85% from Novice to Master (48-80 fights each). Lyra at Normal against her six balance foes: 56% (54% before).
- Hard and Master stayed near 64% on speed, dodge and lead alone; a cooldown factor (Hard ×0.85, Master ×0.8)
  separates them. A fixed long lead missed more than it hit; the lead now follows each spell's own time to land.
- Checked in the browser (game.html, desktop and 375 px): the login button, the CPU screen, a fight on Hard and on
  Master (HUD "Lyra · Hard"), defeat and victory cards, Rematch, the tick after a win, Leave back to the CPU screen,
  the logged-in Play card's three buttons (with a fake profile in the page, nothing sent). tsc clean, no console
  errors. Not checked: a human playing the levels through; the live site.

## State on 2026-10-30 (end of day)
The game ("Arena of Kits") is a 1v1 MOBA-style duel: 20 heroes, each with a role, four spells of its own shapes and a
basic attack, fought in one of five arenas. Everything below is committed on `feat/particle-editor` unless marked.

**Done today (commits, newest first)**
- `4f39f41` Rebalance hero kits for basic attacks: every hero wins 42-57% of AI duels (1,520-fight tournament).
- `68f976c` Give every hero a role and a kit shape of its own (`pipeline/designs/hero-roles.md`, 7 new spell types).
- `63c232d` MOBA basic attacks: right-click attack, A attack-move, S stop; melee swing / ranged homing bolt
  (`src/attacks/`, `docs/architecture/attacks.md`). Off in network duels.
- `cc0ac85` Five duel arenas picked at random (Night Temple, Frostfall Lake, Ember Caldera, Verdant Glade, Sky Ruins;
  `src/arenas/`, `docs/architecture/arenas.md`) and the heavier Oblivion model (v2; the first is `void_v1`).
- `955b850` Smooth online opponent movement, MOBA-slow walking (hero 4 m/s, AI 3.5).
- `68e2d10` Balance pass, `e8e4326` hero wave 5 (Oblivion, Shiori, Tempo).

**Live (deployed 2026-10-30, freeze lifted by the user)**
- `484d7fd` Best-of-3 rounds online + server checks committed, pushed to GitHub `main`
  (https://github.com/Dextonek/ArenaChamp) and deployed to https://arena-of-kits.arenachamp.workers.dev (Worker version
  `adafbe2c-d0b0-4e1e-b72f-ef7fd527ecb3`). Before the deploy: `npm run build` clean, `npm run test:server` passed. After:
  the live page serves the new bundle, no console errors, the game WebSocket opens. The live game now has the five
  arenas, the hero roles, the new Oblivion, smooth movement and the rounds.
- Not committed on purpose: the Meshy experiment (`blender/meshy/`, 35 MB GLB; `docs/heroes/void-meshy*`, `void_meshy_*`).

**Online sync of the mechanics (2026-10-30, `24fec40`, live)**
- Statuses, shields, heals, pulls, skillshots, summons and basic attacks now work in network duels (the victim's
  client decides; new messages `attack`, `heal`, `status`, `shield`, `cast.yaw`, `took_hit.soaked`; see
  `docs/architecture/multiplayer.md#mechanics-online`). Rounds have no time limit any more (user): they end on a KO.
  `npm run test:server` 32/32 (6 new checks); two-player browser test passed (Lyra vs Auriel, Fenna vs Marin).
- Also in `24fec40`: two round-start fixes. The side-0 hero turned upside down in round 2
  (`src/effects/weapons/hero.ts` restored a quaternion; now the Euler angles), and the 3-2-1 counted on frame time
  (`src/duel.ts`, now the wall clock).
- Known gap: each screen simulates its own copy of the summoned units (positions and unit HP can drift).
  Basic attacks on units stay local.
- Pushed to GitHub `main` and deployed (Worker version `d4fee4c5-be7f-4753-8c11-4dab08c03d81`); the live page serves
  `game-DSwok-2F.js`, no console errors, the game WebSocket opens.

**Hero identity layer (2026-10-30, committed c7f2039, deployed 2026-11-01)**
- Every hero has a passive (new passive slot left of Q), a twist (own resource bar, hold-to-charge, free recast,
  ammo charges or stacks on the enemy), its own basic attack look, range and speed, its own walk speed, and one spell
  with a buff or debuff. New buffs / debuffs: haste, might, armor, vulnerable, weaken. Engine and rules:
  `docs/architecture/traits.md`; design and as-built deviations: `pipeline/designs/hero-identity.md`.
- New VFX (user: "make new ones"): buff / debuff looks on the hero models (`src/effects/parts/buffs.ts`), stack pips
  and proc bursts (`src/traits/fx.ts`), 16 missile and 6 swing looks for basic attacks (`src/attacks/fx.ts`); sheet
  `docs/traits/attack-looks_sheet.jpg`.
- Code: `src/traits/` (types, runtime, fx, index, one file per hero), hooks in `src/duel.ts` (`resolve`, `setupTraits`),
  `src/heroMode.ts` (passive slot, hold / recast / ammo), `src/arena.ts` (`hitMod`, `applyBuff`, `shieldScale`),
  `src/effects/status.ts` (buffs). 18 of the 20 trait files were written by three worker agents, then registered and
  balanced here.
- Online: casts and attacks carry `mods`; new messages `buff`, `stacks`, `spend`, `move.r`; spell hits capped at 400.
  Two-player test passed (Nyx vs Vex: power with might, toxin stacks decided on the
  victim's screen and relayed, combo points counted once per confirmed hit, the ultimate at power 1.3).
- Balance: six tournament rounds (about 5,200 AI fights, no errors, no timeouts). Last full run (1,140 fights, after the
  review fixes) out of 114 each: Kaia 70, Opaline 69, Lyra 64, Sirix 64, Nyx 62, Cantor 58, Isolde 55, Mortis 53,
  Shiori 53, Vesper 53, Brannoc 52, Marin 51, Sefu 51, Oblivion 47, Auriel 47, Ada 46, Fenna 43, Zephyr 42; Vex (91, a
  bug in her once-per-cast guard) and Tempo (69) were fixed after and re-checked against everyone: Vex 33/76, Tempo
  40/76. So every hero is about 37-61%. Fights average 21 s (were 29 s).
- Review fixes (advisor, 2026-10-30): a hook that replaced `hit.opts` lost its change (Sirix's slow); the server's
  0.8 s slot gap and 10 s R gap dropped Lyra's ammo and Oblivion's recast online (now 0.35 s, plus one free second R
  within 4 s); once-per-cast rules now key on a cast id (`TraitHit.cast`), not `afterCast` (Vex online); the player's
  summons now carry the cast's power (Mortis, Ada); Fenna's regen heals in chunks; trait clocks stop while the hero is
  locked. `npm run test:server` 38/38.
- Client and server change together: deploy both.

**Kit uniqueness pass (2026-10-31, committed c7f2039, deployed 2026-11-01)**
- Review and as-built notes: `pipeline/designs/kit-uniqueness.md` (all three batches done; C won over B for Isolde E
  and Oblivion E).
- Fewer copies: 5 of the 9 shield Es lost their shield; no more bounce Qs (Lyra, Cantor, Ada); Cantor and Fenna Rs no
  longer stun / root; Oblivion Q pulls, Sirix Q swipes twice, Zephyr E dashes forward through the enemy; Brannoc's Q is
  "Slag Flick"; four "every Nth hit" counters removed.
- New mechanics: Isolde's ice block (1.5 s, nothing lands, she can't act), Oblivion's void maw (swallows the next enemy
  spell within 2 s), Cantor's encore (3 s of 1 s cooldowns after Crescendo), Shiori's ink (the only mana hero), Ada's
  turret Overclock, Sirix's damage per living wasp, Ada's sticking rivet, Cantor's echo beat.
- New VFX (worker agents): ice block, void maw shell, encore aura, sticky rivet, echo ring, forward wind dash, second
  Sirix swipe. Ice block toned down under bloom by hand. Sheets `docs/traits/newfx_sheet.jpg` (ice block there is the rejected bright one) and `docs/traits/iceblock_sheet.jpg` (the fixed one).
- Engine: `TraitHit.blocked` (a victim's passive swallows a hit), `TraitView.units()` and `hold()`; AI holds spells
  into an ice block and only baits Q into a maw (`Duel.ward`); basic-attack families (fast / standard / long).
- Online: `took_hit` / `peer_hit` carry `blocked` (no HP taken, attacker's passives don't count it).
  `npm run test:server` 39/39. Two-player test (local, test accounts in git-ignored `server/data/`): ice block and void
  maw both swallowed real hits and showed BLOCKED on the attacker's screen.
- Balance: six tournament rounds (about 5,700 fights, no timeouts). Last 1,140-fight run: 34-65% (Ada 65 highest,
  Nyx 34 lowest; runs of 760 swing about +-10 points per hero). Fights average 20 s.
- Isolde's ice block lock is a floor under the spell's cast root and ends at the shatter (free at 1.52 s, checked).
- Not checked: in the online test Isolde's Rime Spear did not register on Oblivion, but only after I had moved him by
  script (screens out of sync); offline it hits at 2.7 m and 7 m. Cantor's echo beat online not tested.

**Kit identity v2 design (2026-11-01, design only, nothing built)**
- `pipeline/designs/kit-identity-v2.md`: every hero gets one owned mechanic; passives, twists and every slot's
  shape plus rider differ across all 20. `python pipeline/tools/check-kit-v2.py` checks the tables (7 of 7 ok).
- Build in 5 batches (trait only → spell logic → 4 new debuffs → cleanse / leash → burrow, stealth, mirror with net
  work), a tournament after each. Waiting on the user: build it, and whether batch 5 is in.

**Deployed again (2026-11-02, at the user's request "Deploy yes"; nothing committed or pushed to git)**
- `npm run cf:deploy`, worker version 78e57f31-b6d5-47de-9a4f-4a2a4936d5cb. The live `/game` serves the same
  bundle hashes as `dist/` (main-zonWtTYw.js).
- Contents: all five remade arenas (cover, backdrops, breakable temple walls) for every player; the heroes still
  only behind `/game?figs=v2c` or `?figs=v2`.
- Not verified live, because the game needs a login. Phone performance and a two-player match with breakable walls
  are untested.
- Open risk: there is no game-version check in matchmaking, so a player who doesn't reload can be matched against
  the new build and see different cover.

**Arena remake, done (2026-11-02, committed `0ed55d1`, deployed 78e57f31): user asked to "rearrange the arenas and all the objects in arena, make them high quality"**
- Probe first: Night Temple only, both the new layout and high-quality props, then a before/after sheet for the
  user's OK. The other four arenas wait for that OK.
- Style rules:
  - Cover props get the hero pipeline: Blender `kit` shapes, `sculpt.fuse`, `sculpt.paint`; one meshopt GLB per arena
    (`public/models/arenas/<id>_props.glb`), loaded in `build()`, cached per arena, and drawn with `InstancedMesh`
    for repeats.
  - Budget: cover props about 40–60k triangles per arena.
  - Floor, backdrop silhouettes and particles stay procedural.
  - Prop footprints match the capsules: pillar base radius ≥ `o.r`, wall depth = 2·`o.r`.
  - Floors stay in the `0x15131a` luminance band. Camera rule for the backdrop. Cover on the z axis stays low (the
    gameplay camera looks along it).
  - At most ~60 draw calls; `dispose()` frees the loaded props too.
- Layout rules (docs/architecture/arenas.md):
  - point-symmetric about (0, 7); starts (0, 1) and (0, 13) clear for 3 m;
  - nothing within 1.5 m of the rim; gaps ≥ 2 m; pillar r ≤ 1.0, wall half-thickness ≤ 0.4.
  - Every new layout is checked by a validator script (scratchpad `layout_check.py`; it also passes the old layout).
- Night Temple done (probe):
  - New layout `TEMPLE_OBSTACLES` in `src/arenas/temple.ts`: a low sun altar in the middle (r 1.0, 1.45 m), four
    angled screen walls round it, six columns at the sides. It replaces `DUEL_OBSTACLES` for the temple.
  - Props: `blender/arenas/temple_props.py` → `public/models/arenas/temple_props.glb` (392 KB): column 6.2k
    triangles, wall module 5.9k, altar 6.0k, brazier 1.6k. 75k triangles in the arena (over the 60k target), 18
    instanced draw calls.
  - In three.js the stone is darkened (×0.58) and the gold and altar glow toned down.
  - Checked in game: before/after sheet `docs/arenas/temple_remake.jpg`; an AI duel on it ran to a KO.
  - Not deployed. The user then said "you do it all": the other four follow, one helper at a time (Blender is shared).
- Frostfall Lake done:
  - `FROST_OBSTACLES`: a low frozen boulder in the middle, four ice spires, four snow drifts.
  - Props: `blender/arenas/frost_props.py` → `frost_props.glb` (305 KB), 30.7k triangles placed, 15 draw calls.
  - Sheet `docs/arenas/frost_remake.jpg`; the AI duel ran to a KO.
  - Small open points: a spire's fallen shard can touch hero feet; the drift snow is a little grey.
- Ember Caldera done:
  - `CALDERA_OBSTACLES`: the centre lava vent stays open; low obsidian ridges beside the middle lane; tall and
    snapped basalt clusters; bladed ridges on the wings.
  - Props: `blender/arenas/caldera_props.py` → `caldera_props.glb` (190 KB), 15k triangles placed.
  - Sheet `docs/arenas/caldera_remake.jpg`; the AI duel ran to a KO.
  - Open points: the glow cracks barely show; the cover reads smaller than before.
- Verdant Glade done, cover and backdrop:
  - `GLADE_OBSTACLES`: a fallen log across the middle (1.1 m), giant stumps, rune stones, mushroom clusters, and
    fallen trunks with root plates.
  - Props: `blender/arenas/glade_props.py` → `glade_props.glb` (923 KB, 52.9k triangles placed) and
    `glade_backdrop.glb` (154 KB, about 79k triangles of trees, bushes, ferns, rocks and rim stones).
  - Unique placements are merged into one mesh per material: 9 draw calls for all props.
  - The old trees broke the camera rule; the new ones don't.
  - Sheet `docs/arenas/glade_remake.jpg`; the AI duel ran to a KO.
  - Open points: the moss is flat up close; the GLB is the heaviest so far.
- Sky Ruins done, cover and backdrop:
  - `SKYRUINS_OBSTACLES`: low drum stacks on the cross axis, low balustrades off the starts, tall intact and
    broken columns, and broken arch bases on the wings.
  - Props: `blender/arenas/skyruins_props.py` → `skyruins_props.glb` (843 KB, about 37k triangles placed) and
    `skyruins_backdrop.glb` (361 KB, about 34k triangles: islands, the far arch, edge balustrades, rocks).
  - 39 draw calls. Sheet `docs/arenas/skyruins_remake.jpg`; the AI duel ran to a KO.
  - Open point: the marble reads pale (×0.36).
- Night Temple backdrop done:
  - `blender/arenas/temple_backdrop.py` → `temple_backdrop.glb` (367 KB, about 51.7k triangles placed): two ruined
    gates, colonnades with architraves, guardian statues, obelisks, banner poles, stair fragments, drums, rubble;
    instanced banners with a wind ripple.
  - 47 drawables. Sheet `docs/arenas/temple_backdrop.jpg`.
  - The camera rule is now checked when the backdrop loads (it logs an error and leaves the backdrop out).
  - temple_backdrop.py imports its shape helpers from skyruins_props.py.
- Frostfall Lake backdrop done:
  - `blender/arenas/frost_backdrop.py` → `frost_backdrop.glb` (209 KB, 72.5k triangles placed): shore ice plates and
    pressure ridges, snow-capped boulders, scrub and snow-laden pines, frozen dead trees, far peaks.
  - 46 drawables. Sheet `docs/arenas/frost_backdrop.jpg`.
  - frost.ts now tunes each material once (the old per-mesh factors written as `x ** 5`, the same look).
- Ember Caldera backdrop done:
  - `blender/arenas/caldera_backdrop.py` → `caldera_backdrop.glb` (293 KB, 75.5k triangles): an obsidian rim lip,
    prism clusters, boulders, vents, lava-crusted spires, and crater-wall segments with thin lava falls.
  - 38 drawables. Sheet `docs/arenas/caldera_backdrop.jpg`.
  - The `OBSTACLES is not defined` console entry was stale history from a mid-edit hot reload; the browser pane keeps
    console entries across navigations. It is not a real error.
- All arenas done (2026-11-02). Final check:
  - `npm run build` passes.
  - A fresh load of all five arenas shows no errors; drawables are temple 46, frost 46, caldera 38, glade 22, sky
    ruins 25.
  - Overview sheet: `docs/arenas/arenas_remake_all.jpg`. Arena GLBs total 4.2 MB.
  - Not deployed. Breakable walls are on the temple only, and untested in a live two-player match.
- Material tuning: GLTFLoader shares one material between props that use it. temple.ts now tunes each material
  once, with the same resulting look. frost.ts was fixed the same way in its backdrop pass.
- Backdrops too (user, 2026-11-02: "remake all the outside props and backgrounds of the arena"):
  - Each arena's surroundings (outside radius 12) get the same Blender sculpt-and-paint treatment, instanced.
  - Budget: backdrop ≤ 80k triangles extra; the whole arena ≤ 60 draw calls.
  - Camera rule: anything taller than 2 m is > 26 m from the centre or |x| > 12.
  - Order: Glade (added to its running helper), Sky Ruins (cover and backdrop together), then backdrop passes for
    Temple, Frost and Caldera, one at a time.
- Breakable walls (user idea, approved: "Do it"), prototype on Night Temple:
  - `ArenaDef.breakable`, `ArenaScene.wallState`; `Duel.blastWalls`, `resetWalls` and `playerBlast` in duel.ts.
  - Walls take 3 hits; an ultimate counts as 2. Area spells hit walls within their radius, line spells walls on
    their path; single-target spells never hit walls.
  - A broken wall leaves `arena.obstacles` (a per-round copy), so heroes walk and see through it. Walls stand again
    each round.
  - Online: both screens run it from the cast message (`peerCast` uses the sender's position and aim point, also
    for spells aimed at the hero), no server change.
  - Temple: whole, cracked (`WallCracked`) and rubble (`WallRubble`) props in temple_props.glb (now 565 KB), plus
    flying stone chunks that stay on the floor until the round ends.
  - Gotcha: an instanced mesh that starts hidden (zero-scale matrices) gets culled forever; the wall sets and
    chunks use `frustumCulled = false`.
  - Tuning: `WALL_HP` 5; an area spell hits a wall inside 60 % of its radius (`WALL_BLAST_REACH`).
  - AI duels on the temple: the first wall falls 7–13 s into a round of 16–25 s, and most walls end the round
    damaged.
  - Clip: `docs/arenas/temple_breakable_wall.mp4` (440 KB, git-ignored).
  - Not tested in a real two-player online match yet.

**Deployed the working tree to Cloudflare (2026-11-02, at the user's request; nothing committed or pushed)**
- `npm run cf:deploy`, worker version 79de928c-0b0a-442e-8008-fc223f0b1331. This lifts the deploy freeze for this
  build only.
- New heroes: https://arena-of-kits.arenachamp.workers.dev/game?figs=v2c (concept Brannoc and Kaia) or `?figs=v2`.
  Use the `/game` address: the redirect from `/` drops the query.
- Default play, without `?figs`, still uses the old models. Not checked live, because the live game needs a login.

**Kit shapes v3 design (2026-11-03, design only, nothing built, waiting on the user)**
- The user: kits feel the same (one skillshot, then circles), ultimates are mostly big circles. Counted from the
  built kits: W is a circle on 13 of 20 heroes, R a big circle on 16 of 20; Q is already varied.
- `pipeline/designs/kit-shapes-v3.md`: 16 new ultimates (rewind, charged line, terrain wall, curving stroke, charge
  and wall slam, mark and recast, cheat death, spell steal, ...), 4 new Ws, 4 Qs turned into skillshots, 2 new Es,
  18 engine pieces with cost, and a build order: 5 engine pieces, then a play-test of Tempo, Kaia, Isolde, Shiori
  and Brannoc before the other 15. Keeps kit-identity-v2's passives; its slot shapes are replaced.
- Second pass the same day (user: "remade more and make it"): circle Ws 13 → 4, self-burst Es 8 → 3; 16 Rs, 8 Ws,
  7 Es new, 4 Qs become skillshots. v2's passives are not part of it (not answered).
- **Build in progress (2026-11-03), batch 1 of about 4:**
  1. Engine pieces (one worker, sole writer of traits/heroMode/touch/arena/obstacles/projectile/duel): per-slot
     hold and recast, trait history plus `moveTo` with online snap, temporary obstacles, curving projectile with
     an arc aim, a carry and wall-slam sweep, and a skillshot hook. Running.
  2. Then the five play-test heroes in parallel, per-hero files only: Tempo plus Kaia, Isolde plus Brannoc,
     Shiori. Their registry lines and AI rules come back to me to add.
  3. Then a browser pass and AI-vs-AI duels per hero (slot R actually cast), then batches 2 to 4 (the other 15).
  - Resume: read `pipeline/designs/kit-shapes-v3.md`, then `git diff --stat`, to see which pieces landed.
- **Batch 1 done (2026-11-03, committed `af47bbe`, not deployed, not tested online):**
  - Engine pieces built (APIs in docs/architecture/traits.md, hero-mode.md, targeting-and-arena.md,
    multiplayer.md); `server/hub.mjs` relays `cast.bend`. Projectile hooks were broken (pull measured from the bolt,
    so 0 m) and are fixed. `CastContext.obstacles()` added for sweeps.
  - New spells: Tempo Unwind (R) and Quickstep (E, 2 charges); Kaia Thunderlance (R, hold 1.5 s) and Ball Lightning
    (W, recast to blink); Isolde Glacier Wall (R); Brannoc Slag Flick (Q skillshot) and Forge Charge (R, wall slam);
    Shiori Final Calligraphy (R, curving) and Ink Double (W). The 9 replaced effect files are deleted (git rm).
  - Checked in the browser: all 9 cast in a duel (sheet `docs/heroes/kits_v3_batch1_sheet.jpg`); Thunderlance's
    lightning drew black only (quad buffer full, outline layer first), fixed with a bigger buffer. AI-vs-AI: every
    hero casts all four slots; 12 duels each vs Lyra, Zephyr, Vex, Auriel, Sirix, Mortis: Tempo 7, Kaia 6, Isolde 6,
    Brannoc 6, Shiori 5 wins. No console errors.
  - Not checked: a two-player online match with the new spells, phone controls for hold and arc aim.
  - Next: batches 2 to 4 (the other 15 heroes, same pattern: per-hero workers, then registry, browser, AI duels).
- **Batch 2 done (2026-11-03, committed `af47bbe`, not deployed, not tested online):**
  - Vesper's kit moved out of `src/heroes.ts` into `src/kits/blood.ts` (like every other kit).
  - New spells: Vesper Hemolance (Q, now a line skillshot), Blood Step (W, 5 m blink plus a thorn strip) and
    Blood Bond (R, mark, recast pops 60 plus 50% of the damage dealt since); Nyx Shadow Swap (W, dagger, recast swaps
    to it) and Shadow Mark (R, 2 s later she strikes from behind for 80 plus 30%); Vex Volatile Leap (E, blast and a
    5 m jump back) and Elixir of Unmaking (R, 5 s of Q at 0.4 s with double toxin and +20% damage); Fenna Seed of
    Rebirth (R, cheat death to +35%); Marin Tide Whip (Q, hook pulls 3.5 m) and Bubble Prison (W, knock-up plus a
    2 m drift). The 10 replaced effect files are deleted (git rm).
  - New AI flag `HeroSpell.save`: the AI casts it when its own HP is under 45% (Seed of Rebirth). Before it, Fenna
    never cast her R.
  - Balance: 24-36 AI duels each against Lyra, Zephyr, Auriel, Sirix, Mortis and Ada. Wins: Vesper 39%, Vex about
    46%, Nyx 42%, Fenna 54%, Marin 46%. To get there: Vesper HP 620 → 700, HP cost 4-8% → 2.5-6%, Hemolance
    42 → 50; Vex spell penalty 15% → 12%, Leap 26 → 40, Elixir gives might; Nyx dagger 45 → 35, mark 110 → 80.
    No console errors. Sheet: `docs/heroes/kits_v3_batch2_sheet.jpg`.
  - Known: Blood Bond and Nyx's dagger behave differently online (the other screen pops a flat 90; the swap aims at
    full range when that screen cannot see the hit). Vex's E and R icons are still the old drawings.
  - Next: batch 3 (five more of: Lyra, Sefu, Auriel, Zephyr, Mortis, Ada, Sirix, Cantor, Opaline, Oblivion).
- **Batch 3 done (2026-11-03, committed `af47bbe`, not deployed, not tested online):**
  - New spells (replaced files deleted with git rm):
    - Sefu: Sand Lash (Q, line skillshot, root), Burrow (E, 7 m tunnel, untouchable 1.1 s), Dune Surge (R, wave carries
      the enemy 12 m, root).
    - Auriel: Radiant Parry (E, 0.6 s stance; the first hit is blocked and the enemy stunned 0.6 s), Dawn Descent (R,
      12 m leap, untouchable in the air, 2.5 m landing stun, shield 40).
    - Zephyr: Wind Barrier (E, a 5 m wall that destroys the enemy's bolts for 3 s), Gale Cyclone (R, a 2.5 m cyclone
      that moves with him for 4 s).
    - Mortis: Bone Colossus (R, one giant skeleton: 280 HP, 28 per hit, 8 s).
    - Ada: Mag Rail (R, rails from her and from each live turret, crossing on the target).
  - Look-only refresh of the spells Sefu and Auriel keep: Quicksand (a striped sand cobra rears out), Radiant Spear
    (a feather-plate spear), Aegis Wall (kite shields with sun emblems).
  - Engine:
    - Bolt walls: `ProjectileSystem.wall`, `CastContext.boltWall`.
    - `contextFor` now has a default `displace` that moves arena figures, so an AI Auriel visibly leaps.
    - Two new AI flags, `HeroSpell.parry` and `HeroSpell.barrier`. The AI casts them only when a bolt is due or the
      enemy's attack winds up, before it would sidestep, and only on a 60% roll per threat.
    - A dash-flagged ultimate may now be cast inside Q range.
  - Checked: tsc clean, no console errors, every new spell cast and seen in a duel (sheets in the scratchpad), every
    hero casts all four slots.
  - AI duels (24 each against Lyra, Vex, Sirix, Cantor, Opaline and Oblivion), last pass:
    - Sefu 50% and Auriel 62%, after buffs to Sefu and nerfs to Auriel.
    - Mortis 33%: the colossus was cut from 360 HP / 34 per hit / 9.5 s, when he won 75%. It overshot.
    - Zephyr 33%; Ada 46%.
    - Not balanced further, because the user asked for a fresh redesign of every kit next (see below).
- **Sefu and Auriel models in the current style (2026-11-03, committed `af47bbe`, `?figs=v2`):**
  - Classes `Sand` and `Dawn` in `blender/heroes/moba_figures.py`.
  - New helpers: `arc_shell` (a curved band open at the front) and `band` (a low-resolution decorative ring).
  - Exports: `sand_v2.glb` (34.9k triangles, 452 KB) and `dawn_v2.glb` (37.8k, 499 KB). Both are in `MODELS_V2`.
  - Sefu: a striped gold-and-turquoise nemes flaring past his shoulders like a sphinx headdress, a rearing cobra on
    the brow, a jewelled collar, a pleated kilt with a royal apron, gold greaves and bracers, a crook taller than he
    is.
  - Auriel: raised wings (a gold arm and nine feather plates each), a winged circlet, a golden braid, ivory plate, a
    light sword and a big kite shield with a sun.
  - Her first ivory was near-white and bloomed over the whole figure in the game, so the colours are now mid-value.
    Isolde's white skirt shows the same bloom, not fixed.
- **The VFX tool and the game are separate apps (2026-11-03, committed `c17cfc2`, not pushed, not deployed):**
  - The user asked to separate them.
  - Before, `game.html` ran the tool's `src/main.ts` with its panel hidden and shipped all of it.
  - **`src/runtime.ts`** (`createRuntime({ modules, background })`) is the shared scene: renderer, sky, post chain,
    effect slots, arena, hero mode, duel, loop.
  - **`src/tool/`** is the VFX tool (`index.html`): `tool/main.ts` with the panel, particle editor, play mode and
    `window.vfx`, plus `tool/player.ts` (dodge dummy) and `tool/hotbar.ts`. It plugs into `runtime.hooks`.
  - **`src/game/main.ts`** builds its own runtime with only `targetedModules` and keeps stepping in a hidden tab. Its
    console handle is `game.api`.
  - The `data-mode="game"` flag is gone.
  - Run with `npm run tool` or `npm run game`.
  - Build: `game.html` loads `game-*.js` (21 KB) and `runtime-*.js` (3.19 MB). Neither has lil-gui or editor strings.
    Before, the game loaded a 3.7 MB chunk with the whole tool.
  - Checked in the browser:
    - **The tool:** all `vfx` members, a spell and a set-piece self-test, particles, play mode with the hotbar, three
      AI duels with every slot cast.
    - **The game:** the login screen, 20 kits, 162 spell slots, an offline AI duel via `game.api`.
    - No console errors.
  - Docs point at `runtime.ts`, `tool/` or `game/` instead of `main.ts` (architecture overview: "Two apps, one
    runtime").
  - Deploy is unchanged (the worker still sends `/` to `game.html`; the tool stays at `/index.html`).
- **Next: a fresh design of all 20 kits** (user, 2026-11-03: forget the current kits; new ideas for every hero, more
  targeted spells, dashes, pulls and buffs, passives that fit the new kits). Design first, for the user's approval,
  then build in batches.
  - Design: [pipeline/designs/kits-v4.md](../pipeline/designs/kits-v4.md). It holds:
    - all 20 kits and passives;
    - 15 engine pieces with costs;
    - a low-engine opener: Lyra, Vex, Marin, Mortis, Zephyr;
    - six questions for the user.
  - Waiting on the user:
    - answers to those six questions;
    - whether to commit batches 1–3 and the two models first, which is recommended (v4 rewrites every kit again).
  - Nothing of v4 is built.
  - **User, 2026-11-03: "U decide make it as best as you can".** The six questions are answered with the
    recommendations:
    1. Keep the names, looks, themes and roles.
    2. Targeted spells need line of sight.
    3. Keep stealth, built last.
    4. Two transforms are fine.
    5. Keep the beat (window ±0.25 s; the AI casts in tune 70% of the time).
    6. Start with the low-engine opener.
- **v4 opener build log (2026-11-03, committed `0a0279a`; on top of the separation commit `c17cfc2`): Lyra, Vex,
  Marin, Mortis, Zephyr.**
  - Running together:
    - an engine worker, the only writer of `traits/types.ts`, `traits/runtime.ts`, `attacks/*`, `heroMode.ts`,
      `duel.ts`, `summon.ts`, `targeting.ts`, `arena.ts`. It builds:
      - basic-attack reach and echo hooks, and `TraitView.resetAttack`;
      - `TraitView.summon`;
      - death spots (`TraitView.deathSpots`, `CastContext.deathSpots`);
      - line of sight for targeted spells in hero mode;
    - the Vex worker (alchemy kit, trait, new effects);
    - the Marin worker (tide).
  - Waiting on the engine worker's report with the exact signatures: Lyra (astral), Mortis (bone), Zephyr (sky).
  - Then the lead (me):
    - registry swaps and git rm of each hero's old effect files;
    - AI rules;
    - a browser check of every spell;
    - AI duels, 40–60% wins;
    - a sheet;
    - STATUS.
  - Resume: read `pipeline/designs/kits-v4.md`, then `git status`, to see which kits and engine pieces have landed.
  - **Update (later on 2026-11-03):**
    - The engine pieces are done:
      - `Trait.attackReach` and `attackEcho`, `TraitView.resetAttack`, `TraitView.summon`, `TraitView.deathSpots`;
      - `CastContext.deathSpots`, `DeathSpot` in `summon.ts`;
      - line of sight checked in `castNow`.
    - All five kits are built, registered and their old effect files removed (git rm):
      - Lyra: starfallArrow, twinStars, pinningArrow, meteorMark.
      - Vex: toxinDart, fireVial, acidSplash, homunculus.
      - Marin: waveDisc, coralSpire, mistForm, moonPull.
      - Mortis: boneFan, raiseDead, boneArmour, graveGrasp.
      - Zephyr: crosswind, skyward, featherStep, skyRend.
    - The duel AI: a `parry` spell that is also a `dash` (Zephyr's Feather Step) still closes gaps.
    - Tournament (24 each against Brannoc, Kaia, Isolde, Sirix, Cantor, Oblivion):
      - first: Lyra 29%, Vex 25%, Marin 0%, Mortis 12%, Zephyr 21%. The damage was far too low (Marin 13/s, Mortis 19/s; the old kits deal 28-39/s).
      - after a damage pass: Lyra 71%, Vex 58%, Marin 12%, Mortis 83%, Zephyr 71%.
    - Pass 2 is running: Lyra, Mortis and Zephyr trimmed about halfway. Marin gets more damage, a wider disc, +60 HP and a fix for her Mist Form splash, which never hit.
    - Then: re-run the tournament, clean per-spell sheets, STATUS.
- **v4 opener done (2026-11-03, committed `0a0279a`, not pushed, not deployed, not tested online): Lyra, Vex, Marin, Mortis, Zephyr.**
  - Balance passes 2-4, final numbers in each hero's `pipeline/designs/kit-<theme>.md`:
    - Marin's Mist Form became a 6 m water dash with a 40 splash where she reforms (`dash` + `parry`). Her old
      splash never hit, because the AI keeps 4-6 m away.
    - Marin HP 620 → 670.
  - Last tournament, 24 duels each against Brannoc, Kaia, Isolde, Sirix, Cantor and Oblivion: Lyra 54%, Zephyr 54%,
    Vex 58%.
  - Over 72 duels: Mortis 61%; Marin 37.5% before her final +20 HP, never beating Brannoc. The new HP is not re-run.
  - The noise at 24 duels is about ±10%: Marin read 71% and then 37.5% after a small trim.
  - Sheets: `docs/heroes/kits_v4/<hero>_v4_sheet.jpg`, the four spells of each against a frozen opponent. All 20
    cast and play.
  - Line of sight: targeted spells refuse an unseen target. The sheet run hit this in the frost and temple arenas;
    that is intended.
  - No console errors; tsc clean.
  - Known:
    - Online: trait summons (Mortis's fifth-attack skeleton) are local only, and the attack echo (Lyra's second
      arrow) folds into one hit.
    - The effect headers of some spells still quote first-pass numbers in comments.
    - The bolt-wall engine and the `barrier` flag are unused now that Zephyr's Wind Barrier is gone.
    - The hero catalog (`docs/catalog/heroes/`, `docs/catalog/effects.md`) and the hero table in
      `docs/architecture/hero-mode.md` still list kits from before v3 (batches 1-3 never reached them either).
      Refresh them once all 20 v4 kits are in, not per batch.
  - Next: the other 15 heroes in three batches (kits-v4.md build order), each led by its engine pieces; Nyx's stealth
    last.

**Two duel bugs fixed (2026-11-03, committed `af47bbe`, not deployed)**
- The last match's spell (often an ult) showed at the start of the next one, mostly after a forfeit or a reload:
  turning hero mode on replayed the spell that was cast last. `clearEffects()` (now in `src/runtime.ts`) ends every spell
  on screen when hero mode turns on or off and at every duel round (`DuelHost.clearEffects`, called from
  `Duel.setup` / `stop`); switching modes no longer replays anything. Checked in the browser: Vesper's ult cast, the
  duel left mid-cast, a new duel started: no effect visible; recasting it still works.
- Heroes stuck at gaps between obstacles: `steer` in `src/obstacles.ts` turned for every obstacle within 1.2 m, so
  the two sides of a gap turned the hero back and forth. It now turns only for the nearest obstacle the straight walk
  would hit, looking no further than the walk's goal. Every gap is at least 2.0 m (body 1.0). A walk-through test
  of every gap in all five arenas: 140 of 184 walks passed before, 184 of 184 now.

**The concept look chosen; all six v2 heroes rebuilt in it (2026-11-02, committed `0ed55d1`)**
- The user picked the concept shapes ("the new look"). Brannoc and Kaia's concept builds are now the regular v2
  files (`forge_v2.glb`, `storm_v2.glb`; the `_c` files are gone). `moba_figures.FIGURES["forge"]` and `["storm"]`
  build the concept classes; `forge_a` and `storm_a` still build the earlier shapes.
- `src/heroes.ts`: `?figs=v2` shows all six; `?figs=v2c` is kept as an alias so the old link still works.
- Vesper, Isolde, Zephyr and Oblivion rebuilt in the concept style with the sculpted finish (`SCULPT`, `FUSE`, `WRAP`,
  `PAINT` on `Blood`, `Frost`, `Sky`, `Void`; they had no sculpt pass before). One signature shape each:
  - Vesper: bigger head and eyes, the blade fan 1.5× (a crimson V), a wider skirt, a long scepter with a big ruby in a
    gold claw. 33.6k triangles, 430 KB.
  - Isolde: bigger head and eyes, the shard halo 1.5× wide, an ice tiara instead of the bun, a spear taller than she
    is with a crystal head; ice glow lowered to 0.45 so the halo does not bloom over her face. 35.3k, 454 KB.
  - Zephyr: bigger head, sharp eyes, hair swept back in big blades, the scarf 1.5× longer and wider, a longer
    curved blade. 38.2k, 491 KB.
  - Oblivion: a tower instead of Brannoc's wedge (straight-sided cuirass, long tassets), horns 1.5× taller, taller
    pauldron spikes, a pale greatsword nearly his height with thick void edges. 34.2k, 418 KB.
- Sheet: `docs/heroes/moba_v2_concept_six.jpg` (all six in game: face, 3/4, full, walk, attack, game cam).
- Not done: the other 14 heroes (later batches); default play without `?figs` still uses the old models for all 20.
- Waiting on the user: feedback on the four, and whether to commit.

**Concept-shape variants of Brannoc and Kaia, smoothed (2026-11-02, superseded by the entry above)**
- Smoothing pass: Brannoc's iron body and helmet, trousers, boots, chimney stacks and smoke, and Kaia's legs and
  boots, are each fused into one smooth shape (extra `FUSE` groups on the concept classes). Brannoc now has 40.7k
  triangles (518 KB), Kaia 35.8k (458 KB).
- The user asked to try the shapes "what they were", which I read as the first concept sheet
  (`docs/heroes/moba_concept_sheet.png`).
- Built as variants next to the current models (`CONCEPT = True`; classes `ForgeConcept` and `StormConcept`; builder
  names `forge_c` and `storm_c`). Files: `forge_c_v2.glb` (40.3k triangles, 494 KB) and `storm_c_v2.glb` (34.4k,
  437 KB). See them in game with `?figs=v2c`; `?figs=v2` still shows the current shapes.
  - Brannoc: an inverted-triangle torso; the head sunk between the shoulders; smoking chimney stacks on the
    shoulders instead of round pauldrons; fists 1.3× bigger; a welding mask with one glowing slit.
  - Kaia: a bigger head with bigger eyes; a thundercloud of hair fused into one mass instead of spikes; the staff
    0.45 m taller with three prongs round a bigger orb.
- Sheet: `docs/heroes/moba_v2_concept_shapes.jpg`. Waiting on the user: keep the concept shapes, the current ones,
  or a mix.

**Sculpted trial, refine pass on Brannoc and Kaia (2026-11-02, committed `0ed55d1`)**
- The user's choice: keep the sculpted look on these two only for now and keep experimenting with them.
- Smoother faces: the head is fused on its own, finer than the body (`FUSE` entries with `("only", ...)` part
  prefixes). The face is remeshed to even quads with QuadriFlow; where QuadriFlow refuses a mesh, the code falls back
  to decimate plus a light relax. Decimate alone left visible facets on Kaia's small face.
- Fused Brannoc's beard and moustache into one mass, and each of Kaia's cloud shoulders into one puff.
- Kaia's mouth is shrink-wrapped onto the fused face (`WRAP`).
- Coloured paint (`PAINT` tints in `sculpt.paint`):
  - shadows lean violet; skin gets warm shadows plus a blush on the nose, cheeks, ears and knuckles;
  - Kaia's hair turns cyan toward the spike tips;
  - edge light is averaged over neighbouring vertices.
- Triangle budget (`CAPS`, collapse decimate on merged meshes): Brannoc 51k → 38.5k (479 KB), Kaia 60k → 33.2k
  (427 KB). This is about 35k, my own target for phones, not the user's.
- Checked in the game with `?figs=v2`: face, walk, attack (swing) and cast (raise) poses, with no tearing at the
  shoulders or elbows. Sheet: `docs/heroes/moba_v2_sculpt2.jpg`.

**Sculpted and painted trial: Brannoc and Kaia (2026-11-02, committed `0ed55d1`)**
- Code: [blender/heroes/sculpt.py](../blender/heroes/sculpt.py). A figure class with `SCULPT = True` lists `FUSE`
  groups and `FOLDS`.
  - `fuse`: melts one material's parts into one surface (voxel remesh, a volume-preserving smooth, decimate) and
    transfers the bone weights from the original parts. This covers skin plus added muscle and face shapes, and
    Kaia's coat body.
  - `folds`: presses cloth folds into open skirts.
  - `paint`: bakes a painted look into vertex colours (exported as glTF COLOR_0): ambient occlusion, light on edges,
    darker feet and a lighter head, and light from above.
- Checked in the game with `?figs=v2`: the painted shading reaches 11/13 and 12/14 meshes (emissive ones are left
  unpainted), and the walk and game camera look right. Sheet: `docs/heroes/moba_v2_sculpt.jpg`.
- Heavy: Brannoc 51k triangles (619 KB), Kaia 60k (709 KB). Needs a budget pass before more heroes use it.
- The other four v2 heroes still use the non-sculpted build.

**MOBA-style redesign trial: six heroes (2026-11-02, committed `0ed55d1`)**
- Added Vesper (`blood_v2.glb`, 19k triangles), Isolde (`frost_v2.glb`, 17k), Zephyr (`sky_v2.glb`, 19k) and
  Oblivion (`void_v2.glb`, 24k), each with one signature shape:
  - Vesper: a collar-blade fan and a crimson cape;
  - Isolde: an ice-shard halo and an ice spear;
  - Zephyr: a long scarf and a curved blade;
  - Oblivion: a horned helm with an eye slit, a void greatsword and a tattered cape.
- Shared parts (legs, arms, eyes, bell skirts, capes on sway chains) are helpers on `MobaFigure`.
- All six load with every bone found and `robe` 0. Sheet: `docs/heroes/moba_v2_six.jpg`. Zephyr's scarf was
  lowered after that sheet was made.
- When re-exporting, the browser can keep serving the old GLB: reload it with `fetch(url, {cache: 'reload'})`.
- Refinement pass:
  - Joints: `joints_fill` adds a neck column and balls at the shoulders, elbows, wrists, hips and knees, each blended
    between its two bones. Limb skin weights use a softer falloff (`power=3.5`), so a bent joint curves instead of
    creasing.
  - Heads: `head_shape` makes one smooth skull with a chin. `face` adds a nose and a curved mouth. `mitten` builds
    hands with a thumb and knuckles.
  - Per hero:
    - Brannoc: moustache curls, cheeks, hair at the back and a topknot, a forge backpack with chimneys, and an apron
      edge, pocket and tongs.
    - Kaia: pointed bangs and a bolt on the back.
    - Vesper: a gold V neckline and lacing.
    - Isolde: frost flakes on the skirt and the sash tied at the back.
    - Zephyr: shin wraps that sit tight on the leg, a strap buckle and a coat edge.
    - Oblivion: lighter plates against dark under-layers, tasset plates and rift veins.
  - Triangle counts went up: Brannoc 48k, Kaia 40k, Oblivion 37k, the others about 28k (the old models are about
    26k). Not checked on a phone.
  - Sheets: `docs/heroes/moba_v2_faces.jpg` and `moba_v2_refined.jpg`.
- New figures built from scratch in [blender/heroes/moba_figures.py](../blender/heroes/moba_figures.py):
  - each has its own joint positions on the game's 16 bones;
  - sway chains: Brannoc's beard braid, Kaia's coat tails.
- Exports: `public/models/heroes/forge_v2.glb` (30k triangles, 229 KB) and `storm_v2.glb` (31k triangles, 223 KB).
- Smoothed: the shape wrappers in `moba_figures.py` give large parts about 1.6x the segments round the curve and
  boxes a four-step bevel, while small parts keep their own resolution. Subdividing every part was tried and dropped:
  it shrank the thin parts. In-game sheet: `docs/heroes/moba_v2_smooth.jpg`.
- They show only with `?figs=v2` in the URL (`MODELS_V2` in `src/heroes.ts`). Without it the game is unchanged.
- Concept and comparison sheets:
  - `docs/heroes/moba_concept_sheet.png`: follows the silhouette, value and colour rules from the Dota 2 and League
    art guides;
  - `docs/heroes/moba_v2_compare.jpg`.
- Checked in the vfx tool:
  - all 16 bones are found and `robe` is 0;
  - the walk, standing pose and high game camera look right;
  - tsc is clean.
- Not checked: casts and attacks on the new bodies, a full duel, and the phone.
- Also from the style experiments (committed in `0ed55d1`):
  - `blender/heroes/stylize.py` (proportion styles);
  - the `style` option and prop tagging in `hero_figures.py`;
  - the live models are not affected.

**Livelier walk and idle (2026-11-02, committed `0ed55d1`)**
- Changed only `src/heroFigure.ts` and `src/effects/weapons/hero.ts` (`Hero.robe`), plus the walk and robe notes in
  [hero-mode.md](architecture/hero-mode.md). These are kept separate from the phone files, so the two can be committed apart.
- Added:
  - feet that roll (heel strike, toe push-off);
  - the knee taking the weight;
  - a walk-to-jog blend by speed;
  - arms with a bigger swing and the elbows following through;
  - a head that stays level;
  - backpedal and side-step legs (side-stepping legs never cross), and shuffling when turning on the spot;
  - a chest that rocks on start and stop, and arms that swing on through on a stop;
  - idle weight on one leg, a light bounce for agile heroes, and fidgets every 4-9 s.
- Robed heroes (18 of 20, measured from the mesh) take shorter, flatter steps with the leading knee bent, so the shin
  stays inside the hem.
- Checked in the vfx tool by stepping frames:
  - contact sheets of Brannoc (trousers) and of Kaia, Isolde and Marin (robes), with the robes compared against the
    previous walk;
  - all 20 heroes at two stride points on the final code;
  - side-steps in a duel (the AI strafes while facing its target; about 12% of walking frames are strongly sideways),
    where each leg now steps out to its own side and never crosses;
  - the high game camera;
  - a stop, a 180° turn and idle fidgets;
  - a 30 s AI duel with no broken values;
  - tsc clean.
- Known: a robe's lining still shows on the long step, and a toe can poke out behind the hem. Both happened with the
  previous walk too, because the robes are skinned to the thighs.

**Phone play (2026-11-02, committed `0ed55d1`)**
- Touch controls in `src/touch.ts` + `HeroMode` (`TouchTarget`, `buildTouchHud`): joystick lower-left, tap to walk /
  attack, spell buttons in an arc (tap = cast at the nearest enemy, drag = aim, drag back = cancel), attack button,
  pinch zoom. Camera pulls back on tall screens and leads toward the joystick. Duel bar, Forfeit, Find match row and
  queue bar fit a 375 px phone; game.html blocks page zoom and touch scrolling. Docs: hero-mode.md "Touch controls".
- Checked in the browser pane (mobile preset, synthetic touch events): joystick walks toward the enemy in a real
  online match (phone tab vs desktop tab) and the right way with the camera flip toggled by hand (the other seat's
  view), tap walks, spell tap / drag / cancel, attack button, joystick held while a spell is dragged and cast (two
  pointer ids; the cast fires, then the stick walks on), defeat card, portrait and landscape layouts, queue bar
  above the pinned Find match row, desktop layout unchanged. tsc, build and server smoke test pass.
- Not checked: a real phone (real multi-touch, iOS Safari safe areas, performance on a mid-range phone).

**Hero motion pass (2026-11-01, committed c7f2039, deployed 2026-11-01)**
- Pushed `c7f2039` to main and ran `npm run cf:deploy` (worker version 9707d9fa-ef2c-4091-80ca-05628e89c2d9), live at https://arena-of-kits.arenachamp.workers.dev. Showcase video `docs/heroes/duel_brannoc_vs_lyra.mp4` (20 MB, untracked): an AI duel stepped frame by frame with a close follow camera, frames posted to a local receiver and stitched with ffmpeg. Online peer figure motion is still not checked.
- Procedural animation on the shared hero rig, no clips (`src/heroFigure.ts`, rig additions in
  `src/effects/weapons/hero.ts`): idle (breath, weight shift, look round), speed-scaled walk with hip / chest
  counter-turn and leaning, a cast pose per spell type (thrust, point, slam, burst, raise, lunge, swing, channel; R
  bigger), basic-attack swings, hit flinch plus tinted flash, stun slump, knock-up flail, root tug, ice-block freeze,
  crumpling death, spring-driven hair / sashes / robes. Small camera shake on big hits to the player.
- Visual only: 30 AI fights after it averaged 20.8 s, no timeouts, no console errors. tsc, build and
  `npm run test:server` pass. Cost about 0.15 ms per figure per frame.
- Pose sheets: `docs/heroes/motion_{brannoc,nyx,lyra,isolde}.jpg` (Nyx's hit frame shows a slightly stronger flash than
  the final one); tool `pipeline/tools/pose-sheet.js`. Ice block checked in a duel: the pose stays frozen for 1.5 s.
- Not checked: the online peer's figure (its moves arrive in steps; the speed is smoothed for that).

**Next step candidates (game)**
- Commit and deploy the identity layer and the uniqueness pass (client and server together).
- Ada is the most likely to need a nerf (60-65% in every late run).
- A full tournament after the last Marin / Tempo fix; then per-hero balance passes with real players' feedback.
- Per-hero basic-attack looks and role traits (crit, every-third-shot, slowing or healing hits).
- AI: attack summoned units, not only the hero; re-check summon balance at the slower walk speed.
- Arena refinement round 2 if wanted; more Blender model upgrades like Oblivion v2.

## Done
- Vite + TypeScript + Three.js scaffold, exact versions pinned (three 0.186.1, vite 8.3.5, typescript 7.0.2).
- Particle mode: emitter with presets (fire, smoke, sparks, magic, snow), bloom + ACES tone mapping.
- Effect framework: `src/effects/types.ts` (`Effect`, `EffectModule` with `category` and `telegraphs`),
  `src/effects/common.ts` kit, registries in `src/effects/index.ts` and `src/spells/*/index.ts`. Effects are built
  lazily; a failing one shows its error in the overlay. Category dropdown: set pieces / paladin / iconic / original.
- **49 effects, all verified in the browser** (stepping the timeline via `window.vfx`):
  - Set pieces (8): divine sword, gate of babylon, meteor shower, shockwave punch, lightning strike, spiral sphere,
    energy beam, black hole.
  - Paladin (13): judgment, crusader strike, divine storm, wake of ashes, consecration, avenging wrath, divine shield,
    hammer of wrath, avenger's shield, hammer of justice, lay on hands, light of dawn, divine toll.
  - Iconic (20): fireball, pyroblast, frostbolt, blizzard, arcane missiles, chain lightning, chaos bolt, rain of fire,
    death coil, army of the dead, starfall, penance, earthquake, bladestorm, heroic leap, volley, eye beam,
    metamorphosis, spinning crane kick, deep breath.
  - Original from the user's names (4): corpse finger gravity pull, illusionist rain of doom, solar verdict,
    crown of the final star.
- **Refinement pass** (`docs/REFINE_BRIEF.md`, research in `docs/VFX_PRINCIPLES.md`) applied to every effect:
  3-stop colours, eroded wisps, size variance, dark normal-blended smoke/dust layers, GlowSphere flashes, staggered
  dissipation, soft sprites. Avenging wrath has two real wings now.
- **Emitter look options:** `colorMid`, `sizeJitter`, `erosion`, `spin`, `groundFade` (opt-in).
- **FinishPass** (`src/post.ts`): vignette, grain, chromatic aberration ∝ shake, impact-frame flash on shake jumps.
- **Danger zones + player dummy:**
  - `src/effects/telegraph.ts`: circle / ring / cone / line zones that fill as a countdown, flash on impact,
    optional lingering `until`. Every damaging effect declares `telegraphs(effect)`; heals/buffs have none.
    View → danger zones toggles them.
  - `src/player.ts`: blue player dummy (View → player dummy, WASD/arrows, camera-relative). Inside a zone at
    impact → HIT (flash + knockback), near but outside → DODGED; counts in the stats line.
- **Targeting + arena** (`src/effects/targeting.ts`, `src/arena.ts`): optional `EffectModule.targeting` and
  `Effect.cast(ctx)`. A shared caster and 1–10 clickable enemies (100 HP, damage numbers, knockback, death). Click
  an enemy (shift = add) or the ground to aim. View → Targets panel: enemy count, shuffle, clear selection.
- **Play mode** (P / View → play mode): WASD walks the caster, the camera follows, and mouse drag orbits. The hotbar
  (`src/hotbar.ts`) casts slots 1–5; click a slot name to assign any effect (localStorage). Non-targeted effects
  are moved onto the caster and turned toward the target (their own ground is hidden).
- **Pipeline `/forge-vfx`** (`.claude/skills/forge-vfx/SKILL.md`, brief `docs/TARGETED_SPELL_BRIEF.md`): design
  note → worker agents → register → `vfx.selfTest` → screenshots → `pipeline/forged.json`.
- **Recipe library** `pipeline/library/`: 54 pro VFX breakdowns (batch a: hero games, b: ARPG/MMO, c: artist
  breakdowns). `node pipeline/build-index.mjs` merges and validates. Most sources are wiki or overview pages, so the
  timings are estimates. Pro polish rules were added to `docs/VFX_PRINCIPLES.md` §6.
- **Targeted spells (4, browser-verified):** starbreaker lance (reference, enemy), glacial ricochet (enemies),
  cataclysm sigil (ground), abyssal gaze (enemy, channel).
- **Video tutorials → batch h** (`pipeline/library/batch-h.json`, 9 recipes, ids `h-…`): watched 7 YouTube
  tutorials in the built-in browser (full transcripts from the caption track + paused frames): onetupthree slash
  anatomy (basic/ember/frost variants) and mech explosion, Stylized Station Igni cone, Beyond-FX Zelda explosion,
  Gabriel Aguiar mesh smoke, Noggi anime wind streaks, Le Lu magic-circle textures. Techniques in
  `docs/VFX_PRINCIPLES.md` §11.
  - Incident: this batch was first written to `batch-g.json` and overwrote the other session's batch g (user
    reference videos). Moved to batch-h; the other session was asked to re-write its batch-g.json and re-run
    `build-index`.
- **Video tutorials, round 2 → batch j** (`pipeline/library/batch-j.json`, 6 recipes, ids `j-…`): Dan Root 2D
  lightning timing, CGHOW outlined stylised bolt, Gabriel Aguiar layered laser beam, A Bit Of Game Dev refraction
  bubble shield, Flex Unit swirl portal, Le Lu twisted wind tornado. Techniques in `docs/VFX_PRINCIPLES.md` §11b.
  `build-index` validates (116 recipes with a–h + j; the other session's batch i is not on disk yet).
- `vfx.selfTest(label)` also reports `singularFrames` (a zero-scale lit mesh → NaN normals → black bloomed frame).
- **User reference videos → library:** 21 videos broken down by frame (ffmpeg contact sheets) into batches d–g
  (47 recipes; the library now has 101). Their style rules are `docs/VFX_PRINCIPLES.md` §7–§10.
- **Parts kit** `src/effects/parts/` (usage example: `parts showcase`, category "parts kit"):
  - `ScreenFx` on `effect.screen`: world darken + grade, anime impact frames with flat silhouettes (mask render on
    layer 7 in main.ts), and focus lines (`src/post.ts`);
  - `StarBurst`, `CrescentArc` (soft / toon wind and slash strokes), `LightningArc` (thick, camera-facing,
    flicker), `SmokeBall` (toon black smoke → flakes).
- **Spells forged from the user's videos (browser-verified):** tempest lattice (John Kler lightning cage), gale
  bullet (seo wind bullet), cinder bow (Fuga), ember comet (html meteor).
- **Violet severance** (targeted, `enemy`, `src/spells/targeted/violetSeverance.ts`, design
  `pipeline/designs/violet-severance.md`), forged from `j-aguiar-layered-laser-beam` + `j-cghow-outlined-stylized-bolt`:
  a 3 s laser whose look is all shader layers (dark wide under-beam as an outline, scrolling streak core with
  end-fade + pinch + UV distortion, alpha-clipped electric copy). The beam cuts through the target and scorches
  the ground behind it; 10 ticks + a cut with impact frames. selfTest ok (11 hits, 1 zone, 0 NaN / singular),
  also after shuffle. One fix round: white only in the hottest centre, beam width 0.5, under-beam 2.1× core.
- The world-darken curve keeps bright mids (fire, glows) bright: `smoothstep(0.22, 0.6, lum)` in `src/post.ts`.
- `selfTest` now also renders during the timeline and reports shader compile errors.
- **YouTube study (batch i):** 14 videos studied frame by frame in the browser (view only) → 28 recipes, frame
  logs in `pipeline/frame-logs/youtube-i/`, rules in VFX_PRINCIPLES §12. The library has 144 recipes.
- **New screen parts** (ScreenFx): `flashBeat` (anti-flash → whiteout), `chromaPulse` + `edgeTint`,
  `desaturate` + `keepHue`, `crack` → `shatter`, impact modes 3 (X-ray card) and 4 (outline card).
- **Forged from batch i (browser-verified):** crimson requiem (Acheron), prism overture (Chromatic Opus), neon
  fracture jab (righteous X-ray punch). The sweep of all 71 effects passes.
- Fixed the zero-scale lit instances in 8 older effects (gate of babylon, meteor shower, black hole, pyroblast,
  frostbolt, earthquake, volley, metamorphosis): hidden instances use scale 1e-4. The sweep of all 54 effects passes.
- `npm run build` passes (only the >500 kB chunk warning).
- **Weapon models (5, Blender)** from `C:\projectG\weapons\`: dragon sword, ice sword, guandao, thunder hammer,
  fire fan → `public/models/weapons/*.glb` (14–30k tris, plain glTF, origin at the grip, head +Y in three).
  Build scripts `blender/weapons/` (`_wp.run("<id>")`), renders `docs/weapons/`, conventions + per-weapon VFX
  notes in `public/models/weapons/README.md`.
- **Weapon auras (5, browser-verified, category "weapons")** made with /forge-vfx from the user's Spiderlily
  reference: phoenix fan (reference, hand-written), frost lily sword, azure dragon sword, thunder drum hammer,
  green dragon crescent. Kit `src/effects/weapons/` (WeaponModel: GLB load + darken + fresnel rim; FlowRibbon;
  StarFlare; LilyBurst; PetalSwarm; PolylineSpawner; sockets), base `WeaponAura` + `weaponModule`, brief
  `docs/WEAPON_AURA_BRIEF.md`, designs in `pipeline/designs/`, entries in `pipeline/forged.json`. All selfTest ok
  (0 NaN / singular frames); idle loops of 4 s (hammer 3 s) with a one-time ignition.
- **Weapon attacks (5, browser-verified, category "weapon attacks")**: a rigged hero
  (`public/models/figures/hero.glb`, the Azure Cloud disciple copied from the Dao Archive, meshopt, scaled ×1.3)
  replaces the capsule caster, holds the weapon with its aura and attacks the arena enemies: azure dragon slash,
  frost lily thrust, green dragon sweep (enemies), thunder drum slam, phoenix gale (enemies, ranged). Framework
  `src/effects/weapons/hero.ts` (bone posing, calibrated hand grip) + `strike.ts` (key poses, dash, capsule
  hide/restore via the group's `visible`, hits, telegraph, close camera); `BladeTrail` in the kit. Design
  `pipeline/designs/weapon-attacks.md`. Verified: selfTest ok + after shuffle, mode switch restores the capsule,
  play mode (hero follows WASD, hotbar casts).

- **Art bible** `docs/ART_BIBLE.md` (2026-10-26): the target look (lacquer, gold, jade + hard anime light),
  material and per-element palettes with hex codes, shape language, reference set, the artist's workflow and
  self-critique list, and the taste calls made (§6, waiting on the user's yes/no). Linked from the forge-vfx skill,
  both briefs and the README. **Read it first in a new session.**

- **First art-bible batch (3 targeted spells, browser-verified, 1 art-review fix round each)**, designs in
  `pipeline/designs/`, review frames in `docs/spells/`:
  - **jade dragon ascension** (ground, jade qi row): a gold spark draws a sigil, a silk-ribbon dragon coils up to
    11 m, holds, dives head-first through the sigil; jade impact frames, ground plates, dust vortex. Second pass:
    the head is a drawn eastern-dragon profile (canvas texture: open jaw, fangs, gold eye that flares at the top,
    antlers, mane, beard, black outline, white brow edge); the body turns over for the dive.
  - **hundred lily frost** (enemies, frost row): crystal lily buds close round each enemy in order, bloom into
    cups, snap shut, then all shatter at once into petal-shaped shards.
  - **taiji thunder seal** (enemy, thunder row): a 7 m taiji seal tilted toward the caster spins up, freezes, drops
    one bolt with a black under-copy; ground discharge and toon smoke.
  - selfTest ok for all three (also after shuffle and with 10 enemies).

- **Art-bible batches 2 + 3 (18 targeted spells, all browser-verified, 0-2 art-review fix rounds each)**, designs in
  `pipeline/designs/`, one contact sheet per spell in `docs/spells/<slug>_sheet.jpg`:
  golden bell sutra (self), ink moon severance, vermilion phoenix dive, red lotus inferno, nine tail foxfire,
  paper crane blizzard, mirror ice prison, flying sword formation, thunder god drums, bamboo leaf gale,
  jade imperial seal, cloud step cyclone (self), heavenly buddha palm, golden halberd comet,
  ghost lantern procession, shadow puppet execution, spider lily soul field, taotie bronze maw.
  selfTest ok for all (0 NaN / singular frames, hits land; self-mode spells need enemies within the radius, so
  test them with the caster moved into the pack, e.g. `vfx.arena.caster.group.position.set(0,0,-1)`).
- **Reliable frame capture when the browser pane is hidden:** screenshots of a hidden pane show stale frames. Render
  frames inside the page and copy the WebGL canvas into a 2D contact sheet in the same task (paste
  `pipeline/tools/contact-sheet.js` into the page, return `'NAME:<slug>|' + _sheet(times, cam)`; the tool saves the
  large result to a file; decode it with `python pipeline/tools/decode-sheets.py <result.txt> docs/spells`).

- **Tinted arena hit flash** (2026-10-26): `ctx.hit` no longer flashes enemies bloomed white. `Enemy.setFlash(v, tint)`
  in `src/effects/common.ts` takes an optional tint (peak 0.45 x the colour, below the bloom threshold); the arena
  passes the hit's `color` (else warm orange, gold for big hits). Calls without a tint (older set pieces) keep the
  old white flash. Before/after check: `docs/spells/hit-flash-after_sheet.jpg`.

- **Open-theme batch (11 targeted spells incl. a 60 s cutscene, browser-verified via contact sheets, 0-2 fix rounds
  each)** after the user asked for "not xianxia, anything, even a 2 min cutscene" (art bible theme opened, §1/§6):
  clockwork judgement, supernova seed, kraken grasp, bifrost strike (Norse), sun disk of ra (Egypt), glitch purge,
  thornwood bloom, titan fist, jellyfish bloom, checkmate, and **genesis collapse** (~60 s cinematic ultimate:
  ascend → orbit → forge a star → hurl it → impact seen from orbit → aftermath). Sheets in
  `docs/spells/<slug>_sheet.jpg`; designs in `pipeline/designs/`.
- **Cinematic camera part** `src/effects/parts/cinematic.ts` (`createCinematic`, `sampleShots` with keyed shots, cuts,
  easing, fov, roll; letterbox bars drawn into the canvas): optional `Effect.cinematic`; main.ts renders through it
  while `active` and restores the orbit camera after each frame.

- **Open-theme batch 2 (11 targeted spells incl. a 45 s cutscene, browser-verified via contact sheets, 0-1 fix
  rounds each):** orbital lance (sci-fi), stained glass sanctum (gothic), hellfire chains (infernal), murder of crows
  (gothic horror), great wave (woodblock print), tarot judgement (occult), mammoth stampede (ice age), tesla coil
  field (steampunk), sandstorm djinn (desert, self), aurora veil (polar), and **colossus drop** (~45 s mecha
  cutscene: drop from orbit, landing, cannon charge, beam sweep, exit). Sheets in `docs/spells/<slug>_sheet.jpg`.

- **Stage upgrade (2026-10-28)** lifting every effect at once: canvas-drawn stone-slab ground with radial
  darkening (`createGround` in `src/effects/common.ts`), a gradient night-sky dome with stars and a horizon glow,
  distance fog (both off while an effect's cinematic camera runs), soft shadows from the sun on figures, a cool rim
  light, FXAA at the end of the post chain, grid off by default. Figures (`Enemy`) are now hooded robed figures with
  curved horns, a bone mask and glowing eye slits (caster: gold robe, mantle, circlet), same footprint and API
  (`material` + new `trim`, both driven by `setFlash`). All 111 registered effects pass `selfTest`; both cutscenes
  re-checked. Before/after: `docs/spells/stage/before-after_sheet.jpg`.

- **Screen distortion (2026-10-28):** `src/effects/parts/distortion.ts` (`HeatHaze`, `ShockRefraction`, `DISTORT_LAYER`)
  plus a distortion pass in `src/main.ts` (a half-res float buffer of UV offsets, bent before bloom, with a slight
  RGB split; skipped when nothing is on the layer). Fix found on the way: `ShaderPass` clones uniforms, so the buffer
  texture is re-linked after construction. Added to 15 big spells (red lotus, titan fist, phoenix dive, supernova,
  hellfire chains, colossus, clockwork, orbital lance, halberd comet, genesis, tesla, thunder drums, golden bell,
  jade seal, taiji seal); all 15 pass `selfTest`. Before/after: `docs/spells/stage/distort-before-after_sheet.jpg`.

- **Hero batch (2026-10-28), a higher bar:** three new effects, each through 2-3 contact-sheet review rounds:
  **event horizon** (a black hole with a live gravitational lens, an accretion disk, enemies dragged in and
  stretched, a freeze, then a collapse), **hyperion railgun** (an ~8.5 s cutscene: a rail cannon assembles,
  copper coils charge with heat haze, one hypersonic shot with a refraction tunnel and a muzzle shock, then it
  disassembles) and **leviathan breach** (an ~11 s cutscene: a sea dragon erupts from a whirlpool, arcs over the
  arena, a head close-up, a dive into a water crown splash). Designs in `pipeline/designs/event-horizon.md`,
  `hyperion-railgun.md`, `leviathan-breach.md`; sheets in `docs/spells/<slug>_sheet.jpg`. 114 effects registered;
  the full `selfTest` sweep passes except the known corpse-finger item below.
- **Cinematic hero batch (2026-10-28):** three fully cinematic hero effects (every second a placed shot,
  letterbox, explicit cameras), each through 2-3 contact-sheet review rounds: **ghost galleon broadside**
  (~24 s: a spectral galleon sails out of a fog bank, two rippling broadsides of ghost-fire cannonballs, sinks into
  the stone like water), **ophanim descent** (~22 s: three bronze wheels covered in eyes descend through a cloud
  hole, all eyes open, wings unfold, a cascade of eye beams and a converged final beam) and **caldera awakening**
  (~22 s: a stamp, a racing crack, a basalt volcano grows from the floor, a lava fountain, lava bombs, lava rivers
  and an ash cloud). Designs in `pipeline/designs/ghost-galleon-broadside.md`, `ophanim-descent.md`,
  `caldera-awakening.md`; sheets `docs/spells/ghost-galleon_sheet.jpg`, `ophanim_sheet.jpg`, `caldera_sheet.jpg`.
  117 effects registered; the full `selfTest` sweep passes.
- **Seven more cinematic heroes (2026-10-28):** **lunar tide** (the moon rises huge, lifts the enemies, cracks and
  drops a shard), **thousand-cut iaido** (time-stop to greyscale, a dash between enemies with afterimages, the
  sheath click, then every cut appears at once), **abyssal angler** (the arena sinks into the deep sea, a lure, a
  silhouette reveal, the jaws snap), **world tree rising** (a colossal tree grows from a seed, roots coil the enemies,
  fruit falls, autumn), **supercell** (a wall cloud, a tornado lifts the enemies, a bolt down the funnel, hail),
  **hourglass of ages** (a brass hourglass traps the enemies in sand, time reverses, the glass shatters) and
  **midnight circus** (a big top rises, the lights go down, spotlights, a jack-in-the-box lunges, confetti and a
  curtain). Each went through 2-4 contact-sheet review rounds. Designs in `pipeline/designs/<slug>.md`, sheets in
  `docs/spells/` (lunar-tide, iaido, angler, world-tree, supercell, hourglass, midnight-circus). 124 effects
  registered; the full `selfTest` sweep passes. One real bug found and fixed on the way: a GLSL variable named
  `flat` (reserved) broke Lunar Tide's moon-glow shader on first compile.
- **Blood hero kit (Vesper, the Crimson Countess)**, the first four-spell hero kit, MOBA style (user: Q/W/E are
  normal abilities, R is the ultimate, all under the gameplay camera). Kit sheet `pipeline/designs/blood-kit.md`
  (palette, shapes, materials, timings), new art-bible palette row "Blood" (foil: bone). Shared parts in
  `src/effects/parts/blood.ts`: `BLOOD`/`BLOOD_CSS`, `BloodTendril`, `BloodDrops` (+`BloodSplats`), `BloodPool`,
  `BloodThorns` (`shatter(perSpike, speed, life)`), `BloodSigil` (`inner: false` hides the centre marks).
  Spells (category `hero: blood`): **hemolance** (Q, `enemy`, hit 0.55 s), **thorn garden** (W, `ground` 4.5,
  hit 0.75 s), **crimson pact** (E, `self` 6, two heartbeats, loopable), **sanguine eclipse** (R, `ground` 7,
  bleeding moon, blood sphere freezes into a thorn-star, hit 2.4 s, 4.5 s total). 2-3 contact-sheet rounds each;
  sheets in `docs/spells/` (hemolance, thorn-garden, crimson-pact, sanguine-eclipse). 128 effects registered;
  the full `selfTest` sweep passes.
- **Hero balance pass**: spell damage and cooldowns tuned with AI vs AI tournaments (`pipeline/tools/duel-tourney.js`,
  `_tourney(5)` = 100 fights). Win rates over 200 fights: Vesper 57%, Brannoc 53%, Lyra 48%, Isolde 46%, Vex 46%
  (before: 88 / 67 / 8 / 50 / 38). Starshot's first hit moved 0.75 → 0.52 s. Numbers in `docs/catalog/heroes/README.md`.
- **Play / run duel** (user 2026-10-29): **play duel (B)** you vs the AI, **run duel (N)** AI vs AI with a ring
  camera and a "<HERO> WINS" card. Both sides share the AI (`pickSpell`, `steer`; the player's hero through hero
  mode's `autoCast` with `spectate` and `focus`), and both sides dodge (arena `hitFilter` checks the opponent
  against the player's recent cast zones). All 20 matchups × 3 runs (AI vs AI, by stepping): Vesper 21/24 wins,
  Brannoc 16/24, Isolde 12/24, Vex 9/24, Lyra 2/24; no timeouts; fights 15–43 s. Lyra is far behind (her AI holds
  ~8.4 away, so Orbit Veil never fires, and Starshot's 45 damage is meant for three targets).
- **1v1 duel** (B, or View → duel; `src/duel.ts`, `src/heroFigure.ts`): the hero vs an AI hero of another kit in a
  ring (radius 12, gold rim). 600 HP each, HUD bars with portraits, the opponent's spells via `castAs` (one-shot
  context override, lingering) with their own danger zones, impact-time dodge check (DODGED), AI (distance, strafe,
  R/E/W/Q priority, rooted to impact), VICTORY / DEFEAT card, rematch, opponent picker. Arena gained `maxHp`,
  `bounds`/`keepInside`, `moveFoe`, `placeFoe`, `hpOf`, `contextFor`, public `say`. Verified by stepping: AI casts
  and damages, standing still in Anvil Drop costs 65 while walking out shows DODGED and costs 0, defeat after
  17.6 s idle, victory card, old-round hits ignored. Sweep 144/144. Screenshot `docs/heroes/duel.jpg`.
- **Documentation knowledge base** (user 2026-10-29: "rewrite the whole thing like docs"): `docs/README.md` (home,
  map of content), `guide/using-the-tool.md`, `architecture/` (overview, effects-and-parts, targeting-and-arena,
  hero-mode, models), `pipeline/` (workflow, review-tools), `catalog/` (effects.md: all 144 by category with links;
  `heroes/` roster + one page per hero), `knowledge/` (lessons, glossary). Existing docs (art bible, principles,
  briefs, status) stay at their paths (the skill and the design notes link them) and are part of the map. Front
  matter on every new page, relative links only (784 links checked). Root README rewritten as a short front door.
- **Four more hero kits + hero models** (user 2026-10-29): forge (Brannoc, the Ashen Smith: rivet shot, anvil drop,
  bellows ward, forgefall), frost (Isolde, the Winter Warden: rime spear, frostfern field, glacial mantle, winter's
  crown), astral (Lyra, the Star Archer: starshot, constellation snare, orbit veil, celestial hunt), alchemy (Vex, the
  Plague Alchemist: volatile flask, caustic pool, mutagen, grand transmutation). Shared rules
  `pipeline/designs/kit-common.md`, sheets `pipeline/designs/kit-<theme>.md`, parts `src/effects/parts/<theme>.ts`,
  kit data `src/kits/<theme>.ts`, categories `hero: <theme>`. Every spell reviewed in 2 rounds (sheets in
  `docs/spells/`, incl. the multi-spell `_multi` helper now in `pipeline/tools/contact-sheet.js`). Hero switcher (View
  → hero, or click the portrait). Hero models: hand-drawn concept `docs/heroes/lineup_concept.svg`, rigged figures from
  `blender/heroes/hero_figures.py` in `public/models/heroes/`, shown in hero mode with walk / breath / cast poses
  (`docs/heroes/ingame_sheet.jpg`). 144 effects registered; the full `selfTest` sweep passes (names from `vfx.slots`).
- **Hero mode (H, or View → hero mode)**: a MOBA-style test of a hero kit on top of play mode. Click (or
  right-click) the ground to walk there; Q/W/E/R aim (range ring at the hero, a strip to the hovered enemy for
  single-target spells, the area circle at the cursor clamped to range for ground spells), click casts, right-click
  / Esc / the same key cancels; self spells (Crimson Pact) cast at once. An enemy out of range: the hero walks into
  range, then casts. Rooted until the spell's impact (from its danger zones). HUD: portrait and name, four slots with
  canvas icons, key badges, cooldown sweep and seconds, tooltips; R is the gold ultimate slot. Fixed top-down follow
  camera, wheel zoom. Enemies keep HP between casts and respawn 4 s after dying. Kits are data in `src/heroes.ts`
  (blood kit: Q hemolance r11 cd2.5, W thorn garden r10 cd6, E crimson pact self cd9, R sanguine eclipse r13 cd20);
  code in `src/heroMode.ts`, Arena got `setTarget`, `setGroundPoint`, `liveFoes`, `pickEnabled`, `persist`.
  Verified by driving it in the browser (move, aim, cast each slot, kills and respawn); screenshots
  `docs/spells/hero-mode_aim.jpg`, `docs/spells/hero-mode_ult.jpg`. Sweep still 128/128.
  Spells overlap: in hero mode an earlier cast that is still playing when a new spell is cast keeps updating and
  drawing until it ends (`lingering` in `main.ts`); shake is the max over live effects, distortion covers all of
  them, and one screen-feedback state is picked per frame (`pickScreen`). Editor and play mode still play one
  effect at a time. Verified W then Q 0.3 s apart: both visible, both hit (50 and 60), Thorn Garden dropped when it
  ended. Fresh sweep 128/128.

- **Multiplayer duel game "Arena of Kits" (2026-10-29)** at `/game.html` (editor unchanged at `/`): login /
  register (local accounts, scrypt, `server/data/accounts.json`, git-ignored), main menu, heroes overview (kits, spells,
  icons, portraits, turning model), profile (wins, losses, matches, win rate, favourite hero, per-hero table, last 20
  matches), lobbies (create / join by code or list, pick heroes, the other seat's hero greyed, ready up) and a
  matchmaking queue that pairs two different heroes. Network matches run in the duel ring (`Duel.startNet`); server
  referee (HP, winner, stats), each client owns its hero and the hits it takes. Server `server/game-server.mjs` on
  `/ws`, attached to Vite by a plugin (`npm run dev`) or standalone (`npm run build && npm run game:server`, port
  8787). New dependency `ws` 8.18.3. Docs: `docs/architecture/multiplayer.md`.
  - Verified: `npm run test:server` (20 checks); two built-in-browser tabs on the built page with real input events:
    queue match (22.6 s), lobby match in the ring with cover (24.5 s), dodges on both screens, knockback replicated,
    disconnect = forfeit, session resume, Back to menu, profile. `tsc --noEmit` clean; selfTest sweep 156/156 ok.
  - Background tabs keep simulating in game mode (a timer steps the scene when no frame came for 250 ms).
- **Best-of-3 rounds online + server checks (2026-10-30, user request; committed `484d7fd` and deployed the same day):**
  `server/hub.mjs` runs rounds (first to two; 60 s cap, more HP share wins, a tie replays; 3 s break; `round_end` /
  `round_start`), per-hero max HP from `match_loaded { maxHp }` (was a flat 600 for everyone), and accepts a hit only
  for a cast the other side made in the last 12 s, with one cast per slot per 0.8 s (R: 10 s). Client:
  `MatchController.beginRound` re-runs `startNet` each round (each round in its own arena), `Duel.netRoundEnd`
  shows the round banner, the card shows "2-1 in rounds". Smoke test 26/26 on Node and on the local Cloudflare runtime (`wrangler dev`, twice; the test's lobby step had an
  ordering race between two sockets, now fixed) (three rounds 2-1, the 740 HP hero, an
  unknown cast's hit and a too-fast Q dropped); built page vs a scripted player: a full 2-1 match in 41.9 s with
  the round banners, the final card and its own arena seed per round (rounds 1 and 3 landed in Sky Ruins and
  Verdant Glade), no console errors. A time-up tie replayed the round (seen by accident); a time-up win on HP share
  is not tested yet. `match_start.hp` is now unused (the max comes from `match_loaded`).
  Commit together with the kit redesign: `src/duel.ts` and `src/game/match.ts` also carry that session's uncommitted work. Research behind it:
  docs/research/moba-design.md, docs/research/game-networking.md.
- **Waiting: online sync of statuses, shields, summons and skillshots (Stage 1).** The hero-roles session confirmed
  (2026-10-30) the sync inputs stay the same (`HitOptions.status/pull`, `ctx.shieldSelf/healSelf/moveCaster/
  projectile/summon`), now used by all 20 heroes; the peer must also get the caster's yaw (facing-aimed `self`
  spells), Tempo Q's return to the caster's live spot, Vesper E's tether, and traps/zones that hit up to 4.2 s
  later. The uncommitted `src/duel.ts`, `src/arena.ts`, `src/main.ts`, `src/game/match.ts` edits besides mine
  belong to the arena session (five duel arenas), not the hero-roles session.
  Basic attacks (Project Game Artist, `src/attacks/`, docs/architecture/attacks.md) are off online
  (`hm.attacksEnabled = false` in `startNet`); the sync needs its own `attack` message (attacker, target, damage;
  it homes in, no dodge), not a spell slot. Skillshots still show nothing online: a hero whose Q is a line spell (Lyra, Isolde) can't hurt
  anyone with it in a network duel.
- **MOBA-slow walking (2026-10-30, user choice):** hero `HERO_SPEED` 8 → 4 m/s (`src/heroMode.ts`), duel AI and
  autopilot `AI_SPEED` 6 → 3.5 (`src/duel.ts`). Six AI duels still finish in 19-25 s (before: 17-24 s). Melee
  summons walk 3.6 m/s, close to a hero now: re-check summon balance. Not deployed (freeze).
- **Smooth online movement (2026-10-30, user request, not deployed: freeze):** the opponent is drawn 100 ms behind
  between timestamped reports instead of chasing the newest one (`Duel.peerMove` / `netFollow`), moves go out at
  20 Hz with the sender's clock (`move.ts`, relayed in `peer_move`), casts no longer snap the caster, a toast warns
  when a match tab is hidden, and `game.html?lag=120&jitter=40` simulates lag. Frame-to-frame speed change of a
  walking opponent 1.42 → 0.54 m/s RMS under 120 ± 40 ms test lag; smoke test 20/20, tsc clean.
  docs/architecture/multiplayer.md#smooth-movement.
- **Cloudflare deployment (2026-10-29; live since 2026-10-30 at https://arena-of-kits.arenachamp.workers.dev):** the server core is runtime-free (`server/hub.mjs`,
  accounts with a pluggable store and PBKDF2), hosted by Node (`server/game-server.mjs`) or by a Cloudflare Worker +
  SQLite Durable Object (`worker/index.mjs`, `wrangler.jsonc`, wrangler 4.150.0 pinned). `npm run cf:dev` (local,
  8788) passed the smoke test, a two-tab match and a restart. Deployed with `npm run cf:deploy` (workers.dev
  subdomain `arenachamp`); page and game socket answer.
  **Deploy freeze (user, 2026-10-30): do not run `npm run cf:deploy` / `wrangler deploy` until the user says so.**
- **Duel ring cover + line of sight (2026-10-29, user request):** centre wall, four pillars, two side walls
  (`src/obstacles.ts`, `DUEL_OBSTACLES`) in both the AI duel and the network duel. They block walking (push-out +
  sliding round edges) and sight; targeted spells need sight of their target (hero mode: toast "No line of sight",
  walks round, then casts; the AI only picks spells it can see with). AI duels still finish (17-24 s).

## In progress
- **Friend brackets (2026-11-10, user chose it as the next build step): the server half is written, not tested, not
  committed.** In the working tree only: `server/hub.mjs` (cups: `cup_create`, `cup_join`, `cup_leave`, `cup_start`,
  `cup_pick`, `cup_ready`, the `cup` state message; byes; rooms with 60 s to pick; seats held by account name),
  `server/accounts.mjs` (tournaments won), `server/game-server.mjs` (room timings for tests), `server/protocol.mjs`
  (`PROTOCOL` 6). Still to do: the client (`src/net/client.ts` types, a bracket screen in `src/game/main.ts`, back to the
  bracket after a match), a 4-player cup in `server/smoke-test.mjs` (with a bye and a reconnect), docs
  (`docs/architecture/multiplayer.md` messages), News. **Do not deploy with these files as they are**: `npm run
  cf:deploy` builds the working tree. To set them aside: `git stash push server/hub.mjs server/accounts.mjs
  server/game-server.mjs server/protocol.mjs`.
- Older: nothing running (2026-11-03). Next: v4 batch 2. Side sessions: the multiplayer shell one is idle; the older kit
  one ("Make the 20 hero kits play differently", `68f976c` and `4f39f41`, since replaced by v3 and v4) is idle; the user
  chose to leave it.
- **Hero roles, committed `68f976c` + `4f39f41`** (user 2026-10-30: "all heroes seem kinda the same ... should be different, like competitive").
  Proposal `pipeline/designs/hero-roles.md`: a role and signature per hero (assassin, tank, juggernaut, mage, marksman,
  support, controller, summoner) and, after the user rejected the old Q/W/E/R template (revision 2), its own kit shape
  per hero (dash, skillshot, hook, trap, buff, summon, lingering field, execute, line, self-centred ultimate); about
  32 shape changes (T3) plus ~25 status/shield/heal fields. **Approved 2026-10-30**, plus revision 3 (user: "invent new
  types of spells"): QUICK no-aim casts, NOVA, ORBIT, BOOMERANG, CHANNEL, GLOBAL, TRAIL. Building with 3 workers (brief:
  side-session-notes `hero-roles-worker-brief.md`): A assassins + marksmen, B mages + tank/juggernauts, C supports,
  controllers, summoners. All 20 kits built; tsc clean; selfTest of the 80 hero spells: no errors, no NaN frames;
  contact sheets checked, fixes done (Nyx R scaled to r 2.5, Opaline channel beam, Kaia nova ring, Fenna blossom
  turret, Auriel blades). Tournaments run on a static build (`tourney-preview` in launch.json, port 5181, outDir in
  the session scratchpad) because the arena session's edits reload the dev page. First run (3 reps): Vesper 100%
  (heal on dodged hits), Fenna 84, Sefu/Auriel/Marin 75 ... Oblivion 13, Brannoc 17, Sirix 22. Balance round 1
  applied (Vesper heal only on a landed lance, drain heals half; sustain down; melee up). Round 2 (3 reps) 38-63%,
  round 3 small tweaks, final `_tourney(4)` (1520 fights, 0 timeouts, avg 29 s): Vesper 51, Brannoc 59, Isolde 46,
  Lyra 48, Vex 55, Kaia 41, Sefu 51, Nyx 55, Fenna 44, Auriel 49, Marin 49, Zephyr 52, Mortis 53, Ada 49, Sirix 45,
  Cantor 41, Opaline 51, Oblivion 45, Shiori 61, Tempo 55; then Brushstroke 58 -> 54 for Shiori; her
  re-check (152 fights, both sides, 4 each): 41%. Every hero is inside 40-60%.
  Balance edits are scripted (session scratchpad `balance.py` + `round*.json`). Docs: hero-roles.md "As built",
  kit-common.md "Roles and spell shapes" + "Role budget", mechanics.md "Spell shapes", heroes README roles table,
  20 hero pages, kit sheets' "Role (2026-10-30)" sections (their numbers are the pre-balance ones). Nothing committed.
  Online duels still ignore the mechanics (multiplayer session is adding the sync; told it what the new shapes need).
  Final checks: tsc clean; selfTest sweep of all 80 hero spells on the final build passes (0 errors, 0 NaN/singular
  frames). Player-side QUICK test: `arena.context` turns the caster to the nearest enemy within a self spell's radius,
  so Nyx E / Opaline R fire at the nearest enemy in reach; with nobody in reach they fire toward -z (one-line fix in
  arena.ts, owned by the arena session; follow-up). The temporary preview configs were removed from launch.json.
  **Committed `68f976c`** (my files only; STATUS.md left uncommitted because it carries other sessions' lines).
  Caveat: basic attacks (`63c232d`, Project Game Artist) reached the duel AI after the final `_tourney(4)` build, so
  those win rates were measured without them (Shiori's re-check had them). Next: re-run `_tourney(4)` with basic
  attacks and retune if anyone leaves 40-60%.
  **Re-checked with basic attacks (2026-10-30):** first run 32-88% (Brannoc 88, Zephyr 65, Tempo 63; Shiori 32,
  Mortis 36, Lyra/Vex 39; fights 29 s -> 22 s). Three retune rounds (scratchpad `round5-7.json`): final `_tourney(4)`
  (1520 fights, 0 timeouts): Vesper 51, Brannoc 63 -> 47 after HP 800 -> 780 + Forgefall 98 -> 92 (his re-check, 152
  fights), Isolde 51, Lyra 49, Vex 48, Kaia 57, Sefu 47, Nyx 43, Fenna 52, Auriel 51, Marin 47, Zephyr 57, Mortis 42,
  Ada 42, Sirix 53, Cantor 44, Opaline 54, Oblivion 51, Shiori 48, Tempo 50. All 40-60%. **Committed `4f39f41`.**
  Baseline (`_tourney(4)`, cover + halved walk speed): 21–64%; skillshot heroes fell (Opaline 21, Shiori 24, Sirix 26,
  Tempo 27, Ada 30), template heroes rose (Brannoc, Marin 64). Numbers in the proposal file.
- **15 more heroes** (user 2026-10-29), five waves of three; same pipeline as the four kits (kit sheet → worker →
  2 review rounds → model → register → sweep → tournament). Balance budget now in `pipeline/designs/kit-common.md`.
  - Wave 1 DONE: storm (Kaia), sand (Sefu), shadow (Nyx). Kits built, reviewed (sand 1 round; storm, shadow 2),
    registered; concept `docs/heroes/wave1_concept.svg/.jpg`; models exported (`storm/sand/shadow.glb`); tournament
    with 8 heroes × 3 (168 fights): 38–60% each, no outliers (Isolde and Sefu lowest at 38%).
  - Wave 2 DONE: grove (Fenna), dawn (Auriel), tide (Marin). Kits built, reviewed (grove, dawn 2 rounds; tide 4,
    the serpent ultimate needed framing work), registered; concept `docs/heroes/wave2_concept.svg/.jpg`; models
    `grove/dawn/tide.glb`; full sweep 168/168 (only the known corpse-finger long-run quirk). Tournament, each new
    hero × 10 opponents × 5 × both sides: Auriel 58%, Marin 54%, Fenna 47%, after balance tweaks (Auriel and Marin
    Q range 11 → 10, Fenna Verdant Ward 13 → 15 per pulse, Bloom Lash knock 1 → 3). Docs: hero pages, catalog,
    parts page, art bible palettes, forged.json (123 entries).
    `duel-tourney.js` now yields through a MessageChannel: the hidden pane throttled its `setTimeout` waits to ~1/min.
    A run longer than 45 s must be started without awaiting it (push results to a window array, read it later).
  - Wave 3 DONE (first kits on the combat mechanics): sky (Zephyr, melee: dash, knock-ups, shield), bone (Mortis,
    summoner: pierce skillshot, skeletons, archers), clockwork (Ada, ranged control: bouncing skillshot + slow, turret,
    root). Reviewed 2-3 rounds (sky's giant crescent and bone's hand needed measuring); concept
    `docs/heroes/wave3_concept.svg/.jpg`; models `sky/bone/clockwork.glb`; `MinionRig.barY` added for tall unit looks.
    First tournament Zephyr 92%, Mortis 82%, Ada 26%; after the mechanics budget (kit-common.md) 60 / 60 / 56%
    (each × 13 opponents × 3 × both sides). Sweep 193/193 (known quirk only). Q of Ada is `clockwork rivet shot`
    (forge owns `rivet shot`).
  - Wave 4 DONE: prism (Opaline, mage: splitting skillshot, blind field, mirror shield, spectrum-lance ultimate),
    hive (Sirix, melee: claw cone + slow, swarm leap with wasp summons, chitin shield, queen-wasp dive + stun),
    bard (Cantor, support: bouncing note skillshot, silence, shield + heal, giant-lyre crescendo + stun). Reviewed
    1-2 rounds (bard passed first sheet; prism crystals rendered white, hive swarm read as confetti); concept
    `docs/heroes/wave4_concept.svg/.jpg`; models `prism/hive/bard.glb` (load checked in game,
    `docs/heroes/wave4-ingame_sheet.jpg`). Tournament with the mechanics budget on the first try: Opaline 63% → 53%
    after Refraction Field 45 → 40, Sirix 45%, Cantor 46% (each × 16 opponents × 3 × both sides). Sweep 205/205
    (known quirk only). Contact sheets need a wide canvas: the pane once shrank to 510×846 and zoomed every frame;
    set the viewport to 1400×850 before `_multi`.
    Committed `3379f3c`.
  - Wave 5 DONE (committed `e8e4326`): void (Oblivion, melee juggernaut: rift cleave, null tether pull + slow, void mantle
    shield + silence, unmaking R with pull + silence), ink (Shiori, control mage: brushstroke skillshot that splits at
    the end of its range, ink snare root, paper familiars ranged crane summons, final calligraphy R with blind), chrono
    (Tempo: piercing second-hand bolt with slow, stopped moment stun, rewind dash back + heal, twelfth hour R stun).
    Sheets `pipeline/designs/kit-{void,ink,chrono}.md`. New engine option `HitOptions.pull` (arena.ts, duel.ts; docs
    in mechanics.md "Pull" and the kit-common budget). Review: chrono passed the first sheet; void needed 1 fix (Null
    Tether's effects were not added to the scene); ink needed 1 round (purple hit tint, thin strokes, R paper flooded
    the frame). Rewind has no `dash` flag on purpose (the duel AI aims dash spells at the enemy). Concept
    `docs/heroes/wave5_concept.svg/.jpg`; models `void/ink/chrono.glb` (load checked in game,
    `docs/heroes/wave5-ingame_sheet.jpg`). Tournament first run: Oblivion 26%, Shiori 72%, Tempo 51%; after Rift
    Cleave 40 -> 46, Null Tether 30 -> 36 and pull 3 -> 4, Unmaking 100 -> 110, Brushstroke 55 -> 48 (split 15 -> 12),
    Final Calligraphy 105 -> 95 and blind 2.0 -> 1.5 s: Oblivion 54%, Shiori 58%, Tempo 51% (each x 19 opponents x 3
    x both sides). Sweep 217/217 clean.
    Committed `e8e4326`.
  - Basic attacks (2026-10-30): MOBA controls in hero mode (right-click an enemy or unit to attack it,
    A + click attack-move, S stop; a cast pauses the attack, moving cancels the wind-up). Melee swing 13 dmg / 1.2 s
    at 2.6 m, ranged homing bolt 10 / 1.0 s at 6.5 m; blind misses, stun stops, silence/root do not. Code
    `src/attacks/` (spec per kit by `kit.melee`, `Attacker`, `AttackFx`), wiring in heroMode.ts, duel.ts
    (`damagePlayer`, AI + autopilot attack when nothing can be cast; ranged AI holds within attack range),
    `HitOptions.attack`. Off in network duels (server relays only spell slots). Docs `docs/architecture/attacks.md`.
    Tournament `_tourney(2)` with attacks (melee 16 then 13): avg fight 22 s (was ~40), no timeouts; 38-64% except
    Brannoc 83, Mortis 29, Kaia 34 (noise about +-8). Retune waits for the kit redesign commit (one joint pass).
  - Duel arenas (2026-10-30): five arenas picked at random per round: Night Temple (the old ring),
    Frostfall Lake, Ember Caldera, Verdant Glade, Sky Ruins. Registry `src/arenas/` (one file each), design
    `pipeline/designs/arenas.md`, docs `docs/architecture/arenas.md`, sheet `docs/arenas/arenas-five_sheet.jpg`.
    Duel wiring: `Duel.arenaChoice`, `useArena`, `host.setStage` (main.ts), `arena.showGround`; network duels pick
    from a hash of the match id (`match.ts` passes `arena: m.id`), no server change. Each arena ran Sirix vs Opaline
    AI duels with no timeouts (38-41 s). Live site still has only the temple (deploy freeze).
    Refinement round 1 (3 workers, notes in the design sheet): every arena got a detailed floor, a specific edge and a
    backdrop; review fixed temple rubble colours, brazier glow, black silhouettes, bright snow/ice/moss and glare.
    Re-checked: duels 38-43 s, no timeouts; sheets `docs/arenas/arenas-five_sheet.jpg`, `arenas-gameplay_sheet.jpg`.
  - Oblivion v2 (2026-10-30): the game's Oblivion is now the heavier model: `hero_figures.py` look `void` (great-helm,
    spiked pauldrons on shoulder caps, chest rift core, fists round the sword grip, tattered cape on a clasp bar,
    floating shards, wider sword); the first model is kept as look `void_v1`. Compare sheets
    `docs/heroes/void-v2-compare_sheet.jpg`, `void-v2-ingame_sheet.jpg`. A Meshy model was tried and dropped; the
    rig tool `blender/heroes/meshy_rig.py` stays (the Meshy files in `blender/meshy/` are not committed).
  - Final balance pass (2026-10-30, committed): full 20-hero tournament (`_tourney`, every ordered pairing).
    Run 1 (3 reps): Vesper 70, Cantor 68, Ada 64, Opaline 61 high; Isolde 33, Sefu 34, Lyra 35, Zephyr 37 low.
    Three tuning rounds (damage only, in each spell's `default<Name>()`): Hemolance 53 -> 47, Sanguine Eclipse slam
    120 -> 110, Discordant Note 50 -> 47, Crescendo 100 -> 95, Clockwork Rivet Shot 55 -> 50, Gearfall 125 -> 115,
    Prism Bolt 45 -> 42, Spectrum Lance 125 -> 118, Rime Spear 50 -> 53, Winter's Crown 125 -> 130, Frostfern Field
    56 -> 58, Sand Lash 50 -> 53, Quicksand 45 -> 48, Tomb of Kings 125 -> 130, Starshot 52 -> 55, Celestial Hunt
    135 -> 138, Gale Edge 40 -> 45, Thousand Winds 125 -> 132, Rivet Shot 46 -> 50, Forgefall 115 -> 122, Volatile
    Flask 45 -> 49, Grand Transmutation gold 80 -> 86, Bloom Lash 50 -> 54, World Blossom 125 -> 130, Brushstroke
    48 -> 45. Final run (4 reps, 152 fights per hero, no timeouts): Vesper 46, Brannoc 59, Isolde 59, Lyra 52, Vex
    55, Kaia 49, Sefu 47, Nyx 43, Fenna 55, Auriel 44, Marin 51, Zephyr 53, Mortis 54, Ada 41, Sirix 41, Cantor 43,
    Opaline 43, Oblivion 61, Shiori 45, Tempo 58. Run-to-run noise is about +-6 points. Hero pages and the heroes README
    carry the new numbers.
- **Combat mechanics** (user 2026-10-29; plan `pipeline/designs/mechanics.md`; used by waves 3-5 only, the 11 existing
  heroes stay as they are). Engine built in 4 steps, committed in `0cd338d`:
  1. Statuses: `HitOptions.status` (stun, root, slow, silence, blind, knockup), `src/effects/status.ts`, markers
     `parts/status.ts`; AI obeys them and prefers `cc` spells. Zone-hit fix in 6 spells.
  2. Shield / heal / dash (`ctx.shieldSelf`, `healSelf`, `moveCaster`, `parts/shield.ts`), melee support
     (`HeroKit.maxHp`, `melee`, `HeroSpell.dash`). Duel side-bias fix: `opponentHit` checks the hit's own cast.
  3. Skillshots: `ctx.projectile` (pierce, bounce, split; `src/effects/projectile.ts`, `parts/bolt.ts`); duel filters
     accept projectile hits; AI dodges ~65%.
  4. Summons: `ctx.summon` (melee, ranged, turret; `src/effects/summon.ts`, `parts/minion.ts` with a pluggable look);
     AI shoots the hero first; hero-mode line aim (`HeroSpell.aim: 'line'`); hero-mode recast keeps the old instance.
  Test kits (not in the roster): `vfx.testKits.melee` / `ranged` / `summon`; test spells in category
  `test: mechanics`. Duel recipe for kit objects: comment above `Duel.start()`. Results: melee 59%, ranged 59%,
  summoner 48%. Budgets: `kit-common.md` (Summon budget). Network duels ignore shields, dashes, projectiles and
  summons for now (phantom units on the player side): the sync goes to the multiplayer session, which holds off
  `arena.ts`, `heroMode.ts`, `duel.ts` and `targeting.ts` until told.
  Melee heroes: Zephyr, Sirix and Oblivion (mechanics.md 2b).
  After the engine (new AI targeting, per-cast dodge rule): 11-hero tournament `_tourney(3)` = 330 fights, 0 timeouts,
  wins out of 60: Vesper 45 (75%, outlier), Kaia 35, Nyx 33, Auriel 32, Marin 32, Brannoc 29, Lyra 29, Vex 27,
  Fenna 24, Isolde 23, Sefu 21 (35%). Vesper checked: dodges against her casts are normal on both sides, so it is
  balance, not a filter leak. Left for the planned balance pass after waves 3-5. Sweep 181/181 (known
  corpse-finger quirk only).

## Blocked
- Nothing.

## Waiting on you
- Nothing blocking (2026-11-09). Push and deploy happen only when you ask:
  - Push: `git push origin feat/particle-editor:main`. GitHub `main` and the live site are both at `56b9f2b` (2026-11-10); nothing waits to be pushed.
    All commits are authored as Dextonek (old history in `refs/backup/before-dextonek`).
  - Deploy: `npm run cf:deploy` (drops every live WebSocket: running matches end). Live is `755ce08`.
- Play online: https://arena-of-kits.arenachamp.workers.dev in two browsers (online accounts start empty).
- Try it in two windows: `npm run dev`, then http://localhost:5173/game.html twice (see the guide's duel game section).

## Known look issues (small)
- Duel game: not cheat-proof (clients report their own hits); a reload during a match forfeits it; no mirror
  matches (one effect per spell label); projectiles fly through pillars (sight is checked at the cast); a pillar can
  hide a hero from the high camera. The kit balance numbers predate the ring's cover: re-run the duel tournament.
- Duel v1: the opponent uses one telegraph set at a time (a new cast replaces the old zones); it never dodges; the
  two heroes can't share a kit. Not watched in real time (the browser pane doesn't animate while hidden).
- Hero figures: poses are procedural (walk swing, one casting arm); not checked closely from the gameplay camera.
  Isolde's back still glows fairly bright (ice fan emission + pale robe).
- Volatile flask: a faint stain is still on the floor at 1.75 (gone at 1.8).
- Hero mode: a hero who walks during Crimson Pact leaves the heart behind; the follow camera centres on the hero, so
  the ultimate's moon sits at the top edge unless you zoom out with the wheel. With overlapping spells, only the
  newest one's danger zones are drawn, and one screen-feedback state wins per frame (an impact frame, else the
  strongest darken/whiteout).
- Sweep flake (2026-10-29, not reproduced): one sweep run reported errors for abyssal angler, supercell, world tree
  rising, hourglass of ages and midnight circus; the error text was not captured. Each passed alone, the same chunk
  passed when re-run, and a fresh full sweep passed 128/128. If it comes back, capture `r.errors[0]`.
- Thorn garden: the thicket thorns still read a little thin from far away.
- Sanguine eclipse: the blood sphere keeps a small specular highlight.
- World tree rising: the 6.2-8 s canopy shot frames only the upper tree (the 17-21.8 s wide shot shows the full scale).
- Supercell: the enemies take a light violet tint from the arena hit flash during the vortex ticks.
- Thousand-cut iaido: the 2.8 s blade glint star is still a bit large.
- Ophanim descent: the opening omen shot (0-3 s) is sparse: dark sky, small clouds, the caster's head at the frame edge.
- `corpse finger gravity pull` (old set piece, untouched): `selfTest` reports 19 singular frames only when run
  longer than its own length (7 s); it passes at 6.5 s. Something scales to 0 after the effect ends.
- Event horizon: the lens bends the disk's tips into two small leaf shapes at the disk ends (likely the lens bending the disk tips; kept).
- Hyperion railgun: the arena telegraph line shows as a red slab in the low cutscene shots (arena owned).
- Batch 2: mammoth spirits cover the caster at the start; the djinn could be bigger; murder of crows leaves
  heavy dark smoke at the targets; colossus drop's 12 s falling shot is a fireball more than a mech.
- Open-theme batch: glitch purge reads small at gameplay distance; jellyfish chain lightning is faint; checkmate's
  ivory tile edges catch white specular highlights; genesis collapse's orbit-impact ring blooms bright (intended
  whiteout beat) and the 43-47 s orbit shot was not re-framed after the planet grew.
- Nine tail foxfire: the cream tail tips bloom a little. Flying swords: the giant sword reads thin. Heavenly palm:
  the hand is cartoonish. Thunder drums: the converging strike is white-heavy at D.
- Jade dragon ascension: a faint glow remains where the body coil turns edge-on near the neck, and the hold glint
  briefly sits over the snout. The impact centre is still near white. The head is a camera-facing drawing, so it
  shows the same profile from every side.
- Taiji thunder seal: the strike frame still blooms white round the target for ~2 frames (partly the arena's hit
  flash, see weapon attacks). The design's nova hit on nearby enemies is not possible in `enemy` mode, so it is
  visual only.
- The red danger-zone rings dominate the ground sigils of every targeted spell (global telegraph look).
- Weapon auras: the ice sword's frost ring reads a bit heavy from the low front camera; hammer eye/bell flares are
  depth-test-off sprites and show through the head from behind (turntable). Kit wish: a `reveal` / travelling-band
  uniform on `FlowRibbon` (the dragon sword and guandao fake it with group scaling and overlapping pieces).
- Weapon attacks: the arena's hit flash (white, bloomed) briefly swallows the impact VFX on the enemy; the hero
  slides during the dash (no leg walk cycle); poses are hand-keyed (no IK), so the off-hand never touches the weapon.
- Glacial ricochet / abyssal gaze: the lightning arcs are 1px lines and read thin.
- Violet severance: from the default side camera the beam is still fairly thin, and the dark outline only shows
  up close; the beam runs flat at hand height, so it passes the target at 1.5 m instead of chest height.
- Spinning crane kick: surrounding enemies still look pale under the jade light.
- Starfall's `dust` emitter is never burst (harmless).
- FinishPass impact-frame also fires on every earthquake pulse.

- Zone hits that skip a position check at impact: `aegisWall`, `judgementOfDawn` (loop `ctx.targets`, chosen at cast),
  `whirlpool`, `leviathansWaltz` (`victims`, frozen at cast), `graspOfTheDeep` tick, `eclipseExecution`. An enemy that
  walks out of the zone before impact is still hit. The duel hides it (`opponentHit` re-checks the telegraph); hero
  mode does not. Fix: re-check position at impact like `overgrowth.eachInside`. Planned with the status-effect work.
- `docs/architecture/effects-and-parts.md` has no sections yet for the wave 1 parts files (storm, sand, shadow).

## Notes
- The browser pane only animates while visible; checks pause the loop (View → paused) and step with
  `vfx.step(1/60)` + `vfx.render()`. Screenshots can show a stale frame when the pane is hidden.
- Brightness rules: emissive ≤ 1, additive opacity ≤ 0.5, bloom threshold ≥ 0.8, mid-tone colours for lit surfaces,
  `setRGB`/`setHSL` are linear (pass `THREE.SRGBColorSpace`), PointsMaterial needs `softDotTexture()`.

## Next step candidates
- **v4 batches 2-4** ([kits-v4.md](../pipeline/designs/kits-v4.md) build order), each led by its engine pieces;
  Nyx's stealth last. Then refresh the hero catalog, and test online with two players and on a phone.
- Run `/forge-vfx` on more video recipes: `d-kler-1-singularity-*` (black hole), `g-castorice-*` (cutscene finishers
  need a scripted camera, which the kit does not have yet), `f-swipe-*` (smoke slashes), `g-dark-lord-slash`.
- A cutscene camera part (shot list: close → wide → ground → held reveal, whip-pan smears) for the §10 finishers.
- Forge the new tutorial recipes, e.g. `h-onetupthree-ember-blade-slash`, `h-beyondfx-botw-bomb-explosion`,
  `h-onetupthree-mech-self-destruct`, and from batch j `j-lelu-twisted-wind-tornado`, `j-cghow-outlined-stylized-bolt` (the black outline also fixes the thin-arc issue).
- Run `/forge-vfx` on more library recipes, e.g. `5 random ground`, `a-lol-ashe-enchanted-crystal-arrow`,
  `b-genshin-raiden-musou-isshin`, and on the user's reference videos (batch d).
- Export: PNG frame / WebM recording / sprite sheet (to use the effects in other engines and 2D games).
- Save/load effect settings as JSON.
- Shared `Debris` class (duplicated in ~5 spell files).
