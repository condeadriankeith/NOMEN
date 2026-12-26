from pathlib import Path
t=Path('tmp/pdfs/third')
p=Path('tmp/pdfs/second/edition.py').read_text().split("add_page(1,'Elsefall")[0]
p=p.replace('tmp/pdfs/second/full.pdf','tmp/pdfs/third/maptest.pdf').replace("assert num==c.getPageNumber(),num","pass")
exec(p)
exec((t/'map.py').read_text())
c.bookmarkPage('pg3')
map_page()
start(6,'Early game','5v5',True)
map_draw(40,140,640,True)
finish();c.save()
