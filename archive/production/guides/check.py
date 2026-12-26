import fitz,glob
doc=fitz.open(glob.glob('output/pdf/*.pdf')[0])
print('chapters',len(doc.get_toc()),'link count',sum(len(p.get_links()) for p in doc))
for i,p in enumerate(doc):
 for l in p.get_links():
  assert 1<=int(l['page'])<=21
 for b in p.get_text('blocks'):
  if b[0]<0 or b[2]>720 or b[1]<0 or b[3]>1000:print('bounds',i+1,b)
 p.get_pixmap(matrix=fitz.Matrix(.67,.67)).save(f'tmp/pdfs/p{i+1}.png')
print('text wc',sum(len(p.get_text().split()) for p in doc))
