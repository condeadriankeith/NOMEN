from pathlib import Path
import ast
from math import hypot
text=Path('tmp/pdfs/third/map.py').read_text()
w=ast.literal_eval(text.split('for seg in ')[1].split(':')[0])
flip=lambda pts:[(600-x,600-y) for x,y in pts]
mirror=lambda pts:[(y,x) for x,y in pts]
def four(pts):return [pts,flip(pts),mirror(pts),flip(mirror(pts))]
def dst(x,y,a,b,u,v):
  dx,dy=u-a,v-b
  q=max(0,min(1,((x-a)*dx+(y-b)*dy)/(dx**2+dy**2)))
  return hypot(a+q*dx-x,b+q*dy-y)
walls=[part for s in w for part in four(s)]
def run(route):
 for wall in walls:
  d=min((dst(x+(u-x)*k/40,y+(v-y)*k/40,*a,*b),(x,y),(u,v)) for a,b in zip(wall,wall[1:]) for (x,y),(u,v) in zip(route,route[1:]) for k in range(41))
  if d[0]<18:print(wall,d)
az,scar,jade,gold='az','scar','jade','gold'
for r,t,c in eval(text.split('for routepts,txt,col in ')[1].split(':')[0]):
 print(t)
 run(r)
