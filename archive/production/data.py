import json
from pathlib import Path
fp=Path('tmp/pdfs/third')
exec((fp/'setup.py').read_text().replace("dest='tmp/pdfs/third/full.pdf'","dest='/tmp/nosave.pdf'"))
exec((fp/'data.py').read_text().split('def power')[0].replace('fpath','fp'))
m={}
for i,(k,r) in enumerate(zip(kits,roster)):
 nm,diff,tagline,passive,s1,s2,ult,learn,master,counter=k
 cap,sw,details=r[1:]
 origin,story,ultname=bios[nm][1],bios[nm][2],bios[nm][6]
 m[nm]=dict(i=i,role=roles[nm],name=nm,caption=cap,colors=sw.split(),diff=diff,bio=story,origin=origin,tip=tagline,learn=learn,master=master,counter=counter,att=[x.split('~') for x in [passive,s1,s2,ultname+'~'+ult]],attack=dict(rows(fp/'attacks.txt'))[nm].split('~'))
out=Path('elsefall/dist')
(out/'js/codex.js').write_text('export const BOOK = '+json.dumps(m,ensure_ascii=False))
Path('efart.json').write_text(json.dumps([arts,sheets]))
