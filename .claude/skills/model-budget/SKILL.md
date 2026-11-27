---
name: model-budget
description: Keep a model light enough for phones - triangle, material and file-size budgets for Arena of Kits' glb models, and how to cut a heavy one (decimate, remesh coarser, drop hidden faces, merge materials) without losing its silhouette. Trigger - "make the model lighter", "too heavy on phones", "reduce polys", "LOD", "the glb is too big", /model-budget.
---

# model-budget

How heavy a model may be here, and how to make one lighter without the user seeing a difference. General craft adapted from the
MIT-licensed blender-skills pack (`asset-optimization`, `lod-pipeline`, `retopology`; see `../THIRD_PARTY.md`), set to this
game's numbers: a three.js web game that must run on phones.

## What models weigh now (measured 2026-11-27 from `public/models/`)

| Kind | Triangles | Materials | File |
|---|---|---|---|
| Heroes (`heroes/*_v4.glb`, skinned) | 19k to 29k (middle 27k) | 8 to 12 | 350 to 530 KB |
| The Climb's figures and things (`tower/*.glb`) | 11k to 29k (middle 25k) | about 9 to 12 | about 450 to 530 KB |
| Arena sets (`arenas/*.glb`) | 7.5k to 106k | 4 to 12 | 190 to 800 KB |
| Showpiece creatures (`showpiece/*.glb`) | 61k to 69k | 5 to 9 | 450 to 510 KB |

Since 2026-11-27 every figure built by `blender/heroes/realkit.py` (heroes and the Climb's people) is held to 30k by its
finish step (`Real._budget`: over 30k, its own pieces are thinned to 28.5k, the body untouched); the showpiece creatures were
thinned in their builders (`blender/creatures/`).

Starting budgets (a guide; the user's eye and the phone's frame decide):
- A figure that fights (hero, boss, beast): **at most about 30k triangles, 12 materials, 600 KB**. Many on screen at once (a pack,
  an army) want half that.
- A prop or a set piece: what its size on screen deserves; a thing the camera sees as a few pixels needs a few hundred triangles.
- A showpiece creature seen large on a page: **aim for under 60k triangles and under 1.5 MB**. The three now are two to five times
  that were (a voxel remesh fine enough for the head's detail spread the same density along a ten-metre body).

Measure a file's triangles and materials with the script at the bottom; measure what it costs in a frame with
`python pipeline/tools/perf.py census` (who the draw calls belong to) and the `phone` profile (`docs/pipeline/performance.md`).
A measurement that decides something runs through `python pipeline/tools/heavy.py run -- <command>` with no other agent running.

## Where the weight goes, and the fix

| Weight | Fix |
|---|---|
| The whole skin at the density the face needs | Remesh coarser, then put detail back only where the eye goes (head, claws); or decimate the body more than the head (a vertex group on the Decimate modifier) |
| Flat or gently curved surfaces with many faces | Decimate, planar mode (hard things: armour, plates, stone) |
| An organic surface | Decimate, collapse mode, ratio 0.3 to 0.6; never below where the silhouette changes |
| Faces nobody sees (inside a fused body, under a garment, the bottom of a thing on the ground) | Delete them (realkit's export already drops body faces under clothes) |
| Many small parts each with its own colour | One shared material with the colour in the vertices, or a few shared ones; each material is a draw call |
| A detail of a few pixels on screen (rivets, scales, wrinkles) | Leave it out; this style has no detail maps |
| A big file with few triangles | Images inside it: smaller, JPEG at 80, or none (this style needs none) |

Keep the source of truth in the builder: the reduction is a step in the script (a parameter, e.g. a remesh voxel size or a
decimate ratio), not a hand edit of the exported file.

## Without losing the look
1. A still of the model before, from the game's camera at the size it is seen, and close.
2. Reduce in one step, then the same stills after. Lay them side by side.
3. The silhouette must not change; a curve that turns into corners, a horn that loses its point, a face that goes soft is too far:
   go back a step. Shading seams and dents on a smooth skin: weld, recalculate normals, smooth again.
4. Skinned figures: test a few clips after (`pipeline/tools/v4-clips.js`); faces at the joints are what bend.
5. Show the user the before-and-after sheet with the numbers (triangles, file size) under each.

Levels of detail (a lighter copy for far away) only when the same model is often both near and far and many at once (a crowd, an
army). Name them `<name>_lod1.glb` and show both at the distance they swap.

## Measure a glb

```python
import json, struct, sys, os
def stats(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n])
    tris = sum((j['accessors'][p['indices']]['count'] if 'indices' in p else j['accessors'][p['attributes']['POSITION']]['count']) // 3
               for m in j.get('meshes', []) for p in m['primitives'])
    return {'tris': tris, 'materials': len(j.get('materials', [])), 'KB': os.path.getsize(path) // 1024}
for p in sys.argv[1:]: print(os.path.basename(p), stats(p))
```
