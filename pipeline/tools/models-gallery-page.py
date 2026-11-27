"""
The gallery of every model (2026-11-27, the user: "lets look at all the models we did"): one self-contained page, the pictures
drawn by pipeline/tools/models-gallery.py, each model's triangles, materials and file size from the glb itself, and a mark on
those over the budgets of .claude/skills/model-budget.

    python -I pipeline/tools/models-gallery-page.py <thumbs folder> [out.html]

Default out: docs/models/gallery.html.
"""
import base64
import glob
import html
import io
import json
import os
import struct
import sys
from datetime import date

from PIL import Image

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
THUMBS = os.path.abspath(sys.argv[1])
OUT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(ROOT, "docs", "models", "gallery.html")
MODELS = os.path.join(ROOT, "public", "models")

# Things the heroes summon or carry, kept in heroes/ beside them.
HERO_PROPS = {"door", "feasttable", "ink_crane", "pine_full", "pine_sapling", "pine_young", "sheep", "skeleton", "stump", "turret"}
TOWER_BEASTS = {"cart", "crab", "golem", "hound", "mite", "root", "stag", "wisp", "wraith"}


def stats(path):
    b = open(path, "rb").read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    tris = sum((j["accessors"][p["indices"]]["count"] if "indices" in p else j["accessors"][p["attributes"]["POSITION"]]["count"]) // 3
               for m in j.get("meshes", []) for p in m["primitives"])
    return tris, len(j.get("materials", [])), os.path.getsize(path) // 1024, bool(j.get("skins"))


def group(rel):
    top, name = rel.split("/")[0], rel.split("/")[-1][:-4]
    if top == "heroes":
        if name.endswith("_v4"):
            return "Heroes (the fourth style, in the game)"
        if name in HERO_PROPS:
            return "Heroes' summons and props"
        return "Heroes, older styles (kept for ?figs=old)"
    if top == "tower":
        return "The Climb's beasts and things" if name in TOWER_BEASTS else "The Climb's people (by chapter)"
    if top == "arenas":
        return "Arena landmarks" if "/landmarks/" in rel else "Arena sets and backdrops"
    return {"bosses": "Raid bosses", "raid": "Raid stage pieces", "weapons": "Weapons (the VFX tool)", "showpiece": "Showpiece creatures"}.get(top, top)


ORDER = ["Heroes (the fourth style, in the game)", "Heroes' summons and props", "The Climb's people (by chapter)", "The Climb's beasts and things",
         "Raid bosses", "Raid stage pieces", "Arena landmarks", "Arena sets and backdrops", "Showpiece creatures", "Weapons (the VFX tool)",
         "Heroes, older styles (kept for ?figs=old)"]


def over(g, tris, kb):
    """Over the model-budget skill's starting budgets?"""
    if g.startswith("Showpiece"):
        return tris > 60000 or kb > 1536
    if g.startswith(("Heroes (the fourth", "The Climb", "Raid bosses")):
        return tris > 30000 or kb > 600
    return False


cards = {}
for f in sorted(glob.glob(os.path.join(MODELS, "**", "*.glb"), recursive=True)):
    rel = os.path.relpath(f, MODELS).replace("\\", "/")
    png = os.path.join(THUMBS, rel[:-4].replace("/", "__") + ".png")
    if not os.path.exists(png):
        continue
    im = Image.open(png).convert("RGB")
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=80)
    g = group(rel)
    tris, mats, kb, skinned = stats(f)
    cards.setdefault(g, []).append((rel, base64.b64encode(buf.getvalue()).decode(), tris, mats, kb, skinned, over(g, tris, kb)))

total = sum(len(v) for v in cards.values())
heavy = sum(1 for v in cards.values() for c in v if c[6])
parts = []
for g in ORDER + [k for k in cards if k not in ORDER]:
    if g not in cards:
        continue
    items = cards[g]
    old = g.startswith("Heroes, older")
    body = "".join(
        f'<figure class="card{" heavy" if hv else ""}"><img loading="lazy" src="data:image/jpeg;base64,{b64}" alt="{html.escape(rel)}">'
        f'<figcaption><b>{html.escape(rel.split("/")[-1][:-4].replace("_", " "))}</b>'
        f'<span>{tris / 1000:.1f}k tris · {kb} KB · {mats} mat{"" if mats == 1 else "s"}{" · rigged" if sk else ""}</span>'
        f'{"<em>over budget</em>" if hv else ""}</figcaption></figure>'
        for rel, b64, tris, mats, kb, sk, hv in items)
    head = f'{html.escape(g)} <small>{len(items)}</small>'
    parts.append(f'<details{"" if old else " open"}><summary><h2>{head}</h2></summary><div class="grid">{body}</div></details>')

page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>All the models</title>
<style>
:root {{ --bg:#16140f; --card:#211e18; --ink:#eee8dc; --dim:#a39b8c; --line:#3a352c; --warn:#e0a040; }}
body {{ margin:0; background:var(--bg); color:var(--ink); font:15px/1.45 system-ui, sans-serif; }}
main {{ max-width:1400px; margin:0 auto; padding:20px 16px 48px; }}
h1 {{ font-size:24px; margin:0 0 4px; }} .sub {{ color:var(--dim); margin:0 0 14px; }}
summary {{ cursor:pointer; list-style:none; }} summary::-webkit-details-marker {{ display:none; }}
h2 {{ display:inline-block; font-size:18px; margin:22px 0 10px; }} h2 small {{ color:var(--dim); font-weight:400; margin-left:6px; }}
details:not([open]) h2::after {{ content:" (tap to open)"; color:var(--dim); font-size:13px; font-weight:400; }}
.grid {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:10px; }}
.card {{ margin:0; background:var(--card); border:1px solid var(--line); border-radius:10px; overflow:hidden; }}
.card.heavy {{ border-color:var(--warn); }}
.card img {{ width:100%; aspect-ratio:1; display:block; }}
figcaption {{ padding:6px 8px 8px; }} figcaption b {{ display:block; font-size:13px; text-transform:capitalize; }}
figcaption span {{ display:block; color:var(--dim); font-size:12px; }} figcaption em {{ color:var(--warn); font-size:12px; font-style:normal; font-weight:600; }}
</style></head><body><main>
<h1>All the models</h1>
<p class="sub">Every model in the game's files on {date.today().isoformat()}: {total} of them, each drawn from the front three-quarter. Under each, its
triangles, file size and materials. A yellow frame marks one over the budgets (a fighting figure about 30k triangles and 600 KB; a
showpiece creature 60k and 1.5 MB): {heavy} of them. The older hero styles are folded away at the bottom.</p>
{''.join(parts)}
</main></body></html>"""
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, "w", encoding="utf-8").write(page)
print(f"WROTE {OUT} {os.path.getsize(OUT) // 1024} KB, {total} models, {heavy} over budget")
