"""Modela uma coroa clássica (aro + 5 pontas com pérolas + rubis) e renderiza uma volta.
blender -b -P coroa_modelo.py -- saida_dir [n_quadros] [so_um]"""
import bpy, bmesh, math, sys, mathutils
args = sys.argv[sys.argv.index("--") + 1:]
out = args[0]; N = int(args[1]) if len(args) > 1 else 72; so_um = len(args) > 2
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
Z = "/Users/leonamalves/Developer/artcraft/redbull/3d/crown_zip/"
bpy.ops.import_scene.fbx(filepath=Z + "source/Crown.fbx")
objs = [o for o in sc.objects if o.type == 'MESH']
print("meshes", [(o.name, len(o.data.polygons)) for o in objs])
m = bpy.data.materials.new("coroa"); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes["Principled BSDF"]
def tex(nome, cs):
    n = nt.nodes.new("ShaderNodeTexImage"); n.image = bpy.data.images.load(Z + "textures/" + nome); n.image.colorspace_settings.name = cs; return n
c = tex("Crown_BaseColor.png", "sRGB"); nt.links.new(c.outputs[0], bs.inputs["Base Color"])
mt = tex("Crown_Metallic.png", "Non-Color"); nt.links.new(mt.outputs[0], bs.inputs["Metallic"])
rg = tex("Crown_Roughness.png", "Non-Color"); nt.links.new(rg.outputs[0], bs.inputs["Roughness"])
nm = tex("Crown_Normal.png", "Non-Color"); nmap = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(nm.outputs[0], nmap.inputs["Color"]); nt.links.new(nmap.outputs[0], bs.inputs["Normal"])
for o in objs:
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = True
mn = mathutils.Vector((1e9,) * 3); mx = mathutils.Vector((-1e9,) * 3)
for o in objs:
    for v in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(v); mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
cen = (mn + mx) / 2; tam = max(mx - mn); print("dims", mx - mn)
piv = bpy.data.objects.new("pivo", None); sc.collection.objects.link(piv); piv.location = cen
for o in list(sc.objects):
    if o.parent is None and o != piv and o.type in ('MESH', 'EMPTY'):
        o.parent = piv; o.matrix_parent_inverse = piv.matrix_world.inverted()
piv.location = (0, 0, 0); piv.scale = (2.4 / tam,) * 3
# render
eng = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items]
sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in eng else 'BLENDER_EEVEE'
sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = 800, 640
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True
wd.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.42, 0.32, 1); wd.node_tree.nodes["Background"].inputs[1].default_value = 0.9
def luz(nome, loc, energia, cor, tam=3):
    d = bpy.data.lights.new(nome, 'AREA'); d.energy = energia; d.color = cor; d.size = tam
    o = bpy.data.objects.new(nome, d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (mathutils.Vector((0, 0, 0)) - mathutils.Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
luz("chave", (2.5, -4.5, 3.5), 1100, (1, 0.93, 0.82))
luz("recorte", (-3.5, 3, 3), 900, (1, 0.85, 0.6))
luz("frente", (0, -5, 0.5), 400, (1, 0.95, 0.85), 5)
cd = bpy.data.cameras.new("cam"); cd.lens = 60
cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, -7.6, 1.5)
cam.rotation_euler = (mathutils.Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
quadros = [0, 9] if so_um else range(N)
for i in quadros:
    piv.rotation_euler = (0, 0, 2 * math.pi * i / N)
    sc.render.filepath = f"{out}/c_{i:04d}.png"
    bpy.ops.render.render(write_still=True)
print("ok", len(list(quadros)))
