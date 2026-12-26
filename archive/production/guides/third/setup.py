from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from pathlib import Path
from math import cos,sin,pi,hypot
import random, os, textwrap, sys
BASE=Path('/usr/share/fonts/truetype/artifacts')
for name,f in [('B','dm-sans/DMSans_700Bold'),('R','dm-sans/DMSans_400Regular'),('L','lora/Lora_400Regular'),('I','lora/Lora_400Regular_Italic'),('T','fraunces/Fraunces_700Bold'),('M','dm-mono/DMMono_400Regular'),('C','barlow-condensed/BarlowCondensed_700Bold')]:
 fm.registerFont(TTFont(name,str(BASE/(f+'.ttf'))))
W,H=720,1000
dest='tmp/pdfs/third/full.pdf'
c=canvas.Canvas(dest,pagesize=(W,H),pageCompression=1)
c.setTitle('ELSEFALL  /  Hero mechanics, VFX and the 5v5 battlefield')
c.setSubject('Aster Central map, three lanes, 31 illustrated heroes, skill mechanics, VFX, learning curves and the world of Orra')
c.setAuthor('ELSEFALL  /  Combat edition')
ivory='#F7F4EC';ink='#132136'; body='#253955';soft='#51617A';rule='#CBD0CF';night='#0D1A2C';pale='#DBE7EF';muted='#ABC0D3';gold='#F4C574'; blue='#2F4F6B';rust='#A53B28';teal='#006D67';jade='#70E5D3'
def fc(col): c.setFillColor(HexColor(col))
def sc(col): c.setStrokeColor(HexColor(col))
def rect(x,y,w,h,col):fc(col);c.rect(x,H-y-h,w,h,0,1)
def line(x,y,a,b,col,width=.8):
 sc(col);c.setLineWidth(width);c.line(x,H-y,a,H-b)
def ring(x,y,r,col,width=1,fill=None):
 sc(col);c.setLineWidth(width)
 if fill:fc(fill)
 c.circle(x,H-y,r,1,bool(fill))
def poly(points,col=None,edge=None,weight=1,closed=True):
 p=c.beginPath();p.moveTo(points[0][0],H-points[0][1])
 for a,b in points[1:]:p.lineTo(a,H-b)
 if closed:p.close()
 if col:fc(col)
 if edge:sc(edge);c.setLineWidth(weight)
 c.drawPath(p,stroke=bool(edge),fill=bool(col))
def label(x,y,s,font='R',size=15,col=ink,align='left',maxw=0):
 if maxw and fm.stringWidth(s,font,size)>maxw+.5: print('WIDTH',c.getPageNumber(),s,round(fm.stringWidth(s,font,size)),maxw)
 fc(col);c.setFont(font,size)
 {'left':c.drawString,'right':c.drawRightString,'center':c.drawCentredString}[align](x,H-y,s)
def wrap(s,f,size,w):
 lines=[];ln=''
 for word in s.split():
  t=ln+' '+word if ln else word
  if fm.stringWidth(t,f,size)>w and ln:lines.append(ln);ln=word
  else:ln=t
 if ln:lines.append(ln)
 return lines
def par(x,y,w,s,font='R',size=16,leading=22,col=body,limit=0):
 ls=wrap(s,font,size,w)
 if limit and len(ls)>limit: print('LONG',c.getPageNumber(),round(y),len(ls),'vs',limit,s[:72])
 for i,row in enumerate(ls): label(x,y+i*leading,row,font,size,col)
 return y+len(ls)*leading
def star(x,y,r,col):
 ps=[]
 for i in range(8):
  a=pi*i/4;r0=(r if i%2==0 else .275*r);ps.append((x+r0*cos(a),y+r0*sin(a)))
 poly(ps,col)
def photo(n,y=117,w=720,x=0):
 h=w*9/16;c.drawImage(arts[n],x,H-y-h,w,h,mask='auto')
def link(x,y,w,h,n):
 c.linkRect('',f'pg{n}',(x,H-y-h,x+w,H-y),relative=0,thickness=0)
def start(num,title,sec='',dark=False):
 global inv,pno
 pno=num;inv=dark
 assert num==c.getPageNumber(),num
 c.bookmarkPage('pg'+str(num));c.addOutlineEntry(title,'pg'+str(num),0,False)
 rect(0,0,W,H,night if dark else ivory)
 if num==1:return
 star(44,39,7,gold if dark else rust)
 label(60,43,'ELSEFALL', 'B',13,gold if dark else rust)
 label(148,43,'/   '+sec,'M',11.8,muted if dark else soft)
 label(680,43,'CONTENTS    03', 'M',11.8,muted if dark else soft,'right');link(556,18,132,38,3)
 line(40,57,680,57,'#344962' if dark else rule)
def finish():
 if pno!=1:
  label(412,976,'HEROES 02    /    MAP 04','M',11,gold if inv else rust,'center');link(315,952,94,43,2);link(409,952,96,43,4)
  line(40,951,680,951,'#344962' if inv else rule)
  label(40,976,'ORRA     /     COMBAT EDITION','M',11.4,muted if inv else soft)
  label(680,977,f'{pno:02}   /   84','M',12,gold if inv else rust,'right')
 c.showPage()
def hd(t,sz=42): label(39,114,t,'T',sz,ivory if inv else ink,maxw=652)
def dial(x,y,r,col,ticks=60):
 c.saveState()
 ring(x,y,r,col,1);ring(x,y,r*.83,col,.6)
 for i in range(ticks):
  a=i/ticks*2*pi;L=r*(.86 if i%5==0 else .93)
  line(x+L*cos(a),y+L*sin(a),x+r*cos(a),y+r*sin(a),col,1.4 if i%5==0 else .55)
 for a,l in [(pi*2*.283-pi*.5,.77),(pi*2*.273-pi*.5,.54)]:
  line(x,y,x+r*l*cos(a),y+r*l*sin(a),col,2)
 star(x,y,r*.22,col);c.restoreState()
from reportlab.lib.utils import ImageReader
D=Path('tmp/pdfs/second')
src=['7b6c9','885e3','6914c','799ad','adad2','97012','ab63c','2e905','389e1']
arts=[str(next(Path('generated_images').glob('exec-'+s+'*.png'))) for s in src]
dims=[ImageReader(f).getSize() for f in arts]
print('art sizes',dims)
def rows(f):
 return [line.split('|') for line in f.read_text().splitlines() if line.strip()]
roster=rows(D/'style.txt')
old=rows(Path('tmp/pdfs/cast.txt'));new=rows(D/'extra.txt')
roles={n:['Top','Jungle','Mid','Carry','Support'][i%5] for i,(n,*_) in enumerate(old)}
roles.update(dict(Tess='Mid',Fen='Top',Oriel='Jungle',Vitra='Carry',Panna='Mid',Toll='Support'))
bios={r[0]:r for r in old+new}
orders=[r[0] for r in roster]
newNames=[r[0] for r in new]
assert set(orders)==set(roles)==set(bios) and len(orders)==31
def amend(who,field,t):bios[who][field]=t
amend('Hocus',2,'A rabbit pulled a missing magician’s coat through a hat. Each time he performed the trick, he looked a little more like his old partner. He still hears applause inside the lining.')
amend('Hocus',7,'Three hats open. Hocus may leap out of one. A pair of white hair tufts gives away the real exit.')
amend('Hocus',8,'A gloved hand in the brim steals his cuff. A purple paper spiral winds inward at each working portal.')
amend('Ducky',2,'A lifeguard promised a child he would never let go. The toy around his shoulders came alive and held on for him. They count each swimmer twice. Today they found a girl who has held her breath for 180 years.')
amend('Ducky',8,'He blows his whistle at the duck. The tow rope tightens only when an ally accepts.')
amend('Penny',2,'The treasury gave a living bank a human face so customers could look her in the eye. In a crack in her porcelain hip she discovered five deeds to the land promised to Aster.')
amend('Check',2,'A prince gave a toy knight a human body. The horse still guards his back. Yesterday the bridge added two million names to Check’s oath. He must let every one of them cross.')
amend('Moss',2,'A child planted a seed in the broken collar of a quarry statue. The first flower woke a gardener cut from living stone. He walks south each spring in search of the initials on his pot.')
amend('Orris',2,'This dragon has walked in an old man’s shape for 180 winters. He could spend the last summer of Aster to warm its trains. The mountain families have never asked what keeps their own children warm.')
amend('Jolt',8,'He listens to the fork at his ear. A thin zigzag connects the targets before the current jumps.')
amend('Smudge',3,'Run faster over fresh paint.')
amend('Tess',3,'Foes crossing her thread get marked.')
amend('Mara',2,'Mara swore no subject would be forced from home. When she learned whose land her palace stood on, her sword broke into six pieces. She ordered the palace emptied. Her generals have yet to move.')
amend('Skip',3,'Swapping charges the next hit.')
amend('Skip',8,'He tunes the dial to fix a crooked smile. Three cyan scan lines mark the double’s route.')
amend('Sola',7,'Close two rings on a target zone. The outlined center goes dark and safe just before they meet.')
amend('Rivet',3,'Motion adds force to the ball.')
amend('Nana Nix',8,'She measures a mitten against her thumb. Blue stitches race along the ground, then solid ice rises.')
amend('Fen',3,'Alternate paws to gain a guard.')
amend('Toll',7,'A ring shields allies on its way out and clears a slow or root on return. Enemies can knock a target out of the ring before it comes back.')
amend('Pip & Gulp',3,'Gulp eats rubble for armor.')
amend('Iris',5,'Aim a delayed shot at the ground.')
amend('Jolt',4,'Tag a foe with a conductor.')
amend('Panna',8,'She catches a drip with her spoon. A wafer grid draws the safe curve before the soft ridges set to ice.')
# Window boundaries in each supplied plate. The PDF frames reference the complete, unaltered sheets.
cuts=[
 [[(456,0),(448,450),(468,630),(491,866)],[(862,0),(868,866)],[(1337,0),(1348,415),(1347,630),(1362,866)]],
 [[(415,0),(420,133),(509,169),(504,368),(509,527),(466,615),(442,866)],[(857,0),(859,310),(855,550),(823,866)],[(1278,0),(1287,340),(1285,590),(1281,866)]],
 [[(510,0),(509,206),(487,335),(430,421),(427,630),(429,866)],[(907,0),(907,542),(890,866)],[(1341,0),(1345,200),(1343,407),(1336,866)]],
 [[(506,0),(505,359),(490,420),(454,449),(454,477),(492,532),(494,866)],[(869,0),(866,385),(848,506),(842,866)],[(1251,0),(1256,866)]],
 [[(430,0),(430,64),(483,116),(478,170),(443,301),(441,432),(422,572),(416,866)],[(841,0),(839,394),(845,866)],[(1333,0),(1333,465),(1301,604),(1270,819),(1270,866)]],
 [[(450,0),(454,866)],[(901,0),(894,451),(898,866)],[(1343,0),(1341,690),(1347,866)]],
 [[(411,0),(412,387),(421,866)],[(901,0),(910,402),(903,525),(873,640),(766,866)],[(1330,0),(1320,309),(1370,625),(1435,866)]],
 [[(465,0),(470,973)],[(1051,0),(1057,230),(1039,403),(1052,973)]]
]
def frame(i,x,top,w,h,align=.5):
 sheet=i//4;k=i%4;W0,H0=dims[sheet]
 b=[[(0,0),(0,H0)]]+cuts[sheet]+[[(W0,0),(W0,H0)]]
 a,z=b[k],b[k+1];x0=min(q[0] for q in a);x1=max(q[0] for q in z)
 height=H0;ww=x1-x0
 scale=min(w/ww,h/height)
 X=x+(w-ww*scale)*.5-x0*scale;Y=top+(h-height*scale)*align
 c.saveState()
 path=c.beginPath()
 for j,(xx,yy) in enumerate(a+z[::-1]):
  (path.lineTo if j else path.moveTo)(X+xx*scale,H-Y-yy*scale)
 path.close();c.clipPath(path,stroke=0,fill=0)
 c.drawImage(arts[sheet],X,H-Y-H0*scale,W0*scale,H0*scale)
 c.restoreState()
def add_page(n,t,bg='#FFFFFF'):
 assert n==c.getPageNumber()
 c.bookmarkPage('pg'+str(n));c.addOutlineEntry(t,'pg'+str(n),0,False)
 rect(0,0,W,H,bg)
def footer(n):
 line(34,950,686,950,'#CBC5BA')
 label(34,975,'ELSEFALL   /   EDITION III','M',11,soft)
 label(359,975,'ROSTER  02','M',11,rust,'center');link(286,952,140,44,2)
 label(686,975,'%02d    /    84'%n,'M',11,soft,'right')
def titleband(n,title):
 star(40,38,7,rust);label(56,42,'ELSEFALL','B',13,ink)
 label(141,42,'/   '+title,'M',11.4,soft)
 label(686,42,'CONTENTS    03','M',11.4,rust,'right');link(568,11,126,45,3)
 line(34,58,686,58,'#CBC5BA')
