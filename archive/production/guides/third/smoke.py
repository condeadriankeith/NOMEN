exec(open('tmp/pdfs/third/run.py').read().split("loadit('cover')")[0].replace("loadit('setup')","exec((fpath/'setup.py').read_text().replace('third/full.pdf','third/testhero.pdf'))"))
for i in range(12):
 c.bookmarkPage('pg'+str(i+1));c.showPage()
loadit('profiles')
c.bookmarkPage('pg75');c.showPage()
c.save()
