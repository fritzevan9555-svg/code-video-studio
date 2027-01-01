# models/mascot.py - builds a mascot from code, renders 4 angles, exports a GLB
# run: blender -b --factory-startup -P models/mascot.py
import bpy, math, os
from mathutils import Vector

OUT = os.path.abspath("out/mascot"); os.makedirs(OUT, exist_ok=True); os.makedirs("models", exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, hex_, rough=0.45, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    lin = lambda c: ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92
    p.inputs["Base Color"].default_value = [lin(int(hex_[i:i+2], 16) / 255) for i in (0, 2, 4)] + [1]
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat
    return m

def box(name, size, loc, material, bevel=0.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("bevel", "BEVEL"); b.width = bevel; b.segments = 6
    bpy.ops.object.shade_smooth(); o.data.materials.append(material)
    return o

skin, ink = mat("skin", "D97757", 0.5, 0.15), mat("ink", "17120F", 0.15, 1.0)
root = bpy.data.objects.new("mascot", None); bpy.context.collection.objects.link(root)
parts = [box("body", (1.2, 0.6, 0.8), (0, 0, 0.62), skin, 0.12)]
for s in (-1, 1):
    parts.append(box(f"arm_{s}", (0.24, 0.26, 0.2), (s * 0.68, 0, 0.62), skin, 0.07))
    parts.append(box(f"eye_{s}", (0.1, 0.05, 0.2), (s * 0.3, -0.3, 0.72), ink, 0.02))
for x in (-0.43, -0.16, 0.16, 0.43):
    parts.append(box(f"leg_{x}", (0.16, 0.2, 0.32), (x, 0, 0.16), skin, 0.05))

def joint(o, loc):                                             # the part will rotate around this point
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True)
    bpy.context.view_layer.objects.active = o; bpy.context.scene.cursor.location = loc
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
for o in parts:
    if o.name.startswith("arm"): joint(o, (0.58 if o.location.x > 0 else -0.58, 0, 0.62))   # shoulder
    if o.name.startswith("leg"): joint(o, (o.location.x, 0, 0.3))                            # hip
    o.parent = root

stage = mat("stage", "0F6E66", 0.8)
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); bpy.context.object.data.materials.append(stage)  # floor
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 5, 0), rotation=(math.pi / 2, 0, 0))     # wall
bpy.context.object.data.materials.append(stage)
world = bpy.data.worlds.new("w"); bpy.context.scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.05, 0.16, 0.15, 1)             # ambient

def area(loc, power, size, color):                              # lights aim at the face
    l = bpy.data.lights.new("area", "AREA"); l.energy, l.size, l.color = power, size, color
    o = bpy.data.objects.new("area", l); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0.6)) - o.location).to_track_quat("-Z", "Y").to_euler()
area((-2.4, -2.6, 3.0), 300, 0.9, (1.0, 0.86, 0.70))            # key: warm, front left
area((3.0, -2.0, 1.4), 40, 3.0, (0.75, 0.88, 1.0))              # fill: weak and cooler
area((1.6, 2.8, 2.6), 320, 0.8, (1.0, 0.95, 0.9))               # rim: small, behind

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); bpy.context.collection.objects.link(cam)
cam.data.lens = 100; cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 4
cam.location = (0, -5.2, 1.5)
cam.rotation_euler = (Vector((0, 0, 0.5)) - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.dof.focus_distance = (cam.location - Vector((0, -0.3, 0.7))).length

sc = bpy.context.scene; sc.camera = cam
sc.render.engine = "CYCLES"; sc.cycles.samples = 64; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 960, 960
for deg in (0, 35, 90, 180):                                    # turnaround: turn him, not the light
    root.rotation_euler[2] = math.radians(deg)
    sc.render.filepath = f"{OUT}/turn_{deg:03d}.png"; bpy.ops.render.render(write_still=True)

root.rotation_euler[2] = 0
bpy.ops.object.select_all(action="DESELECT")
for o in [root] + parts: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath("models/mascot.glb"), use_selection=True, export_apply=True)
print("DONE", OUT)
