from pathlib import Path
t=Path('tmp/pdfs/third')
b=Path('tmp/pdfs/second/edition.py').read_text()
pre=b[:b.index("add_page(1,'Elsefall")]
pre=pre.replace("tmp/pdfs/second/full.pdf","tmp/pdfs/third/full.pdf").replace('ELSEFALL II  /  31 Heroes of Orra','ELSEFALL  /  Hero mechanics, VFX and the 5v5 battlefield').replace('ELSEFALL  /  Character edition','ELSEFALL  /  Combat edition').replace('WORLD & HERO GUIDE','COMBAT EDITION').replace('   /   45','   /   84').replace('    /    45','    /    84').replace('EDITION II','EDITION III')
pre=pre.replace(" if pno!=1:\n  line"," if pno!=1:\n  label(412,976,'HEROES 02    /    MAP 04','M',11,gold if inv else rust,'center');link(315,952,94,43,2);link(409,952,96,43,4)\n  line")
pre=pre.replace("c.setSubject('World atlas, character design and gameplay direction for an original 5v5 Roblox MOBA')","c.setSubject('Aster Central map, three lanes, 31 illustrated heroes, skill mechanics, VFX, learning curves and the world of Orra')")
(t/'setup.py').write_text(pre)
ro=b[b.index("poster=os.getenv"):b.index('if poster:\n c.bookmarkPage')].replace('i+5','13+2*i').replace('EDITION II','EDITION III').replace("25 RETURNING     /     06 NEW","SELECT A HERO    /    31 PROFILES").replace("if nm in newNames:star","if kits[i][1][0]=='1':star").replace('NEW ARRIVAL','EASY TO START').replace("'31 CHARACTERS     /     EDITION III'","'DIFFICULTY GUIDE   11    /    12'").replace("c.showPage()","link(450,950,240,42,11);c.showPage()")
(t/'roster.py').write_text(ro)
(t/'camera.py').write_text(b[b.index("add_page(4,'Battlefield"):b.index("for i,(nm,cap,sw,details)")].replace('add_page(4,','add_page(8,').replace('titleband(4,','titleband(8,').replace('footer(4)','footer(8)'))
(t/'brush.py').write_text(b[b.index("start(44,"):b.index('start(45,')].replace('start(44,','start(10,').replace('FIRST SWEEP','BROADSIDE').replace('at 60 fps','at 60 fps'))
tail=b[b.index("start(36,"):b.index("start(43,")]+b[b.index("start(45,"):b.rindex("c.save()")]
for old,new in [(36,75),(37,76),(38,77),(41,80),(42,81),(43,4),(44,9),(45,82)]:
 tail=tail.replace('start('+str(old)+',','start('+str(new)+',').replace('('+str(old)+",'","("+str(new)+",'")
tail=tail.replace('start(38+j','start(77+j').replace('n+=34','n+=73')
(t/'lore.py').write_text(tail)
