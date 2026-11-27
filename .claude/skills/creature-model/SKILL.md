---
name: creature-model
description: Make or rework a creature or beast model for Arena of Kits (the showpieces' dragons and eye, the Climb's beasts, bosses' bodies) in Blender by script, from references to one continuous skin, checked in the game's camera. Trigger - "make a creature", "a dragon / beast / monster model", "the head looks wrong", "match this reference", /creature-model.
---

# creature-model

How a creature is made here. It joins what the user has accepted and rejected (CLAUDE.md, "Creatures are real 3D models with one
continuous body") with general creature craft, adapted from the MIT-licensed blender-skills pack (`creature-artist`,
`reference-image-match`, `visual-match-checklist`; see `../THIRD_PARTY.md`). The rules of `docs/ART_BIBLE.md` win over anything here.

## 0. Before anything
- Read `docs/ART_BIBLE.md` (mythic and elegant, never cartoon-goofy) and, for a hero's people or a beast of a realm, its place in
  `docs/lore/LORE.md`.
- Find the builder. Showpiece creatures: `blender/creatures/<kind>.py` (header says how to run it), drawn by
  `src/showpiece/stage3d.ts`; docs `docs/architecture/showpiece.md`. Heroes' kit and shared helpers: `blender/heroes/realkit.py`,
  `figkit.py`. Everything is built by a Python script, not by hand in Blender's window: a change is a change to the script.
- Blender runs headless (`D:/blender/blender.exe --background --factory-startup --python <script> -- <args>`) or through the
  Blender MCP (`execute_blender_code`): one agent at a time on it.

## 1. References first (written down before any modelling)
The first dragon heads were rejected (a catfish, then a toy) until real references came first. So:
- Look at several references: real animals for the anatomy, and fantasy art and sculpture for the form (the dragon took the
  Summer Palace bronzes, Kowloon's stone dragon, Hokusai, Chen Rong, temple roofs). Never commit other people's pictures; name
  them in the builder's header instead.
- Write a short analysis in the builder's header (or the design note) before building:

| Look at | Write down |
|---|---|
| Silhouette | the shape that reads from far off (wingspan, the head's wedge, a long neck) |
| Proportions | head : neck : body : tail, leg length, as ratios |
| Head | skull, snout, brow, eyes, jaw, ears, horns: where each sits and how big |
| Character | predator / guardian / sage (lean and angular, or massive): what the pose and the forms say |
| Colours | 4 to 6 flat colours from the palette, gold where it is trimmed, one glow at most |

- The look in this project: lean and angular, eyes sunk under a hard brow, clean forms, one flat colour a part, smooth shading, no
  detail maps, gold on the edges, one glow (the eyes). Soft round forms read as a toy.

## 2. Anatomy, even for fantasy
- A skeleton before the skin: where the spine, shoulders, hips and every joint are, and how it moves (the showpiece dragon bends
  along a path in code, so it lies straight along +X; a rigged beast needs joints with room to bend).
- Four legs: the elbow points back, the "front knee" is the wrist, the true knee (stifle) bends forward, the hock bends back. A
  predator carries its mass forward (heavy shoulders), prey at the rear (heavy haunches). The neck meets the shoulders at an angle,
  not straight up.
- Wings are arms: arm, long forearm, the fingers spread in the membrane (a dragon's span 3 to 5 times its body). Wing roots at the
  shoulder, a big chest for flight muscles. The wing's shape is what reads at a distance: it comes before body detail.
- Detail where the eye goes: head, eyes, claws, the wing's edge. Less on the belly and inside the legs.

## 3. Build: forms, then one skin
1. Primary masses as overlapping forms (skull, snout, brow, cheeks, jaw, neck, body, limbs), in the right proportions.
2. Secondary forms: brow ridges, nose pad, horns, crests, mane, plates, so it is not a smooth sausage.
3. Fuse into one continuous skin (a voxel remesh, as `dragon.py` does), then smooth. Separate pieces only where they really are
   separate (a loose whisker, a horn's gold cap).
4. Colours as flat materials or vertex colours, the parts named; the fewest materials that do it (each is a draw call).
5. Export as the builder does (glTF binary, meshopt). Then the budget: the `model-budget` skill.

## 4. Look at it the way a player will
- A still beside the old version (or beside the reference) at the same angle BEFORE filming or wiring it into a page. The user
  judges by eye: send the picture.
- In the game's or the showpiece's own camera, at the size it is seen, and from the side and front. A silhouette that only works
  close up is not done.
- Rate it against the reference: camera and pose, silhouette and proportions, the head's forms, colours, light. "Match", "Close",
  or "Miss"; every Miss gets one fix; at most three rounds, then show the user what is still off.
- When the look is in doubt, show one creature first and wait for the nod; for a rejected one, having three agents look at it in
  parallel worked before.

## 5. Done means
- The `model-check` skill passes (scale, facing, normals, nothing floating or hidden inside, budget).
- The builder's header says what it is, how to run it, the references and what the user decided.
- `docs/STATUS.md` and, if a player sees it, `src/game/changelog.ts` are updated.
