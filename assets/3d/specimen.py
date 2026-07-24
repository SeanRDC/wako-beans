"""One bean of each species, alone and turning, for the home page's specimen plate.

    blender -b --factory-startup -P assets/3d/specimen.py -- --job test --only liberica
    blender -b --factory-startup -P assets/3d/specimen.py -- --job turn --frames 24

Every species is rendered by the same camera from the same distance, so the
four sequences keep their true sizes against one another: a ruler drawn on the
page under any of them reads in real millimetres. The bean rolls about its long
axis, dome, side, crease, side, so its length (and the ruler) never changes.

The bean is more detailed than the ones in beans.py, which are seen by the
handful: a denser mesh, a crease whose one lip folds over the other, the fine
lengthwise wrinkles and small cracks a roasted bean has, pale silverskin caught
in the crease, and a roast that is darker at the ends and the ridges.
"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Euler, Vector, noise

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import render as studio  # noqa: E402
from beans import SPECIES  # noqa: E402
from wako_bag import hex_linear  # noqa: E402

MM = 0.001
# a medium roast for all four, so the plate compares shapes, not roast levels
ROAST = {"arabica": "#5e3820", "robusta": "#57331c", "excelsa": "#4f2e19", "liberica": "#472915"}
SIZE = (1200, 800)
FRAME_MM = 21.0  # the frame's width, in millimetres of the bean's world
ELEVATION = 14.0  # the camera looks down a little
FACE = 90.0 - ELEVATION  # the roll that turns the dome straight to the camera


def fbm(p, octaves=4):
    total, amp, freq = 0.0, 1.0, 1.0
    for _ in range(octaves):
        total += amp * noise.noise(p * freq)
        amp *= 0.5
        freq *= 2.0
    return total


def specimen_mesh(kind, seed=3):
    length, width, thick, taper, hook, scurve, _ = SPECIES[kind]
    nu, nv = 224, 160
    rng = np.random.default_rng(seed)
    off = Vector(rng.uniform(-50, 50, 3))
    verts, groove, ridge = [], [], []
    for i in range(nv + 1):
        phi = math.pi * i / nv
        yn = -math.cos(phi)
        for j in range(nu):
            th = 2 * math.pi * j / nu
            r = math.sin(phi) ** 0.80
            x = math.cos(th) * r
            z = math.sin(th) * r
            w = 1.0 - taper * (0.5 + 0.5 * yn) ** 1.4
            x *= w
            bend = hook * 0.10 * (0.5 + 0.5 * yn) ** 2.2
            z = z * (1.0 if z > 0 else 0.40)
            g = 0.0
            lip = 0.0
            if z <= 0.03:
                centre = 0.15 * scurve * math.sin(yn * math.pi * 0.95)
                d = x - centre
                fade = max(0.0, 1.0 - abs(yn) ** 5)
                # a narrow, deep slit...
                g = math.exp(-(d / 0.075) ** 2) * fade
                # ...whose left lip rises and folds over it, while the right one stays low
                lip = math.exp(-((d + 0.13) / 0.09) ** 2) * fade
                low = math.exp(-((d - 0.15) / 0.10) ** 2) * fade
                z = z + 0.78 * g - 0.16 * lip + 0.03 * low
                x = x + 0.05 * lip  # the fold leans over the slit
            # fine lengthwise wrinkles and a few cracks; stronger on the dome, none in the slit
            p = Vector((x * 3.0, yn * 0.9, z * 3.0)) + off
            wrinkle = fbm(Vector((p.x * 16.0, p.y * 1.6, p.z * 16.0)), 3)
            crack = max(0.0, abs(noise.noise(Vector((p.x * 5.5, p.y * 1.4, p.z * 5.5)) + off)) - 0.0) ** 0.35
            dome = 1.0 if z > 0 else 0.45
            bump = (0.005 * wrinkle - 0.004 * (1.0 - crack)) * dome * (1.0 - g)
            n = Vector((x, yn * 0.25, z)).normalized() if (x or z) else Vector((0, 0, 1))
            x += n.x * bump
            z += n.z * bump
            px = (x * width / 2 + bend * width) * MM
            py = yn * length / 2 * MM
            pz = z * thick / 2 * MM
            verts.append((px, py, pz))
            groove.append(g)
            ridge.append(min(1.0, abs(yn) ** 3 + 0.6 * lip))
    faces = []
    for i in range(nv):
        for j in range(nu):
            j2 = (j + 1) % nu
            faces.append((i * nu + j, i * nu + j2, (i + 1) * nu + j2, (i + 1) * nu + j))
    mesh = bpy.data.meshes.new(f"{kind} specimen")
    mesh.from_pydata(verts, [], faces)
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    for name, values in (("groove", groove), ("ridge", ridge)):
        attr = mesh.color_attributes.new(name, "FLOAT_COLOR", "POINT")
        v = np.array(values, dtype=np.float32)
        attr.data.foreach_set("color", np.stack([v, v, v, np.ones_like(v)], axis=1).ravel())
    mesh.update()
    return mesh


def node(nodes, kind, **inputs):
    n = nodes.new(kind)
    for key, value in inputs.items():
        n.inputs[key].default_value = value
    return n


def specimen_material(kind):
    mat = bpy.data.materials.new(f"Specimen {kind}")
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    base = hex_linear(ROAST[kind])
    coords = nodes.new("ShaderNodeTexCoord")

    # mottled roast
    mottle = node(nodes, "ShaderNodeTexNoise", Scale=180.0, Detail=6.0, Roughness=0.6)
    links.new(coords.outputs["Object"], mottle.inputs["Vector"])
    tone = node(nodes, "ShaderNodeMapRange", **{"From Min": 0.35, "From Max": 0.65, "To Min": 0.62, "To Max": 1.32})
    links.new(mottle.outputs["Fac"], tone.inputs["Value"])

    # darker at the ends, the ridges and the fold, where the drum touched it most
    ridge = nodes.new("ShaderNodeAttribute")
    ridge.attribute_name = "ridge"
    burn = node(nodes, "ShaderNodeMapRange", **{"To Min": 1.0, "To Max": 0.55})
    links.new(ridge.outputs["Fac"], burn.inputs["Value"])
    ao = nodes.new("ShaderNodeAmbientOcclusion")
    ao.inputs["Distance"].default_value = 0.0012
    ao_tone = node(nodes, "ShaderNodeMapRange", **{"To Min": 0.55, "To Max": 1.0})
    links.new(ao.outputs["AO"], ao_tone.inputs["Value"])

    m1 = nodes.new("ShaderNodeMath")
    m1.operation = "MULTIPLY"
    links.new(tone.outputs["Result"], m1.inputs[0])
    links.new(burn.outputs["Result"], m1.inputs[1])
    m2 = nodes.new("ShaderNodeMath")
    m2.operation = "MULTIPLY"
    links.new(m1.outputs["Value"], m2.inputs[0])
    links.new(ao_tone.outputs["Result"], m2.inputs[1])
    shade = nodes.new("ShaderNodeMixRGB")
    shade.blend_type = "MULTIPLY"
    shade.inputs["Fac"].default_value = 1.0
    shade.inputs["Color1"].default_value = (*base, 1.0)
    links.new(m2.outputs["Value"], shade.inputs["Color2"])

    # pale silverskin caught in the crease, broken up so it reads as flakes
    groove = nodes.new("ShaderNodeAttribute")
    groove.attribute_name = "groove"
    flakes = node(nodes, "ShaderNodeTexNoise", Scale=900.0, Detail=2.0)
    links.new(coords.outputs["Object"], flakes.inputs["Vector"])
    flake_mask = node(nodes, "ShaderNodeMapRange", **{"From Min": 0.45, "From Max": 0.6})
    links.new(flakes.outputs["Fac"], flake_mask.inputs["Value"])
    chaff_amount = nodes.new("ShaderNodeMath")
    chaff_amount.operation = "MULTIPLY"
    links.new(groove.outputs["Fac"], chaff_amount.inputs[0])
    links.new(flake_mask.outputs["Result"], chaff_amount.inputs[1])
    chaff = nodes.new("ShaderNodeMixRGB")
    chaff.inputs["Color2"].default_value = (*hex_linear("#cfae7c"), 1.0)
    links.new(chaff_amount.outputs["Value"], chaff.inputs["Fac"])
    links.new(shade.outputs["Color"], chaff.inputs["Color1"])
    grain_lines = nodes.new("ShaderNodeTexWave")
    grain_lines.wave_type = "BANDS"
    grain_lines.bands_direction = "X"
    grain_lines.inputs["Scale"].default_value = 260.0
    grain_lines.inputs["Distortion"].default_value = 9.0
    grain_lines.inputs["Detail"].default_value = 4.0
    grain_lines.inputs["Detail Scale"].default_value = 1.5
    links.new(coords.outputs["Object"], grain_lines.inputs["Vector"])
    streak = node(nodes, "ShaderNodeMapRange", **{"To Min": 0.86, "To Max": 1.08})
    links.new(grain_lines.outputs["Fac"], streak.inputs["Value"])
    streaked = nodes.new("ShaderNodeMixRGB")
    streaked.blend_type = "MULTIPLY"
    streaked.inputs["Fac"].default_value = 1.0
    links.new(chaff.outputs["Color"], streaked.inputs["Color1"])
    links.new(streak.outputs["Result"], streaked.inputs["Color2"])
    links.new(streaked.outputs["Color"], bsdf.inputs["Base Color"])

    # a dry, satin surface with a faint sheen of oil on the dome
    bsdf.inputs["Roughness"].default_value = 0.58
    bsdf.inputs["Specular IOR Level"].default_value = 0.42
    bsdf.inputs["Coat Weight"].default_value = 0.10
    bsdf.inputs["Coat Roughness"].default_value = 0.28
    bsdf.inputs["Sheen Weight"].default_value = 0.15
    bsdf.inputs["Sheen Roughness"].default_value = 0.4

    # skin: tiny pits and a fine grain, on top of the modelled wrinkles
    pits = node(nodes, "ShaderNodeTexVoronoi", Scale=1400.0)
    links.new(coords.outputs["Object"], pits.inputs["Vector"])
    b1 = node(nodes, "ShaderNodeBump", Strength=0.25, Distance=0.00008)
    links.new(pits.outputs["Distance"], b1.inputs["Height"])
    grain = node(nodes, "ShaderNodeTexNoise", Scale=2600.0, Detail=3.0)
    links.new(coords.outputs["Object"], grain.inputs["Vector"])
    b2 = node(nodes, "ShaderNodeBump", Strength=0.18, Distance=0.00005)
    links.new(grain.outputs["Fac"], b2.inputs["Height"])
    links.new(b1.outputs["Normal"], b2.inputs["Normal"])
    b3 = node(nodes, "ShaderNodeBump", Strength=0.22, Distance=0.00006)
    links.new(grain_lines.outputs["Fac"], b3.inputs["Height"])
    links.new(b2.outputs["Normal"], b3.inputs["Normal"])
    links.new(b3.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def stage(kind, samples):
    scene = studio.setup(samples)
    for obj in list(bpy.data.objects):
        if obj.name == "Shadow catcher":  # the bean floats: a specimen, not a bean on a table
            bpy.data.objects.remove(obj, do_unlink=True)
    scene.cycles.max_bounces = 8
    mesh = specimen_mesh(kind)
    mesh.materials.append(specimen_material(kind))
    bean = bpy.data.objects.new(f"{kind} specimen", mesh)
    bpy.context.collection.objects.link(bean)
    # a pivot that rolls the bean about its long axis, which lies across the frame
    pivot = bpy.data.objects.new("Pivot", None)
    bpy.context.collection.objects.link(pivot)
    bean.parent = pivot
    bean.rotation_euler = Euler((0.0, 0.0, math.radians(90)))  # long axis (y) onto world x
    # centre the bend of a hooked bean in the frame
    xs = [v.co.x for v in mesh.vertices]
    bean.location.y = -(max(xs) + min(xs)) / 2
    target = (0.0, 0.0, 0.0)
    studio.light("Key", (-0.10, -0.12, 0.14), target, 0.85, 0.08, 0.14)
    studio.light("Fill", (0.16, -0.10, -0.02), target, 0.05, 0.20)
    studio.light("Rim", (0.06, 0.16, 0.10), target, 1.2, 0.05, 0.14)
    studio.light("Under", (-0.04, 0.02, -0.16), target, 0.05, 0.20)
    for name, colour in (("Key", (1.0, 0.93, 0.84)), ("Rim", (1.0, 0.86, 0.72)), ("Fill", (0.92, 0.95, 1.0))):
        bpy.data.objects[name].data.color = colour
    # an orthographic camera: no perspective, so every species is at the same exact scale
    # and the page can draw a ruler in real millimetres
    distance = 0.30
    elev = math.radians(ELEVATION)
    cam = studio.camera((0.0, -distance * math.cos(elev), distance * math.sin(elev)), target, 50.0)
    cam.data.type = "ORTHO"
    cam.data.sensor_fit = "HORIZONTAL"  # ortho_scale is then the frame's width
    cam.data.ortho_scale = FRAME_MM * MM
    return scene, pivot


def job_test(out, samples, scale):
    only = studio.arg("--only", "liberica").split(",")
    for kind in only:
        scene, pivot = stage(kind, samples)
        for name, deg in (("dome", 0), ("crease", 180), ("side", 100)):
            pivot.rotation_euler.x = math.radians(FACE + deg)
            studio.render(scene, os.path.join(out, "specimen-test", f"{kind}-{name}.png"), SIZE, scale)


def job_turn(out, samples, scale):
    frames = int(studio.arg("--frames", "24"))
    only = studio.arg("--only")
    for kind in SPECIES:
        if only and kind not in only.split(","):
            continue
        scene, pivot = stage(kind, samples)
        for f in range(frames):
            pivot.rotation_euler.x = math.radians(FACE - 18) + 2 * math.pi * f / frames
            studio.render(scene, os.path.join(out, "specimen", kind, f"{f:02d}.png"), SIZE, scale)


if __name__ == "__main__":
    out_dir = os.path.abspath(studio.arg("--out", os.path.join(HERE, "out", "renders")))
    job = studio.arg("--job", "test")
    n = int(studio.arg("--samples", "64"))
    k = float(studio.arg("--scale", "1.0"))
    {"test": job_test, "turn": job_turn}[job](out_dir, n, k)
