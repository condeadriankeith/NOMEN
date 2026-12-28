"""Check posed, simplified web meshes from test/smudge-surfaces.mjs."""
from mathutils.bvhtree import BVHTree
from pathlib import Path
import numpy as np
import json,sys
root=Path(sys.argv[-1])
m=json.loads((root/'meta').read_text())
tri=np.fromfile(root/'tri','<u2').reshape(-1,3).astype(int)
surfaces=m['checks']|m['regions']
groups={'coat':['coat'],'sash':['ties'],'arms':['ArmL.Cloth','ArmR.Cloth'],'legs':['LegL.Cloth','LegR.Cloth'],'skin':['ArmL.Skin','ArmR.Skin'],'wraps':['Ferry knots'],'hands':['Articulated'],'brush':['Lacquered','Ferrule','brush'],'head':['Smudge | sculpt'],'tassel':['thread']}
pairs='arms-skin arms-hands arms-wraps arms-brush arms-head arms-sash coat-legs coat-brush coat-sash sash-legs hands-sash skin-brush brush-legs brush-head brush-sash tassel-arms tassel-coat'.split()
ids={};faces={}
for group,names in groups.items():
    ids[group]=np.concatenate([np.arange(a,b) for name in names for a,b in surfaces[name]])
    lookup=np.full(m['vertices'],-1);lookup[ids[group]]=np.arange(len(ids[group]))
    local=lookup[tri];faces[group]=local[local.min(1)>=0].tolist()
    assert faces[group]
failed=[]
with (root/'stream').open('rb') as f:
    for label in m['labels']:
        p=np.fromfile(f,'<f4',count=m['vertices']*3).reshape(-1,3)
        trees={k:BVHTree.FromPolygons(p[v].tolist(),faces[k],all_triangles=True) for k,v in ids.items()}
        for pair in pairs:
            a,c=pair.split('-')
            hits=trees[a].overlap(trees[c])
            if hits:
                failed.append((label,pair))
                first=ids[a][faces[a][hits[0][0]][0]]
                print(label,pair,len(hits),first,p[first].round(2),flush=True)
print(len(failed),'failures in',len(pairs)*len(m['labels']),'surface tests')
assert not failed
