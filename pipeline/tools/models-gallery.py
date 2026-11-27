"""
A picture of every model in public/models/ (2026-11-27, the user: "lets look at all the models we did"), for the gallery page
(pipeline/tools/models-gallery-page.py). Run in Blender, headless:

    D:/blender/blender.exe --background --factory-startup --python pipeline/tools/models-gallery.py -- <out folder> [size]

One PNG a model, `<folder>__<name>.png`, three-quarter from the front (a figure's front is +z in three.js, -Y here) and a little
above, framed to its bounds; a model already drawn is skipped, so a run cut short picks up where it stopped. The animation pack
(anim/ual.glb) and the borrowed wielder (figures/hero.glb) are left out.
"""
import glob
import math
import os
import sys

import bpy
from mathutils import Vector

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(args[0]) if args else os.path.join(ROOT, "docs", "models", "thumbs")
SIZE = int(args[1]) if len(args) > 1 else 360
os.makedirs(OUT, exist_ok=True)
SKIP = {"anim/ual.glb", "figures/hero.glb"}


def stage():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items} else "BLENDER_EEVEE"
    sc.render.resolution_x = sc.render.resolution_y = SIZE
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.11, 0.105, 0.1, 1)
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.4
    sc.world = w
    for name, rot, energy in (("key", (0.85, 0.15, -0.5), 3.2), ("fill", (1.2, 0.0, 2.4), 1.0), ("rim", (2.4, 0.0, 3.1), 1.6)):
        light = bpy.data.objects.new(name, bpy.data.lights.new(name, "SUN"))
        light.data.energy = energy
        light.rotation_euler = rot
        sc.collection.objects.link(light)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.lens = 50
    cam.data.clip_end = 5000
    sc.collection.objects.link(cam)
    sc.camera = cam
    return cam


def frame(cam, obs):
    # the bounds of the meshes as drawn (a skinned figure's own box is not where its posed skin is: the figures came out tiny)
    lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    dg = bpy.context.evaluated_depsgraph_get()
    # (the glTF importer adds a sphere two metres wide as the bones' display shape; it is never drawn, but it framed every
    # rigged figure small)
    shapes = {pb.custom_shape for a in obs if a.type == "ARMATURE" for pb in a.pose.bones if pb.custom_shape}
    for o in obs:
        if o.type != "MESH" or o in shapes or any(c.name.startswith("glTF_not_exported") for c in o.users_collection):
            continue
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        for v in me.vertices:
            p = ev.matrix_world @ v.co
            lo = Vector(map(min, lo, p))
            hi = Vector(map(max, hi, p))
        ev.to_mesh_clear()
    if lo.x > hi.x:
        return False
    mid, r = (lo + hi) / 2, max((hi - lo).length / 2, 0.05)
    d = Vector((0.55, -1.0, 0.45)).normalized()
    dist = r / math.sin(math.radians(36) / 2) * 0.98
    cam.location = mid + d * dist
    cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    cam.data.clip_start = max(0.001, dist / 1000)
    return True


files = sorted(glob.glob(os.path.join(ROOT, "public", "models", "**", "*.glb"), recursive=True))
done = 0
for f in files:
    rel = os.path.relpath(f, os.path.join(ROOT, "public", "models")).replace("\\", "/")
    if rel in SKIP:
        continue
    out = os.path.join(OUT, rel[:-4].replace("/", "__") + ".png")
    if os.path.exists(out):
        continue
    cam = stage()
    try:
        bpy.ops.import_scene.gltf(filepath=f)
    except Exception as e:  # noqa: BLE001
        print(f"FAIL {rel} {e}")
        continue
    obs = [o for o in bpy.context.scene.objects if o.type in {"MESH", "ARMATURE", "EMPTY"}]
    if not frame(cam, obs):
        print(f"EMPTY {rel}")
        continue
    bpy.context.scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
    done += 1
    print(f"DREW {rel}")
print(f"GALLERY {done} drawn")
