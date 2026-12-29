# A board's STEP model as the small mesh BoardModel.vue draws (public/*.mesh):
#   python board-mesh.py <model.step> <out.mesh> [deflection mm] [angle rad] [smallest face mm]
# (public/dongles/dart.mesh: 0.12 1.0 0.6)
# Needs cadquery-ocp and numpy. The STEP file itself stays out of the repo.
#
# The mesh, gzipped (a host may not compress a type it doesn't know),
# little-endian: "MESH", u32 vertices, u32 triangles; then a vertex
# at a time int16 x, y, z (UNIT mm, centred on the model's box), int8 normal
# x, y, z, uint8 r, g, b (sRGB); then uint16 indices, three a triangle.
import gzip
import struct
import sys

import numpy as np
from OCP.BRep import BRep_Tool
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.Quantity import Quantity_Color
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TCollection import TCollection_ExtendedString
from OCP.TDF import TDF_Label
from OCP.TDocStd import TDocStd_Document
from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
from OCP.TopExp import TopExp_Explorer
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS
from OCP.XCAFDoc import XCAFDoc_ColorTool, XCAFDoc_ColorType, XCAFDoc_DocumentTool
from OCP.collections import Sequence_TDF_Label

STEP, OUT = sys.argv[1:3]
DEFLECTION = float(sys.argv[3]) if len(sys.argv) > 3 else 0.05
ANGLE = float(sys.argv[4]) if len(sys.argv) > 4 else 0.7
UNIT = 0.001
SMALLEST = float(sys.argv[5]) if len(sys.argv) > 5 else 0.3  # mm: a face smaller across than this is left out
KINDS = (XCAFDoc_ColorType.XCAFDoc_ColorSurf, XCAFDoc_ColorType.XCAFDoc_ColorGen)
PLAIN = (0.35, 0.35, 0.35)  # a face the model gives no colour

doc = TDocStd_Document(TCollection_ExtendedString('board'))
reader = STEPCAFControl_Reader()
reader.SetColorMode(True)
reader.ReadFile(STEP)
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


def mesh(label):
    shape = shapes.GetShape_s(label)
    BRepMesh_IncrementalMesh(shape, DEFLECTION, False, ANGLE)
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
        if np.linalg.norm(p.max(0) - p.min(0)) < SMALLEST:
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


def walk(label, loc):
    global count
    ref = label
    if shapes.IsReference_s(label):
        ref = TDF_Label()
        shapes.GetReferredShape_s(label, ref)
        loc = loc.Multiplied(shapes.GetLocation_s(label))
    if shapes.IsAssembly_s(ref):
        kids = Sequence_TDF_Label()
        shapes.GetComponents_s(ref, kids)
        for i in range(1, kids.Length() + 1):
            walk(kids.Value(i), loc)
        return
    key = shapes.GetShape_s(ref).TShape()
    if key not in parts:
        parts[key] = mesh(ref)
    m = loc.Transformation()
    M = np.array([[m.Value(r, c) for c in range(1, 5)] for r in range(1, 4)])
    for p, n, t, c in parts[key]:
        V.append(p @ M[:, :3].T + M[:, 3])
        N.append(n @ M[:, :3].T)
        C.append(np.repeat([c], len(p), 0))
        T.append(t + count)
        count += len(p)


free = Sequence_TDF_Label()
shapes.GetFreeShapes(free)
for i in range(1, free.Length() + 1):
    walk(free.Value(i), TopLoc_Location())

v, n, c, t = (np.concatenate(a) for a in (V, N, C, T))
lo, hi = v.min(0), v.max(0)
v = np.rint((v - (lo + hi) / 2) / UNIT)
srgb = np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - 0.055)
row = np.zeros(len(v), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('c', 'u1', 3)])
row['p'], row['n'], row['c'] = v, np.rint(n * 127), np.rint(srgb * 255)
# the same vertex once, and no triangle without an area
row, where = np.unique(row, return_inverse=True)
t = where.reshape(-1)[t]
t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
print(f'box {np.round(hi - lo, 2)} mm, {len(row)} vertices, {len(t)} triangles, {len(np.unique(row["c"], axis=0))} colours')
assert len(row) <= 0x10000, 'too many vertices for uint16 indices: a larger deflection'
with open(OUT, 'wb') as f:
    f.write(gzip.compress(b'MESH' + struct.pack('<II', len(row), len(t)) + row.tobytes() + t.astype('<u2').tobytes(), 9, mtime=0))
