"""Original product renders for ResaleRig, built from scratch in Blender (bpy).
Usage: python3 render.py <scene> <samples> <scale-percent>"""
import bpy, bmesh, math, sys, pathlib
from mathutils import Vector, Matrix
HERE = pathlib.Path(__file__).resolve().parent

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, color, metal=0.0, rough=0.5, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    return m

def screen_mat(path):
    m = bpy.data.materials.new("screen"); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    out = n.new("ShaderNodeOutputMaterial"); em = n.new("ShaderNodeEmission")
    tx = n.new("ShaderNodeTexImage"); tx.image = bpy.data.images.load(str(path))
    gl = n.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.06
    gl.inputs["Color"].default_value = (0.012, 0.012, 0.014, 1)
    add = n.new("ShaderNodeAddShader")
    l.new(tx.outputs["Color"], em.inputs["Color"])
    l.new(em.outputs[0], add.inputs[0]); l.new(gl.outputs[0], add.inputs[1])
    l.new(add.outputs[0], out.inputs["Surface"])
    return m

def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def slab(name, w, d, h, r, m, loc=(0,0,0), bevel=0.012, parent=None, seg=12):
    """Rounded-rectangle prism, centred on x/y, bottom at z=0."""
    pts = []
    for cx, cy, a0 in ((w/2-r, d/2-r, 0), (-w/2+r, d/2-r, 90), (-w/2+r, -d/2+r, 180), (w/2-r, -d/2+r, 270)):
        for i in range(seg+1):
            a = math.radians(a0 + 90*i/seg)
            pts.append((cx + r*math.cos(a), cy + r*math.sin(a)))
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    bmesh.ops.translate(bm, vec=(0,0,h), verts=[v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(m)
    o = bpy.data.objects.new(name, me); o.location = loc
    link(o, parent)
    if bevel:
        mod = o.modifiers.new("bev", "BEVEL"); mod.width = bevel; mod.segments = 4
        mod.limit_method = "ANGLE"; mod.angle_limit = math.radians(40)
    return o

def empty(loc=(0,0,0), rz=0):
    o = bpy.data.objects.new("rig", None); link(o); o.location = loc; o.rotation_euler.z = math.radians(rz); return o

W, D = 3.2, 2.2
def laptop(loc=(0,0,0), rz=0, angle=108, shade="silver", screen="a"):
    rig = empty(loc, rz)
    base_col = {"silver": (0.56,0.58,0.61), "graphite": (0.11,0.125,0.145), "navy": (0.035,0.075,0.14)}[shade]
    alu = mat("alu"+shade, base_col, 1.0, 0.34)
    dark = mat("well", (0.012,0.013,0.016), 0.2, 0.55)
    key = mat("key", (0.018,0.02,0.024), 0.0, 0.42)
    pad = mat("pad"+shade, tuple(c*0.82 for c in base_col), 1.0, 0.27)
    glass = mat("glass", (0.004,0.004,0.005), 0.0, 0.12, 0.6)
    H = 0.11
    slab("base", W, D, H, 0.13, alu, bevel=0.025, parent=rig)
    # keyboard well and keys
    slab("well", 2.82, 1.14, 0.004, 0.05, dark, (0, 0.35, H-0.001), bevel=0, parent=rig)
    rows = [[1]*14, [1]*13+[1.5], [1.5]+[1]*12+[1], [1.8]+[1]*11+[1.7], [2.3]+[1]*10+[2.2], [1.2,1,1,1.2,5.2,1.2,1,1,1,1]]
    heights = [0.11, 0.17, 0.17, 0.17, 0.17, 0.17]
    y = 0.35 + 0.545
    for row, kh in zip(rows, heights):
        gap = 0.026; total = 2.76; unit = (total - gap*(len(row)-1)) / sum(row)
        x = -total/2
        for u in row:
            kw = unit*u
            slab("k", kw, kh, 0.018, 0.025, key, (x+kw/2, y-kh/2, H+0.001), bevel=0.006, parent=rig, seg=4)
            x += kw + gap
        y -= kh + gap
    slab("pad", 1.18, 0.66, 0.004, 0.06, pad, (0, -0.65, H-0.0005), bevel=0.0015, parent=rig)
    slab("notch", 0.46, 0.05, 0.003, 0.02, dark, (0, -D/2+0.028, H-0.001), bevel=0, parent=rig)
    for sx in (-1, 1):
        slab("hinge", 0.42, 0.07, 0.05, 0.025, dark, (sx*1.05, D/2-0.07, H-0.005), parent=rig)
    # lid, modelled closed (hinge at origin, extending toward -y), then opened
    hinge = empty((0, D/2-0.04, H+0.012)); hinge.parent = rig
    hinge.rotation_euler.x = -math.radians(angle)
    LD, T = D-0.04, 0.055
    slab("lid", W, LD, T, 0.13, alu, (0, -LD/2, 0), bevel=0.018, parent=hinge)
    slab("bezel", W-0.07, LD-0.07, 0.004, 0.1, glass, (0, -LD/2, -0.0035), bevel=0, parent=hinge)
    sw, y0, y1, z = W-0.19, -0.15, -LD+0.095, -0.0048
    me = bpy.data.meshes.new("disp")
    verts = [(-sw/2,y0,z), (sw/2,y0,z), (sw/2,y1,z), (-sw/2,y1,z)]
    me.from_pydata(verts, [], [(0,3,2,1)])
    uv = me.uv_layers.new()
    lut = {0:(0,0), 1:(1,0), 2:(1,1), 3:(0,1)}
    for li, loop in enumerate(me.loops): uv.data[li].uv = lut[loop.vertex_index]
    me.materials.append(screen_mat(HERE/f"screen_{screen}.png"))
    link(bpy.data.objects.new("disp", me), hinge)
    return rig

def closed(loc, rz, shade):
    rig = empty(loc, rz)
    col = {"silver": (0.56,0.58,0.61), "graphite": (0.1,0.115,0.135), "navy": (0.025,0.07,0.15), "green": (0.025,0.19,0.13)}[shade]
    alu = mat("c"+shade, col, 1.0, 0.33)
    slab("b", W, D, 0.1, 0.14, alu, bevel=0.025, parent=rig)
    slab("seam", W-0.05, D-0.05, 0.012, 0.12, mat("seam",(0.008,0.008,0.01),0,0.6), (0,0,0.096), bevel=0, parent=rig)
    slab("t", W, D, 0.065, 0.14, alu, (0,0,0.106), bevel=0.02, parent=rig)

def coins(x, y, n, gold):
    for i in range(n):
        jx, jy = math.sin(i*2.3+x*7)*0.014, math.cos(i*1.7+y*5)*0.014
        slab("coin", 0.56, 0.56, 0.062, 0.279, gold, (x+jx, y+jy, i*0.067), bevel=0.014, seg=24)

def studio(target, cam, lens, res, floor=True):
    sc = bpy.context.scene
    wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True
    bg = wd.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.75,0.8,0.86,1); bg.inputs["Strength"].default_value = 0.55
    def area(loc, power, size, color=(1,1,1)):
        l = bpy.data.lights.new("a", "AREA"); l.energy = power; l.size = size; l.color = color
        o = link(bpy.data.objects.new("a", l)); o.location = loc
        o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat("-Z","Y").to_euler()
    area((-3.5,-2.0,5.0), 170, 3.5)
    area((4.5,-1.0,2.5), 70, 2.5, (0.86,0.92,1))
    area((2.5,4.0,2.6), 120, 2.4, (0.5,1.0,0.78))
    area((-4.0,2.5,1.5), 60, 1.5, (0.55,0.7,1.0))
    if floor:
        f = slab("floor", 60, 60, 0.02, 1, mat("f",(0.8,0.8,0.8),0,0.9), (0,0,-0.022), bevel=0)
        f.is_shadow_catcher = True
    c = bpy.data.cameras.new("c"); c.lens = lens
    co = link(bpy.data.objects.new("c", c)); co.location = cam
    co.rotation_euler = (Vector(target)-Vector(cam)).to_track_quat("-Z","Y").to_euler(); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = res
    # auto-frame every object except the floor, then leave a small margin
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in sc.objects:
        if o.type == "MESH" and not o.is_shadow_catcher:
            for corner in o.bound_box: pts.extend(o.matrix_world @ Vector(corner))
    loc, _ = co.camera_fit_coords(dg, pts)
    co.location = loc; c.lens = lens * 0.9
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Standard"

def hero():
    laptop((0,0,0), -24, 106, "silver", "a")
    studio((0.05,0.1,0.82), (0.6,-9.6,4.5), 66, (1600,1150))
def pair():
    laptop((-1.95,0.0,0), 20, 104, "silver", "a")
    laptop((1.95,0.0,0), -20, 104, "graphite", "b")
    studio((0,0.1,0.65), (0,-11.5,4.6), 66, (1800,860))
def stack():
    closed((0,0,0), -22, "graphite"); closed((0.05,0,0.178), -34, "silver")
    closed((-0.03,0.03,0.356), -18, "navy"); closed((0.02,-0.02,0.534), -29, "green")
    studio((0,0,0.28), (0.4,-7.6,4.1), 75, (1400,950))
def worth():
    laptop((-0.55,0.35,0), 16, 102, "graphite", "b")
    gold = mat("gold",(0.83,0.56,0.17),1.0,0.27)
    coins(1.35,-0.85,8,gold); coins(1.98,-0.62,5,gold); coins(1.62,-1.42,3,gold)
    studio((0.12,-0.1,0.6), (-0.3,-9.0,4.2), 70, (1400,1000))
def peek():
    laptop((0,0,0), -32, 42, "silver", "a")
    studio((0,0.05,0.38), (0.3,-7.4,3.6), 78, (1100,760))

name, samples, pct = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
reset(); globals()[name]()
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.samples = samples; sc.cycles.use_denoising = True
sc.render.resolution_percentage = pct
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
sc.render.filepath = str(HERE / f"{name}.png")
bpy.ops.render.render(write_still=True)
