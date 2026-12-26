import fitz,sys
from pathlib import Path
folder=Path('tmp/pdfs/second')
f=sys.argv[1] if len(sys.argv)>1 else str(folder/'full.pdf')
doc=fitz.open(f)
print(len(doc),'pages',len(doc.get_toc()),'chapters',sum(len(p.get_links()) for p in doc),'links')
for i,p in enumerate(doc):
 for link in p.get_links():
  assert 1<=int(link['page'])<=45,link
 for b in p.get_text('blocks'):
  if b[0]<0 or b[2]>720 or b[1]<0 or b[3]>1000:print('bounds',i+1,b)
 size=.44 if 4<=i<=34 else .58
 p.get_pixmap(matrix=fitz.Matrix(size,size)).save(str(folder/f't{i+1}.png'))
print('Verified bounds')
