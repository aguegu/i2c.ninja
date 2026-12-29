# A board's STEP model as the small mesh BoardModel.vue draws (public/dongles/*.mesh):
#   python board-mesh.py dart.step dart.mesh --cell 0 22 -3.0 --marks dart-marks.json
#   python board-mesh.py mpu6500.step dart-mpu6500.mesh --place 0 98.88 -0.05 --smallest 0.3 --marks mpu6500-marks.json
# Needs cadquery-ocp and numpy. The STEP files themselves stay out of the repo.
#
# --cell x y z puts a CR2032 (IEC 60086: 20.0 x 3.2 mm; ours, not a maker's
# model) in a holder under the board: its negative face, towards the board, at
# z. Dart's holder: a pocket 20 mm round at (0, 22), its floor at z -3.0. What
# of the model lies inside the cell (the holder's contacts, drawn at rest) goes.
# --marks file: the board's bare gold and its white print, which the STEP model
# hasn't: mm, on the board's top (z 0) and underside (z -1.6). dart-marks.json
# and mpu6500-marks.json
# are traced from Yan's pictures, the holes the model's.
# --place x y z turns the model half round its z axis, then moves it: the
# sensor's board snapped on to Dart, the connectors' faces (y 49.42 on Dart's,
# 49.46 on the sensor's) together.
#
# The mesh, gzipped (a host may not compress a type it doesn't know),
# little-endian: "MESH", u32 vertices, u32 triangles; then a vertex at a time
# int16 x, y, z (UNIT mm), int8 normal x, y, z, uint8 r, g, b (sRGB); then
# uint16 indices, three a triangle.
import argparse
import gzip
import json
import struct

import numpy as np
from OCP.BRep import BRep_Tool
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.Quantity import Quantity_Color
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TCollection import TCollection_ExtendedString
from OCP.TDataStd import TDataStd_Name
from OCP.TDF import TDF_Label
from OCP.TDocStd import TDocStd_Document
from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
from OCP.TopExp import TopExp_Explorer
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS
from OCP.XCAFDoc import XCAFDoc_ColorTool, XCAFDoc_ColorType, XCAFDoc_DocumentTool
from OCP.collections import Sequence_TDF_Label

cli = argparse.ArgumentParser()
cli.add_argument('step')
cli.add_argument('out')
cli.add_argument('--deflection', type=float, default=0.12, help='mm')
cli.add_argument('--angle', type=float, default=1.0, help='rad')
cli.add_argument('--smallest', type=float, default=0.6, help='mm: a face smaller across than this is left out')
cli.add_argument('--cell', type=float, nargs=3)
cli.add_argument('--marks')
cli.add_argument('--place', type=float, nargs=3)
opt = cli.parse_args()
UNIT = 0.002
KINDS = (XCAFDoc_ColorType.XCAFDoc_ColorSurf, XCAFDoc_ColorType.XCAFDoc_ColorGen)
PLAIN = (0.35, 0.35, 0.35)  # a face the model gives no colour
# parts by name, in our colours: the MPU-6500, grey in the model, black as it is
OURS = {'U4': (0.03, 0.03, 0.03)}
LED = (0.8, 0.01, 0.01)  # its light: green in the model, red as it is

doc = TDocStd_Document(TCollection_ExtendedString('board'))
reader = STEPCAFControl_Reader()
reader.SetColorMode(True)
reader.SetNameMode(True)
reader.ReadFile(opt.step)
reader.Transfer(doc)
shapes = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
colours = XCAFDoc_DocumentTool.ColorTool_s(doc.Main())


def label_colour(label):
    c = Quantity_Color()
    for kind in KINDS:
        if XCAFDoc_ColorTool.GetColor_s(label, kind, c):
            return c.Red(), c.Green(), c.Blue()
    return None


def face_colour(face):
    c = Quantity_Color()
    for kind in KINDS:
        if colours.GetColor(face, kind, c):
            return c.Red(), c.Green(), c.Blue()
    return None


parts = {}  # a part's own mesh, by its label: [(points, normals, triangles, colour)]


def name_of(label):
    n = TDataStd_Name()
    return n.Get().ToExtString() if label.FindAttribute(TDataStd_Name.GetID_s(), n) else ''


def mesh(label):
    shape = shapes.GetShape_s(label)
    BRepMesh_IncrementalMesh(shape, opt.deflection, False, opt.angle)
    base = label_colour(label) or PLAIN
    out = []
    it = TopExp_Explorer(shape, TopAbs_FACE)
    while it.More():
        face = TopoDS.Face(it.Current())
        it.Next()
        loc = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(face, loc)
        if tri is None:
            continue
        move = loc.Transformation()
        pts = [tri.Node(i).Transformed(move) for i in range(1, tri.NbNodes() + 1)]
        p = np.array([(q.X(), q.Y(), q.Z()) for q in pts])
        t = np.array([tri.Triangle(i).Get() for i in range(1, tri.NbTriangles() + 1)]) - 1
        if face.Orientation() == TopAbs_REVERSED:
            t = t[:, ::-1]
        if np.linalg.norm(p.max(0) - p.min(0)) < opt.smallest:
            continue
        # smooth within a face, an edge between two
        flat = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
        n = np.zeros_like(p)
        for k in range(3):
            np.add.at(n, t[:, k], flat)
        n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
        out.append((p, n, t, face_colour(face) or base))
    if out:
        print(f'{sum(len(q[2]) for q in out):6} triangles, {len(out):4} faces, {np.round(np.ptp(np.concatenate([q[0] for q in out]), axis=0), 2)} mm')
    return out


V, N, C, T = [], [], [], []
count = 0


def lit(c):
    return LED if c[1] > 0.4 and max(c[0], c[2]) < 0.1 else c


def walk(label, loc, ours=None):
    global count
    ref = label
    if shapes.IsReference_s(label):
        ref = TDF_Label()
        shapes.GetReferredShape_s(label, ref)
        loc = loc.Multiplied(shapes.GetLocation_s(label))
    ours = ours or OURS.get(name_of(ref))
    if shapes.IsAssembly_s(ref):
        kids = Sequence_TDF_Label()
        shapes.GetComponents_s(ref, kids)
        for i in range(1, kids.Length() + 1):
            walk(kids.Value(i), loc, ours)
        return
    key = shapes.GetShape_s(ref).TShape()
    if key not in parts:
        parts[key] = mesh(ref)
    m = loc.Transformation()
    M = np.array([[m.Value(r, c) for c in range(1, 5)] for r in range(1, 4)])
    for p, n, t, c in parts[key]:
        V.append(p @ M[:, :3].T + M[:, 3])
        N.append(n @ M[:, :3].T)
        C.append(np.repeat([ours or lit(c)], len(p), 0))
        T.append(t + count)
        count += len(p)


free = Sequence_TDF_Label()
shapes.GetFreeShapes(free)
for i in range(1, free.Length() + 1):
    walk(free.Value(i), TopLoc_Location())

CELL_R, CELL_H = 10.0, 3.2
STEEL, INK, SEAL = (0.55, 0.55, 0.53), (0.16, 0.16, 0.16), (0.02, 0.02, 0.02)


def add(p, n, t, c):
    global count
    V.append(np.array(p, float))
    N.append(np.array(n, float))
    C.append(np.repeat([c], len(p), 0))
    T.append(np.array(t) + count)
    count += len(p)


def lathe(x, y, z, profile, colour, turns=72):
    # rings of (radius, depth below z) turned about the cell's axis
    for (r0, d0), (r1, d1) in zip(profile, profile[1:]):
        a = np.arange(turns + 1) * 2 * np.pi / turns
        slope = np.array([d1 - d0, r0 - r1]) / np.hypot(d1 - d0, r1 - r0)  # out, up
        ring = [[(x + r * np.cos(q), y + r * np.sin(q), z - d) for q in a] for r, d in ((r0, d0), (r1, d1))]
        norm = [(slope[0] * np.cos(q), slope[0] * np.sin(q), slope[1] * 1.0) for q in a] * 2
        m = turns + 1
        add(ring[0] + ring[1], norm, [f for k in range(turns) for f in ((k, k + 1, m + k), (k + 1, m + k + 1, m + k))], colour)


# letters as strokes on a 2 x 4 grid
STROKES = {
    'A': [[(0, 0), (0, 3), (1, 4), (2, 3), (2, 0)], [(0, 1.5), (2, 1.5)]],
    'B': [[(0, 0), (0, 4), (1.6, 4), (2, 3.6), (2, 2.4), (1.6, 2), (0, 2)], [(1.6, 2), (2, 1.6), (2, 0.4), (1.6, 0), (0, 0)]],
    'C': [[(2, 4), (0, 4), (0, 0), (2, 0)]],
    'D': [[(0, 0), (0, 4), (1.4, 4), (2, 3.4), (2, 0.6), (1.4, 0), (0, 0)]],
    'E': [[(2, 4), (0, 4), (0, 0), (2, 0)], [(0, 2), (1.7, 2)]],
    'F': [[(2, 4), (0, 4), (0, 0)], [(0, 2), (1.7, 2)]],
    'G': [[(2, 4), (0, 4), (0, 0), (2, 0), (2, 2), (1.1, 2)]],
    'H': [[(0, 0), (0, 4)], [(2, 0), (2, 4)], [(0, 2), (2, 2)]],
    'K': [[(0, 0), (0, 4)], [(2, 4), (0, 1.8)], [(0.7, 2.5), (2, 0)]],
    'L': [[(0, 4), (0, 0), (2, 0)]],
    'M': [[(0, 0), (0, 4), (1, 1.8), (2, 4), (2, 0)]],
    'N': [[(0, 0), (0, 4), (2, 0), (2, 4)]],
    'O': [[(0, 0), (0, 4), (2, 4), (2, 0), (0, 0)]],
    'P': [[(0, 0), (0, 4), (2, 4), (2, 1.8), (0, 1.8)]],
    'R': [[(0, 0), (0, 4), (2, 4), (2, 2), (0, 2)], [(0.8, 2), (2, 0)]],
    'S': [[(2, 4), (0, 4), (0, 2), (2, 2), (2, 0), (0, 0)]],
    'T': [[(0, 4), (2, 4)], [(1, 4), (1, 0)]],
    'U': [[(0, 4), (0, 0), (2, 0), (2, 4)]],
    'V': [[(0, 4), (1, 0), (2, 4)]],
    'X': [[(0, 0), (2, 4)], [(0, 4), (2, 0)]],
    'Y': [[(0, 4), (1, 2), (2, 4)], [(1, 2), (1, 0)]],
    'Z': [[(0, 4), (2, 4), (0, 0), (2, 0)]],
    'a': [[(0.2, 3), (2, 3), (2, 0), (0, 0), (0, 1.7), (2, 1.7)]],
    'c': [[(2, 3), (0, 3), (0, 0), (2, 0)]],
    'i': [[(0, 0), (0, 3)], [(0, 3.7), (0, 4.1)]],
    'j': [[(0, -1), (0.6, -1), (0.6, 3)], [(0.6, 3.7), (0.6, 4.1)]],
    'n': [[(0, 0), (0, 3), (2, 3), (2, 0)]],
    '0': [[(0, 0), (0, 4), (2, 4), (2, 0), (0, 0)]],
    '1': [[(0.2, 3.3), (1, 4), (1, 0)]],
    '2': [[(0, 4), (2, 4), (2, 2), (0, 2), (0, 0), (2, 0)]],
    '3': [[(0, 4), (2, 4), (2, 0), (0, 0)], [(0.4, 2), (2, 2)]],
    '5': [[(2, 4), (0, 4), (0, 2.2), (2, 2.2), (2, 0), (0, 0)]],
    '6': [[(2, 4), (0, 4), (0, 0), (2, 0), (2, 2.2), (0, 2.2)]],
    '9': [[(2, 1.8), (0, 1.8), (0, 4), (2, 4), (2, 0), (0, 0)]],
    '+': [[(0, 2), (2, 2)], [(1, 1), (1, 3)]],
    '.': [[(0, 0), (0, 0.4)]],
}


def line(points, width, z, colour):
    # a flat stroke, seen from above where z is over the board's middle, else from below
    face = (0, 0, 1 if z > -0.8 else -1)
    for p, q in zip(points, points[1:]):
        p, q = np.array(p, float), np.array(q, float)
        along = (q - p) / np.linalg.norm(q - p) * width / 2
        side = np.array([-along[1], along[0]])
        quad = [p - along - side, q + along - side, q + along + side, p - along + side]
        add([(a, b, z) for a, b in quad], [face] * 4, [(0, 1, 2), (0, 2, 3)], colour)


def write(text, at, height, z, colour, width, align='middle', right=(1, 0), up=(0, 1)):
    # text, its middle height at `at`, along `right`, its top towards `up`
    u = height / 4
    ends = [max(x for s in STROKES[k] for x, _ in s) for k in text]
    starts = np.cumsum([0] + [e + 0.95 for e in ends])
    left = {'start': 0, 'middle': 0.5, 'end': 1}[align] * -(starts[-1] - 0.95)
    at, right, up = (np.array(a, float) for a in (at, right, up))
    for k, x0 in zip(text, starts):
        for stroke in STROKES[k]:
            line([at + right * (left + x0 + x) * u + up * (y - 2) * u for x, y in stroke], width, z, colour)


def words(cx, cy, z, text, size, up=0, width=0.28):
    # on the cell: read from below, along the board, its USB end to the right; up: mm above the middle
    write(text, (cx - up, cy), 4 * size, z, INK, width, right=(0, -1), up=(-1, 0))


GOLD, WHITE = (0.79, 0.53, 0.1), (0.86, 0.88, 0.9)  # BoardModel.vue makes this gold shine
TOP, UNDER = 0.03, -1.63  # just off the board's faces
# text not upright: read up the board, down it, upside down, or from below with its top to -x
WAYS = {
    'up': {'right': (0, 1), 'up': (-1, 0)},
    'down': {'right': (0, -1), 'up': (1, 0)},
    'over': {'right': (-1, 0), 'up': (0, -1)},
    'out': {'right': (0, -1), 'up': (-1, 0)},
}
PAD, HOLE = 0.85, 0.45  # mm: a hole's pad and the hole, their radii


def ring(outer, inner, z, colour):
    face = (0, 0, 1 if z > -0.8 else -1)
    m = len(outer)
    add([(*p, z) for p in [*outer, *inner]], [face] * 2 * m, [f for k in range(m) for f in ((k, (k + 1) % m, m + k), ((k + 1) % m, m + (k + 1) % m, m + k))], colour)


def capsule(x, y0, y1, r, turns=24):
    a = np.arange(turns) * 2 * np.pi / turns
    return [(x + r * np.cos(q), (y1 if np.sin(q) >= 0 else y0) + r * np.sin(q)) for q in a]


def square(x, y, half, turns=24):
    a = np.arange(turns) * 2 * np.pi / turns
    k = half / np.maximum(abs(np.cos(a)), abs(np.sin(a)))
    return [(x + s * np.cos(q), y + s * np.sin(q)) for s, q in zip(k, a)]


if opt.marks:
    marks = json.load(open(opt.marks))
    for z in (TOP, UNDER):
        for x, y in marks['pads']['round']:
            ring(capsule(x, y, y, PAD), capsule(x, y, y, HOLE), z, GOLD)
        for x, y in marks['pads']['square']:
            ring(square(x, y, PAD), capsule(x, y, y, HOLE), z, GOLD)
        for x, y0, y1 in marks.get('slots', []):
            ring(capsule(x, y0, y1, 0.6), capsule(x, y0, y1, 0.3), z, GOLD)
    for side, z, right in (('top', TOP, (1, 0)), ('under', UNDER, (-1, 0))):
        m = marks.get(side, {})
        for x0, y0, x1, y1 in m.get('gold', []):
            add([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 0, 1 if z > -0.8 else -1)] * 4, [(0, 1, 2), (0, 2, 3)], GOLD)
        for width, *points in m.get('goldLines', []):
            line(points, width, z, GOLD)
        for width, *points in m.get('lines', []):
            line(points, width, z + (0.02 if z > -0.8 else -0.02), WHITE)
        for x, y, r in m.get('dots', []):
            ring(capsule(x, y, y, r), capsule(x, y, y, 0.001), z, WHITE)
        for text, x, y, height, align, *turned in m.get('text', []):
            way = WAYS[turned[0]] if turned else {'right': right}
            write(text, (x, y), height, z, WHITE, 0.08 + 0.06 * height, align, **way)

if opt.cell:
    x, y, z = opt.cell
    # the contacts at rest, where the cell now is
    for k, (p, t) in enumerate(zip(V, T)):
        inside = (np.hypot(p[:, 0] - x, p[:, 1] - y) < CELL_R - 0.05) & (p[:, 2] < z - 0.02) & (p[:, 2] > z - CELL_H - 0.2)
        T[k] = t[~inside[t - t.min()].any(1)] if len(t) and len(p) == t.max() - t.min() + 1 else t
    lathe(x, y, z, [(0.01, 0), (8.6, 0), (8.6, 0.25)], STEEL)  # the negative cap
    lathe(x, y, z, [(8.6, 0.25), (9.0, 0.25)], SEAL)
    lathe(x, y, z, [(9.0, 0.25), (9.7, 0.3), (CELL_R, 0.7), (CELL_R, CELL_H - 0.35), (9.9, CELL_H - 0.1), (9.65, CELL_H), (0.01, CELL_H)], STEEL)
    face = z - CELL_H - 0.03
    words(x, y, face, '+', 1.3, up=5, width=0.5)
    words(x, y, face, 'CR2032', 0.7)
    words(x, y, face, '3V', 0.7, up=-5)

v, n, c, t = (np.concatenate(a) for a in (V, N, C, T))
if opt.place:
    v = v * [-1, -1, 1] + opt.place
    n = n * [-1, -1, 1]
lo, hi = v.min(0), v.max(0)
v = np.rint(v / UNIT)
assert np.abs(v).max() <= 0x7fff, 'out of int16'
srgb = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - 0.055)
row = np.zeros(len(v), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('c', 'u1', 3)])
row['p'], row['n'], row['c'] = v, np.rint(n * 127), np.rint(srgb * 255)
# the same vertex once, and no triangle without an area
row, where = np.unique(row, return_inverse=True)
t = where.reshape(-1)[t]
t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
print(f'box {np.round(hi - lo, 2)} mm, {len(row)} vertices, {len(t)} triangles, {len(np.unique(row["c"], axis=0))} colours')
assert len(row) <= 0x10000, 'too many vertices for uint16 indices: a larger deflection'
with open(opt.out, 'wb') as f:
    f.write(gzip.compress(b'MESH' + struct.pack('<II', len(row), len(t)) + row.tobytes() + t.astype('<u2').tobytes(), 9, mtime=0))
