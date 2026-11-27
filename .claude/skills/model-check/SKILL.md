---
name: model-check
description: The check a new or changed 3D model passes before it goes into Arena of Kits - scale, facing, origin, normals, floating or hidden parts, budget, and pictures in the game's camera beside the line-up or the reference - ending in a clear ready / not ready. Trigger - "check the model", "is it ready", "before it goes in the game", after building any glb, /model-check.
---

# model-check

The gate between a built model and the game. General checklists adapted from the MIT-licensed blender-skills pack (`qa-review`,
`validation-checklist`; see `../THIRD_PARTY.md`), cut to what matters for this game's glb models. Visual claims need pictures,
and the verdict is explicit.

## 1. The numbers (from the file, not from memory)
- Triangles, materials, file size: the script in `.claude/skills/model-budget/SKILL.md`, against that skill's budgets.
- Scale in metres: a hero about 1.7 to 2.0 m tall, a door or a crate as big as a real one, a creature as big as its brief says.
- Origin and facing, as its reader expects:
  - heroes (`*_v4.glb`, `src/motion/real.ts`): feet at the origin, the pack's 65 bone names; read the realkit header;
  - hero figures of the older style: z up in Blender, facing -Y (`docs/architecture/models.md`);
  - weapons: origin at the grip's centre, blade along +Y in three;
  - showpiece creatures: lying straight along +X, nose at x = 0 (`blender/creatures/dragon.py`);
  - props placed in the game: their front is +z turned by their yaw, the camera looks north (the front must face the way the game
    turns it; the Climb's facing probes are `pipeline/tools/climb-facing.js`, `climb-doors-face.js`).
- Export: glTF binary; meshopt as the builder sets it (the reader must have the decoder); no cameras or lights in the file.

## 2. The mesh
- Normals out (no faces black from inside, no shading seams on a smooth skin).
- Nothing floating (a part none of whose points touches what holds it), nothing wholly inside another part or under the ground, no
  loose edges or single points. For things placed on the Climb's ground, the props probe measures this against the ground as
  drawn: `pipeline/tools/climb-props-probe.js`.
- One continuous skin where the style says so (the fourth hero style, the creatures): no visible seams between forms that should
  be one body.
- No unused materials; names say what each part is.

## 3. Pictures (always; the user judges by eye)
1. In the game's own camera, at the size it is seen in play (for a hero the hero sheet tools: `pipeline/tools/v4-sheet.js`; for the
   Climb `pipeline/tools/world-shots.py` or `page-shots.py` with a script).
2. A 3/4 view close up, and the side or front where proportions matter.
3. Beside what it must match: a new hero in a line-up next to Sefu and Kaia (CLAUDE.md); a reworked model beside its old version;
   a model from a reference beside the reference.
4. For a figure that moves: a few clips (`pipeline/tools/v4-clips.js`), the joints and the held things.
In a hidden browser pane CSS animations freeze and timers slow: drive the page with steps and inject `*{animation:none!important}`.

## 4. Verdict
Write it like this, and send the pictures with it:

```markdown
## Model check: <name>
**Result:** READY / READY WITH NOTES / NOT READY
**Numbers:** <tris> triangles (budget <n>), <m> materials, <KB> KB
**Pictures:** <paths>
**Blockers:** wrong scale or facing, broken normals, far over budget, a part floating or missing
**To fix:** silhouette or readability in the game's camera, a seam, a pivot
**Small:** names, a slight shading fault
**Next:** <what is done next, and who decides>
```

- Never READY on a visual task without pictures. Re-check after fixes before turning NOT READY into READY.
- A budget overrun needs the user's yes, not a quiet pass.
- The look itself (does it fit the art bible, is it the creature the user meant) is the user's call: READY means the model is
  sound, then the user nods to the look.
