import sys,fitz,os
from pathlib import Path
base=Path('tmp/pdfs/third')
name=sys.argv[1] if len(sys.argv)>1 else str(base/'full.pdf')
d=fitz.open(name)
print('PDF:',len(d),'pages',len(d.get_toc()),'outline entries')
assert len(d)==84
print('Metadata',d.metadata['title'])
for i,p in enumerate(d):
 for l in p.get_links():
  if 'uri' in l:continue
  n=int(l['page']) if isinstance(l['page'],str) else l['page']+1
  assert n<=84 and n>=1
 for b in p.get_text('blocks'):
  if b[0]<0 or b[2]>721 or b[1]<0 or b[3]>1000:print('bounds!',i+1,b[:5])
assert [k[2] for k in d.get_toc()]==list(range(1,85))
def targets(p):
 return [int(l['page']) if isinstance(l['page'],str) else l['page']+1 for l in p.get_links() if 'uri' not in l]
assert set(range(13,75,2))<=set(targets(d[1]))
assert set(range(13,75,2))<=set(targets(d[11]))
names=[s.split('|')[0] for s in Path('tmp/pdfs/second/style.txt').read_text().strip().splitlines()]
for i in range(31):
 n=13+2*i;p=d[n-1];q=d[n]
 assert n+1 in targets(p) and n in targets(q)
 assert names[i] in p.get_text()
 for s in ('LEARN','MASTER','COUNTER','PRACTISE'):assert s in p.get_text(),(i,s)
 for s in ('WINDUP','DISSOLVE','ACTIVE','ATTACK','PASSIVE','IDLE & MOVEMENT'):assert s in q.get_text(),(i,s)
 assert len(q.get_images())==1
print('All 31 pairs, links, bookmarks and bounds verified. Total links',sum(len(p.get_links()) for p in d))
for i,p in enumerate(d):
 r=.62 if i<12 or i>=74 else .39
 p.get_pixmap(matrix=fitz.Matrix(r,r)).save(str(base/f'p{i+1}.png'))
print('rendered all')
