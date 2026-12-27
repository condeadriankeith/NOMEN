"""Audit the evaluated render meshes. Run in background Blender with --python-exit-code 1."""
import bpy
import bmesh
from mathutils.bvhtree import BVHTree

scene = bpy.context.scene
prefixes = {
    'coat': ('Pigment |', 'Sewn return', 'Indigo lining', 'Overlap |'),
    'trousers': ('LegR.Cloth', 'LegL.Cloth'),
    'brush': ('Ink •', 'Lacquered', 'Ferrule'),
    'ribbons': ('Sash ',),
    'hair': ('Indigo | crown',),
    'sleeves': ('ArmR.Cloth', 'ArmL.Cloth'),
    'feet': ('Foot R', 'Foot L'),
    'grips': ('Articulated grips',),
    'tassel': ('Vermilion silk', 'Lanyard'),
}
# Exclude intentional joins, linings, bindings and the two grasp contacts.
against = {
    'coat': ('trousers', 'ribbons', 'grips', 'tassel'),
    'brush': ('coat', 'ribbons', 'trousers', 'feet', 'sleeves', 'hair'),
    'tassel': ('sleeves', 'hair', 'ribbons'),
    'grips': ('ribbons', 'hair', 'sleeves'),
    'ribbons': ('trousers',),
}

def collect(names):
    objects = {part for root in scene.objects if root.name.startswith(names)
               for part in [root, *root.children_recursive] if part.type == 'MESH'}
    assert objects, names
    return objects

def surface(objects, graph):
    combined = bmesh.new()
    for obj in objects:
        evaluated = obj.evaluated_get(graph)
        mesh = evaluated.to_mesh()
        mesh.transform(evaluated.matrix_world)
        combined.from_mesh(mesh)
        evaluated.to_mesh_clear()
    tree = BVHTree.FromBMesh(combined)
    combined.free()
    return tree

groups = {key: collect(names) for key,names in prefixes.items()}
single = collect(('Pigment |', 'Ink •', 'Sash '))
assert len(single) == 4
failures = []
for f in range(1,337):
    scene.frame_set(f)
    graph = bpy.context.evaluated_depsgraph_get()
    trees = {key: surface(objects, graph) for key,objects in groups.items()}
    for a, others in against.items():
        for other in others:
            if trees[a].overlap(trees[other]):
                failures.append((f,a,other))
                print('INTERSECTION', *failures[-1], flush=True)
    for obj in single:
        tree = surface([obj], graph)
        if tree.overlap(tree):
            failures.append((f,obj.name,'self'))
            print('INTERSECTION', *failures[-1], flush=True)
    if f % 24 == 0:
        print('Checked', f, flush=True)
assert not failures, failures[:12]
print('PASS', sum(map(len,against.values())), 'group pairs and',len(single),'individual meshes per frame')
