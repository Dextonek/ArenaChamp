"""
Check stills of glb models (2026-11-27, for before-and-after sheets: .claude/skills/model-budget). In Blender, headless:

    D:/blender/blender.exe --background --factory-startup --python pipeline/tools/model-stills.py -- <out folder> <a.glb> [b.glb ...]

Writes <out>/<name>.png: three views side by side, 420 x 520 each: the front, three-quarter from the front, and the head (the top
fifth) close in three-quarter. Framed by the meshes as drawn (the bones' display shape left out), the light of the gallery.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
OUT, FILES = os.path.abspath(args[0]), args[1:]
os.makedirs(OUT, exist_ok=True)
W, H = 420, 520


def bounds(obs, top=0.0):
    dg = bpy.context.evaluated_depsgraph_get()
    shapes = {pb.custom_shape for a in obs if a.type == "ARMATURE" for pb in a.pose.bones if pb.custom_shape}
    pts = []
    for o in obs:
        if o.type != "MESH" or o in shapes or any(c.name.startswith("glTF_not_exported") for c in o.users_collection):
            continue
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        pts += [ev.matrix_world @ v.co for v in me.vertices]
        ev.to_mesh_clear()
    zmax = max(p.z for p in pts)
    zmin = min(p.z for p in pts)
    if top:
        # the head: the top of the figure near its middle line (in the T-pose the arms reach out at shoulder height)
        h, cx = zmax - zmin, sum(p.x for p in pts) / len(pts)
        head = [p for p in pts if p.z > zmax - h * top and abs(p.x - cx) < h * 0.1]
        pts = head or [p for p in pts if p.z > zmax - h * top]
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    return (lo + hi) / 2, max((hi - lo).length / 2, 0.05)


for f in FILES:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items} else "BLENDER_EEVEE"
    sc.render.resolution_x, sc.render.resolution_y = W, H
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
    sc.collection.objects.link(cam)
    sc.camera = cam
    bpy.ops.import_scene.gltf(filepath=f)
    obs = list(sc.objects)
    name = os.path.basename(f)[:-4]
    tiles = []
    for i, (d, top) in enumerate(((Vector((0, -1, 0.12)), 0.0), (Vector((0.6, -1, 0.3)), 0.0), (Vector((0.55, -1, 0.15)), 0.14))):
        mid, r = bounds(obs, top)
        d = d.normalized()
        dist = r / math.sin(math.radians(28) / 2) * 1.0
        cam.location = mid + d * dist
        cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
        cam.data.clip_start = dist / 1000
        sc.render.filepath = os.path.join(OUT, f"{name}.{i}.png")
        bpy.ops.render.render(write_still=True)
        tiles.append(sc.render.filepath)
    import numpy as np
    sheet = np.zeros((H, W * 3, 4), dtype=np.float32)
    for i, t in enumerate(tiles):
        img = bpy.data.images.load(t)
        px = np.empty(W * H * 4, dtype=np.float32)
        img.pixels.foreach_get(px)
        sheet[:, i * W:(i + 1) * W, :] = px.reshape(H, W, 4)
        os.remove(t)
    out = bpy.data.images.new("sheet", W * 3, H)
    out.pixels.foreach_set(sheet.reshape(-1))
    out.filepath_raw = os.path.join(OUT, f"{name}.png")
    out.file_format = "PNG"
    out.save()
    print(f"STILL {name}")
