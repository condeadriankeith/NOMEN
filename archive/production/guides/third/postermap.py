from pathlib import Path
fpath=Path('tmp/pdfs/third')
exec((fpath/'setup.py').read_text().replace('third/full.pdf','third/tactical.pdf'))
exec((fpath/'map.py').read_text())
def start(*a):
 global inv
 inv=True;rect(0,0,W,H,night);star(44,39,7,gold);label(60,43,'ELSEFALL','B',13.4,gold);label(680,43,'BATTLEFIELD   /   ORRA','M',12.5,muted,'right');line(40,57,680,57,'#344962')
def finish():
 line(40,953,680,953,blue);label(40,980,'GLASS HERON   /   02:00','M',12,jade);label(360,980,'JUNCTION   /   03:00','M',12,ivory,'center');label(680,980,'RAIL LEVIATHAN   /   06:00','M',12,gold,'right');c.showPage()
c.setTitle('ELSEFALL  /  Aster Central, the 5v5 battlefield')
map_page();c.save()
