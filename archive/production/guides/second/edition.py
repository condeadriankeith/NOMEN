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
dest='tmp/pdfs/second/full.pdf'
c=canvas.Canvas(dest,pagesize=(W,H),pageCompression=1)
c.setTitle('ELSEFALL II  /  31 Heroes of Orra')
c.setSubject('World atlas, character design and gameplay direction for an original 5v5 Roblox MOBA')
c.setAuthor('ELSEFALL  /  Character edition')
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
  line(40,951,680,951,'#344962' if inv else rule)
  label(40,976,'THE CITY AT 03:17     /     WORLD & HERO GUIDE','M',11.4,muted if inv else soft)
  label(680,977,f'{pno:02}   /   45','M',12,gold if inv else rust,'right')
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
 label(34,975,'ELSEFALL    /    ORRA    /    EDITION II','M',11,soft)
 label(359,975,'ROSTER  02','M',11,rust,'center');link(286,952,140,44,2)
 label(686,975,'%02d    /    45'%n,'M',11,soft,'right')
def titleband(n,title):
 star(40,38,7,rust);label(56,42,'ELSEFALL','B',13,ink)
 label(141,42,'/   '+title,'M',11.4,soft)
 label(686,42,'CONTENTS    03','M',11.4,rust,'right');link(568,11,126,45,3)
 line(34,58,686,58,'#CBC5BA')
add_page(1,'Elsefall | The character edition')
label(40,51,'ORRA    /    THE CITY AT 03:17','M',12.3,rust)
label(680,51,'VOLUME II    /    CHARACTER DESIGN','M',12.3,rust,'right')
line(40,70,680,70,'#D5CBBF')
label(357,188,'ELSEFALL','T',112,ink,'center',685)
label(360,240,'The wardrobe of a world in two places','I',23,rust,'center')
for i,x,w,yy,hh in [(4,15,234,281,460),(29,248,229,284,456),(0,487,218,290,459)]:frame(i,x,yy,w,hh)
line(40,770,680,770,'#C5BAAE')
label(41,827,'31 heroes of Orra','T',41,ink)
label(679,821,'5v5    /    ROBLOX','M',13,rust,'right')
par(42,868,632,'A painter ferries people home on wet ink. A station bell refuses to ring. A tailor hides an entire district in the pockets of its residents.','L',18.7,25,body,3)
label(41,964,'FEN     /     TOLL     /     SMUDGE','M',12,soft)
label(679,964,'OPEN THE CAST    >','B',13,rust,'right')
link(0,0,W,H,2);c.showPage()
poster=os.getenv('FOR_POSTER')=='yes'
add_page(2,'The illustrated roster')
label(31,65,'ELSEFALL','T',54,ink)
label(690,39,'THE HEROES OF ORRA','M',12,rust,'right')
label(690,63,'25 RETURNING     /     06 NEW','M',11.5,soft,'right')
line(32,83,688,83,'#D8CCBD')
for i,(nm,cap,sw,info) in enumerate(roster):
 a,b=divmod(i,8);x=25+b*84;y=101+a*211
 frame(i,x+1,y,82,154,.70)
 label(x+42,y+170,nm,'B',13.2 if len(nm)<10 else 12,ink,'center',84)
 label(x+42,y+187,roles[nm].upper(),'M',9.6,'#'+sw.split()[0],'center')
 if nm in newNames:star(x+10,y+9,5.5,'#B2342F')
 link(x,y,84,195,i+5)
 if b==0 and a>0:line(32,y-13,688,y-13,'#E8E3DD')
dial(654,795,27,rust)
label(654,849,'ASTER' if poster else 'INDEX','M',11.4,rust,'center')
label(654,875,'03:17' if poster else '03','T',18,ink,'center')
link(607,733,88,191,3)
line(31,948,688,948,'#C5BAAE')
star(39,972,5.5,rust);label(53,976,'NEW ARRIVAL','M',11.5,rust)
label(688,976,'31 CHARACTERS     /     EDITION II','M',11.5,soft,'right')
c.showPage()
if poster:
 c.bookmarkPage('pg3')
 for page_n in range(4,36):c.bookmarkPage('pg'+str(page_n))
 c.showPage();c.save();sys.exit(0)
add_page(3,'Contents and six new arrivals',ivory)
titleband(3,'ART DIRECTION')
label(34,123,'Six new arrivals','T',44,ink)
par(35,166,642,'Start with a small, familiar gesture. Let a piece of clothing do something impossible with it. When the gesture becomes a spell, the other team can see trouble coming.','L',18,25,body,3)
for j,(nm,idea) in enumerate([('Fen','Two empty sleeves argue over which one gets to catch you.'),('Tess','A seamstress takes your measurements from across the lane.'),('Oriel','One moth sleeve opens here. The other unfolds a street away.'),('Panna','The last drip of summer freezes into an escape ramp.'),('Vitra','A cat taps a lamp and sends the light around a corner.'),('Toll','A brass bell walks on tiptoe to avoid ringing too soon.')]):
 i=orders.index(nm);n=i+5;y=272+63*j
 line(35,y-16,684,y-16,rule);label(35,y+11,nm,'B',19,ink)
 label(132,y+10,idea,'R',15,body,'left',500);label(681,y+10,str(n).zfill(2),'M',13,rust,'right')
 link(32,y-16,661,60,n)
label(35,674,'CHAPTERS    /    SELECT A TITLE OR A HERO ON PAGE 2','M',12,teal)
for j,(n,t) in enumerate([(2,'Illustrated roster'),(4,'Battlefield silhouettes'),(5,'Character profiles'),(36,'The opening call'),(37,'Map of Orra'),(38,'Cultures and magic'),(41,'The worlds beyond'),(42,'Factions and the pact'),(43,'Match rules'),(44,'Motion and effects'),(45,'Opening season')]):
 x=35+(j//6)*330;y=715+39*(j%6)
 label(x,y,str(n).zfill(2),'M',13,rust)
 label(x+32,y,t,'B',16.6,ink)
 link(x-2,y-23,298,34,n)
footer(3);c.showPage()
add_page(4,'Battlefield silhouettes',ivory)
titleband(4,'CAMERA STUDY')
label(32,117,'The view from above','T',42,ink)
label(685,113,'ASTER CENTRAL','M',11.9,rust,'right')
photo(8,150)
label(35,584,'CONCEPT ART     /     TOLL, SMUDGE AND MARA     /     PROPOSED MATCH CAMERA','M',11,soft)
for k,(nm,bl) in enumerate([('Toll','A round brim and the open space under it separate the head from the bell. The outward ring carries the shield. Watch for a second, finer rim on its way back.'),('Smudge','The painter leads with his shoulder. A flattened blue arc continues the bristle path and tapers to the actual end of the strike. The cream impact star appears only on contact.'),('Mara','The queen stays still inside a red triangle. The sword moves for her. Space the shards wide enough to show a safe path between them, even when several heroes fill the lane.')]):
 y=637+k*100
 label(35,y,nm,'T',24,ink)
 par(170,y-3,511,bl,'R',16.3,21,body,4)
 if k!=2:line(36,y+66,685,y+66,rule)
footer(4);c.showPage()
for i,(nm,cap,sw,details) in enumerate(roster):
 n=5+i
 name,home,bio,trait,one,two,ult,effect,anim=bios[nm]
 add_page(n,name+' | '+cap)
 color=['#'+v for v in sw.split()];accent=color[0]
 titleband(n,('NEW HERO' if nm in newNames else 'HERO')+'    /    '+str(i+1).zfill(2)+' OF 31')
 label(32,125,name,'T',50,ink,maxw=456)
 label(36,162,cap,'I',21,accent,maxw=470)
 label(684,106,home.upper()+'    /    '+roles[name].upper(),'M',13,ink,'right')
 for k,q in enumerate(color):
  rect(536+k*51,126,47,12,q)
  label(559+k*51,154,sw.split()[k],'M',9.8,soft,'center')
 frame(i,17,194,320,613)
 x=355;w=329
 y=219
 for z,(lab,bodycopy) in enumerate([('ORIGIN',bio),('SILHOUETTE & MOVEMENT',details),('PASSIVE',trait),('SKILLS',one+' '+two),('ULTIMATE   /   '+ult.upper(),effect)]):
  label(x,y,lab,'M',12.5,accent,'left',w)
  y=par(x,y+25,w,bodycopy,'L' if z==0 else 'R',15.25 if z==0 else 15.7,20.6,ink,7)+21
 print('%02d'%n,nm,'block ends at',int(y-41))
 if y-41>806:print('LONG SUMMARY',name)
 y=832;line(33,y,686,y,'#C8C1B8')
 label(35,864,'IDLE & EFFECTS','M',12.1,accent)
 par(188,863,494,anim,'R',15.8,21.6,body,3)
 line(34,934,686,934,'#CBC5BA')
 label(34,966,'<  '+(roster[i-1][0].upper() if i!=0 else 'CAMERA'),'M',11.5,soft)
 label(360,966,'ROSTER     /     %02d'%n,'M',12,rust,'center')
 label(686,966,(roster[i+1][0].upper() if i!=30 else 'THE WORLD')+'  >','M',11.5,soft,'right')
 link(28,938,195,55,n-1);link(252,938,218,55,2);link(489,938,200,55,n+1)
 c.showPage()

start(36,'The opening call','PROLOGUE',True)
dial(611,145,60,'#45637A')
label(39,142,'03:17','T',81,gold)
label(43,180,'LUMEN    /    SOUTH SWITCH REPAIR SHOP','M',13,jade)
y=251
for t in ['Skip has spent all night trying to tune the snow out of his face. When the picture clears, his little sister is looking back at him.','She is leaning over the counter at Aster Central. Someone has left a paper cup of coffee on the timetable. He can see the steam.']:
 y=par(43,y,626,t,'L',17.6,25,pale)+13
y=par(43,y+4,622,'“You said you’d pick me up. Where are you?”','I',24,32,gold)+14
for t in ['Behind Nell, the station clock says 03:17. The last train left at 03:06. She has been waiting eleven minutes.','Across the street, a nurse pulls a brass ticket out of the hospital lift. It bears tomorrow’s date and the name of a station demolished 180 years ago.']:
 y=par(43,y,625,t,'L',17.6,25,pale)+13
print('p2 end',y)
line(43,619,678,619,blue)
label(43,654,'INSIDE THE GUIDE','M',13,jade)
for i,(n,title) in enumerate([(37,'Map of Orra'),(38,'Six civilizations'),(41,'Aster and the other worlds'),(42,'Factions and the buried pact'),(2,'Illustrated roster'),(43,'The 5v5 battlefield'),(44,'Animation and effects'),(45,'The first season')]):
 row=i%4;x=43+(i//4)*328;y=704+row*54
 label(x,y,str(n).zfill(2),'M',14,gold);label(x+33,y,title,'B',16.2,ivory,maxw=283)
 line(x,y+15,x+299,y+15,'#2C4159');link(x,y-22,303,45,n)
label(43,926,'Select a chapter or use the contents link at the top of any page.','R',13.6,muted)
finish()
start(37,'Map of Orra','WORLD ATLAS',True)
hd('The mainland of Orra')
par(41,150,640,'Five old nations surround Lumen. Their railways converge at the one site that belongs to two cities.','R',16.3,21,pale,2)
random.seed(418)
def rough(path,it=2,v=.15):
 for i in range(it):
  out=[path[0]]
  for a,b in zip(path,path[1:]):
   d=random.uniform(-v,v);out+=[((a[0]+b[0])/2-d*(b[1]-a[1]),(a[1]+b[1])/2+d*(b[0]-a[0])),b]
  path=out
 return path
def regular(x,y,r,n=6,ofs=0):
 return [(x+r*cos(ofs+i*2*pi/n),y+r*sin(ofs+i*2*pi/n)) for i in range(n)]
c.saveState();c.translate(0,-190)
rect(0,0,720,546,'#0A2236')
for i in range(520):
 x=random.uniform(0,720);y=random.uniform(10,536);line(x,y,x+random.uniform(1,14),y,'#18394C',.6)
coast=[
 [(190,111),(161,77),(224,64),(267,73),(296,34),(335,42),(362,23),(397,52),(447,40),(503,71),(492,108)],
 [(492,108),(545,78),(574,116),(611,117),(604,152),(650,165),(635,201),(659,231),(619,249),(586,266),(613,291)],
 [(613,291),(670,306),(629,345),(604,353),(617,387),(584,406),(536,398),(512,458),(481,439),(454,473),(400,435)],
 [(400,435),(381,484),(324,471),(298,510),(264,479),(204,497),(213,461),(173,444),(158,400),(113,386),(132,340)],
 [(132,340),(62,347),(92,297),(52,270),(90,234),(74,191),(117,178),(98,142),(158,149),(190,111)]]
coast=[rough(p,3,.20) for p in coast]
inn=[(306,216),(405,204),(448,288),(363,346),(272,294)]
edges=[rough([coast[i][0],inn[i]],3,.11) for i in range(5)]
mids=[rough([inn[i],inn[(i+1)%5]],2,.10) for i in range(5)]
full=sum(coast,[])
for lw,co in [(19,'#10344B'),(10,'#1B4459'),(4,'#557889')]:poly(full,None,co,lw)
for i,tint in enumerate(['#32566A','#614553','#14605F','#443F6C','#265454']):
 k=(i+1)%5;poly(coast[i]+edges[k]+mids[i][::-1]+edges[i][::-1],tint,'#90A3A6',.95)
poly(sum(mids,[]),'#75542E',gold,1.25)
for x,y,r in [(121,98,17),(66,206,12),(84,383,10),(579,455,14),(623,424,10),(544,475,4),(660,387,17),(686,363,7),(170,481,23),(141,472,7),(227,38,9),(516,47,12),(459,20,9)]:
 coast2=rough(regular(x,y,r,7)+[(x+r,y)],2,.21)
 poly(coast2,'#21535C','#7598A2',.8)
for points in [[(305,161),(269,190),(239,224),(195,235),(160,273),(125,293),(76,313)],[(161,271),(112,261),(67,266)],[(198,232),(184,207),(134,199),(87,210)],[(397,130),(437,168),(487,195),(511,234),(511,278),(548,328),(572,356),(567,400)],[(307,302),(269,343),(331,370),(332,426),(324,477)]]:
 poly(rough(points,2,.13),None,'#7DBDCE',1.8,False)
for x,y in [(271,95),(292,79),(305,89),(323,70),(345,84),(364,66),(394,91),(416,78),(442,87),(214,120),(240,131),(540,150),(561,139),(192,397),(215,413),(242,423),(459,413)]:
 r=random.randint(9,17)
 poly([(x-r,y+5),(x,y-r),(x+r,y+5)],'#1F3547','#AABCC4',.8)
 poly([(x,y-r),(x+1,y+4),(x+r,y+5)],'#517183')
 poly([(x-r*.43,y-r*.4),(x,y-r),(x+r*.44,y-r*.4),(x,y-r*.57)],'#B3CDD6')
for x,y in [(168,174),(119,243),(241,261),(222,298),(562,216),(578,206),(487,324),(475,337),(366,421),(202,361),(327,451),(338,443),(236,376)]:
 for j in range(6):
  a=x+random.uniform(-14,14);b=y+random.uniform(-9,9)
  poly([(a-4,b+2),(a,b-9),(a+4,b+2)],'#75A298');line(a,b+1,a,b+5,'#86ABA2',.8)
for destx,desty,bx,by in [(339,156,412,204),(511,200,436,244),(518,358,440,301),(276,373,310,314),(167,251,245,282)]:
 c.setDash(5,4);poly([(357,271),(bx,by),(destx,desty)],None,'#FFD48D',1.7,False);c.setDash()
 ring(destx,desty,5,gold,1.4,night);ring(destx,desty,1.5,gold,1,gold)
for x,y,text in [(341,135,'KELD'),(516,182,'VEYR'),(522,387,'GALE'),(284,402,'SOMNA'),(165,228,'VELIS')]:
 label(x+1,y+1.5,text,'T',21,night,'center');label(x,y,text,'T',21,ivory,'center')
ring(357,271,19,gold,1.3,night);ring(357,271,12,jade,1,night);star(357,271,10,ivory)
label(356,239,'LUMEN','B',17,ivory,'center');label(357,313,'ASTER','M',15,gold,'center')
label(53,452,'The Outer','I',13,muted);label(69,471,'Sea','I',13,muted)
ring(628,65,20,'#678399');poly([(628,37),(633,65),(628,87),(623,65)],gold);poly([(602,65),(628,61),(655,65),(628,69)],ivory)
label(628,29,'N','M',11,ivory,'center')
label(454,513,'DASHED LINES   /   OLD RAILWAYS','M',11.2,pale)
c.restoreState()
label(40,776,'RAIL DESTINATIONS    /    SELECT A REGION','M',12,gold)
for i,(where,what,n) in enumerate([('Lumen','Central basin',4),('Velis','Western rivers',4),('Keld','Northern peaks',5),('Gale','Eastern straits',5),('Veyr','Crown plateau',6),('Somna','Southern vale',6)]):
 n+=34;x=40+(i//3)*328;y=819+(i%3)*45
 label(x,y,where,'B',19,ivory);label(x+94,y,what,'R',15.3,pale);label(x+289,y,'%02d'%n,'M',12,gold,'right');link(x,y-25,296,38,n)
finish()
regions=[
('Lumen','THE FREE CITY   /   CENTRAL BASIN','The lights belong to everyone.',
'Each block elects a night engineer. When someone moves in, the neighbors carry a wire from their own windows to the new front door. Losing power means somebody cut you loose.',
'Copper holds the last sound that passed through it. Engineers built public screens and message lines around that discovery. A recording can learn to answer if enough of a person survives in the wire.',
'The Grid Authority wants Rivet to sever the return line. She can do it, but every patient on her circuit depends on it. Iris is collecting names before the engineers meet to vote.','Rivet   /   Iris   /   Slice   /   Pip & Gulp   /   Vitra'),
('Velis','THE INK CANTONS   /   WESTERN RIVERS','A bridge must be witnessed.',
'The river moves each night. Before school, children walk the banks with a parent and a jar of ink. The first two people to agree on a crossing’s shape can paint it into being.',
'Two witnesses make ink hold until dawn. A court seal can make it last. A lone author like Paige can give an unfinished sentence a body for just a few breaths.',
'The public archive shows five empty fields pledged to Aster. Smudge recognizes a now crowded street under the paint. The archivists who taught him to read maps want this one burned.','Smudge   /   Tess   /   Paige   /   Penny'),
('Keld','THE HEARTH HOLDS   /   NORTHERN PEAKS','A guest eats before the fire does.',
'Families share a furnace and take turns staying up with it. At funerals a warm stone goes to the coldest house in the valley. Living dragons remember which family lent the heat.',
'Fire moves warmth from somewhere else. Every blaze Sizzle draws into his pan leaves a cold spot. Ice knitters trap that cold in thread and carry it out to the mountain glaciers.',
'Keld pledged its broadest valley to the evacuation. The valley now holds the furnaces for nine towns. Orris can keep them alive on borrowed heat, but he owes that summer to Aster.','Sizzle   /   Panna   /   Nana Nix   /   Moss   /   Orris'),
('Gale','THE CAPTAINS’ LEAGUE   /   EASTERN STRAITS','The sea has a ceiling.',
'The captain who brings home the most people in a storm gets the harbor vote. The rules count everyone who comes back breathing. A lifeguard shares one seat with his rescue duck.',
'At high tide, ships climb waterspouts into the ocean above the stars. Sailors bottle the weather there. Every downpour released at home steals a day of rain from someone along the same current.',
'The captains could ferry families out of the overlap. Doing so would ground the rain fleet for a growing season. April has already broken orders once over who deserves the water.','April   /   Skim   /   Jolt   /   Ducky'),
('Veyr','THE CROWN OF ROADS   /   NORTHEAST PLATEAU','The crown can break a promise.',
'The first child to cross a new bridge gives its guardian a name. For the rest of its life, the guardian remembers everyone it has promised to let through. Check remembers two million more than he did yesterday.',
'An oath takes physical form in metal, wood or glass. A blade chips when its owner bends the truth. The queen’s sword shattered the instant she learned the palace stood on pledged land.',
'Mara will give up her palace to make room for Aster. The generals have barred the roads, arguing that there will be no grain deliveries if an entire city arrives at the gates.','Mara   /   Check   /   Corvin   /   Rally'),
('Somna','THE NIGHT ASSEMBLY   /   SOUTHERN VALE','A country shares one dream.',
'By day the valley is a scatter of quiet farms. At night its citizens meet in one enormous city, where they vote, study and visit friends a hundred miles away. Inns keep a spare bed for travelers who fear the crossing.',
'An idea dreamed by enough people acquires a body. The dream sheds a detail each dawn unless someone remembers it aloud. Children recite the names of streets on their way to school.',
'Sola offers the dream city as a temporary refuge. Snooze knows the cost. Each new street takes a memory from a sleeping citizen. His own mother has forgotten the way back to their inn.','Hocus   /   Gill   /   Penny’s contacts   /   Snooze   /   Sola')]
regions[-1]=(*regions[-1][:-1],'Fen   /   Hocus   /   Snooze   /   Oriel   /   Gill   /   Sola')
for j,title in enumerate(['The city and the river','The peaks and the straits','The crown and the dream']):
 start(38+j,title,'CIVILIZATIONS    /    '+str(j+1)+' OF 3')
 for k in range(2):
  n=j*2+k;y=85+k*437
  name,place,quote,a,b,d,cast=regions[n];col=[teal,rust,'#315C8C','#006E68','#942E3C','#704794'][n]
  label(41,y+5,'0'+str(n+1)+'    /    '+place,'M',12.4,col)
  label(39,y+61,name,'T',48,ink)
  label(42,y+97,quote,'I',21,col)
  x=621;cy=y+52
  ring(x,cy,44,col,1.2);ring(x,cy,39,col,.5)
  poly(regular(x,cy,32,3+n,pi/2),None,col,1.4);poly(regular(x,cy,32,3+n,-pi/3),None,col,1.1);star(x,cy,19,col)
  yy=y+139
  for ll,bl in zip(['EVERYDAY','MAGIC','CONFLICT'],[a,b,d]):
   label(42,yy+1,ll,'M',11.6,col)
   yy=par(132,yy,546,bl,'R',15.5,20,body,4)+13
  print('region end',name,yy,'vs',y+378)
  label(42,y+378,'HEROES','M',11.6,col)
  label(132,y+378,cast,'B',15.3,ink)
  if k==0:line(40,y+405,680,y+405,rule)
 finish()
start(41,'Aster and the other worlds','BEYOND ORRA',True)
hd('Eleven minutes in Aster',37)
label(42,151,'ASTER    /    THE DISPLACED CAPITAL','M',12.8,gold)
y=par(42,193,635,'Aster’s clocks once set the hour for all five neighboring nations. Families put their births, marriages and last goodbyes on brass tickets. At the end of a life, the family rode that person’s route together.','L',17.3,24,pale,4)
y=par(42,y+13,635,'At 03:06 a train bound for the High Sea punctured its floor. To stop the flood, the dispatchers swapped Aster and its leaking gate for an empty valley in the Fold. Their neighbors promised to take in the evacuees eleven minutes later.','R',16,22,pale,4)
y=par(42,y+13,635,'Afraid the flood would follow, the five rulers cut the line and froze time in Aster. They taught their children that Aster had chosen exile. Lumen grew in the empty valley. When Rivet restored power 180 years later, the eleven minutes began.','R',16,22,pale,4)
par(42,y+7,635,'At 03:17 Nell reached Skip. Toll heard two replies.','B',16.5,22,gold,2)
line(41,478,679,478,blue)
label(41,511,'THREE WORLDS BEYOND THE MAINLAND','M',12.6,jade)
for i,(name,sub,txt) in enumerate([
 ('The Fold','TIME','A corridor between two versions of the same place. Information can cross freely. To move solid matter, an equal volume must travel back. Every opening replaces something, even if it is only air.'),
 ('The High Sea','GRAVITY','An ocean suspended above the stars. From its sea floor, Orra looks like a constellation. Gill can chart its currents, but the anchor he found is still attached to the breach in Aster.'),
 ('The Reverie','MEMORY','A world kept alive by remembered details. Somna’s dream capital occupies a single island here. Hocus can slip between islands through a hat. He has found a city that nobody admits to dreaming.')]):
 yy=558+i*132
 label(41,yy,name,'T',23,ivory);label(42,yy+27,sub,'M',12,gold)
 par(222,yy,451,txt,'R',15.2,20.5,pale,5)
 if i<2:line(41,yy+96,679,yy+96,blue)
finish()
start(42,'Factions and the buried pact','POLITICS')
hd('Who gets to come home?',40)
y=par(41,159,635,'The old treaty promised five parcels of land for an evacuation. Penny has the original deeds. Every parcel now has people living or working on it.','L',18.3,25,body,3)
for i,(name,tag,bl) in enumerate([
('The Grid Authority','SEAL THE CROSSING','Its engineers run Lumen’s clinics and water pumps. They will cut the line before one more building trades places. Rivet designed their emergency switch. She is now the only engineer refusing to certify it.'),
('The Return Office','RESTORE ASTER','Aster’s dispatchers have a lawful return order and two million stranded passengers. Their chief intends to execute the order even if it sends Lumen into the Fold. Nell can delay him by a single departure slot.'),
('The Five Keys','KEEP THE TREATY BURIED','The heirs of the original signatories guard the rail locks. Some fear a second flood. Others own the land owed to survivors. One of them forged the order against Iris using a dead king’s seal.'),
('Open Line','BUILD A THIRD ROUTE','Iris, Smudge and Corvin want to trade one empty room at a time and move families through in stages. Each neighborhood must offer real space. The first volunteers are giving up their own bedrooms.')]):
 yy=255+i*139
 line(40,yy-16,680,yy-16,rule);label(41,yy+13,name,'T',23,ink);label(679,yy+10,tag,'M',11.6,teal,'right')
 par(41,yy+44,637,bl,'R',15.6,21,body,4)
rect(0,811,720,125,night)
label(41,843,'THE HARD LIMIT','M',12.4,gold)
par(41,874,637,'On day thirty the engine will swap the entire valley back, taking Lumen with it. To save both cities, the heroes must seal the breach and open the five smaller rail exits first.','L',16,22,pale,3)
finish()
start(43,'The 5v5 battlefield','GAMEPLAY')
hd('Aster Central',41)
label(679,109,'5v5    /    12 TO 15 MINUTES','M',12.3,rust,'right')
photo(8,137,640,40)
label(40,520,'THE CLOCK PLAZA    /    TOLL AND SMUDGE AGAINST MARA','M',11.3,soft)
for i,(ll,txt) in enumerate([
('The goal','Break two towers along a lane, then destroy the enemy Anchor. Five rail locks power each Anchor. Each team sends one hero per lock. Matches explore different outcomes, so the same heroes can fight beside their rivals.'),
('The team','Send a fighter top, a mage mid and a ranged carry with a support to bottom. A fifth player hunts in the jungle. Waves give nearby allies gold and experience. Last hits add a small bonus. Buy gear at base.'),
('The junction','Every three minutes a station platform opens in the river. Hold it uncontested for six seconds to choose a side lane. A train door appears there and another at mid. Anyone can use the shortcut for twenty seconds.'),
('The play','Toll shields Smudge as he commits to a swing. Mara steps off the blue stroke to dodge his pull. She can cut him off from the returning ring with her sword shards, but doing so leaves the station door open.')]):
 yy=569+i*97
 label(40,yy,ll,'B',17,teal)
 par(172,yy,507,txt,'R',15,19.5,body,4)
finish()
start(44,'Animation and vector effects','ART DIRECTION',True)
hd('A brushstroke you can dodge',37)
par(41,157,635,'Keep the 3D swing readable with the effects switched off. Add a flat, sharply cut arc that shows exactly where the bristles will hit.','L',17.7,24,pale,3)
label(41,239,'SMUDGE    /    FIRST SWEEP    /    PROPOSED 0.60-SECOND TIMING','M',12.2,jade)
a=40
for i,(t,name,time,width,cl) in enumerate([('0.00','Anticipate',.18,192,'#7AB3FA'),('0.18','Swing',.10,107,'#60E2DB'),('0.28','Hit',.05,53,'#FFDD83'),('0.33','Recover',.27,288,'#AFA5ED')]):
 label(a,274,t,'M',12.4,ivory)
 rect(a,286,width-2,15,cl);label(a,325,name,'B',14,cl);a+=width
label(680,274,'0.60 s','M',12.4,ivory,'right')
for i,(ttl,bl) in enumerate([
('Camera','Aim for a high isometric look. Test a 55-degree downward angle and a 32-degree vertical field of view. Hold the hero slightly below center. Let players pan to scout, then ease back without rotating or zooming on kills.'),
('3D movement','Plant the lead shoe, turn the hips and let the handle pull the shoulders. Bend the bristles last. The brush rebounds after contact while the smock and tassel settle at different speeds. Steering returns during recovery.'),
('2D effects','Bind a flat, vector-style crescent to the bristle path. Add a dark inner edge, an ivory leading cut and three unequal droplets. Hold the star for three frames at 60 fps. Skip the star on a miss. Keep ground warnings visible underneath.'),
('Idle to combat','Give each hero a breathing loop, two rare idle gestures, a ready pose and a sprint start. Blend into turns, stops, three basic attacks, each skill, hit reactions, recall, defeat and a return pose. Cancel idle gestures on input.'),
('Team fights','Use a broken, toothed border for hostile zones and a solid rim for friendly ones. Keep targeting rings and silhouettes visible. On slower phones, remove decorative droplets and trails first. Let players disable shake and strong flashes.')]):
 yy=375+114*i
 line(40,yy-25,680,yy-25,blue)
 label(40,yy,ttl,'B',16.9,gold)
 par(178,yy,503,bl,'R',15.2,19.8,pale,5)
finish()
start(45,'Season one | Eleven minutes','SEASON ONE')
hd('Eleven minutes',45)
par(41,159,633,'An opening story told through changed streets, contested routes and the objects the heroes bring back from each match.','I',18,25,body,3)
for i,(tag,title,st) in enumerate([
('01   /   DAY 01','The second kitchen','Iris develops a photograph of two families at one table. In Lumen, a kettle disappears. In Aster, it begins to whistle. Players first see the exchange as a small change to the lane beside the station.'),
('02   /   DAY 06','The price of a bed','Slice carries a child’s drawing back through a delivery hatch. It matches the garden under Rivet’s hospital. The two families open one spare bedroom and exchange it for an empty waiting room. The first patient crosses safely.'),
('03   /   DAY 15','Five empty fields','Penny cracks her porcelain vault to reveal the deeds. The evacuation grounds are now a palace, a furnace valley, a rain reservoir, a crowded river street and the only public entrance to Somna’s dream city.'),
('04   /   DAY 29','The first departure','Mara opens the palace and turns the first key. Orris lends a winter’s heat. Gill guides Skim under the anchor as Nana Nix knots the breach shut. One train gets through. Four keys remain, and dawn is six hours away.')]):
 yy=257+i*124
 line(40,yy-22,680,yy-22,rule);label(40,yy,tag,'M',11.7,teal);label(216,yy+1,title,'T',21,ink)
 par(216,yy+29,462,st,'R',14.8,18.5,body,4)
rect(0,744,720,197,night)
label(41,776,'FINAL SCENE    /    PLATFORM ONE','M',12.3,gold)
par(41,811,637,'Nell steps through the door. Skip rushes forward, and she hugs his television casing before he can ask whether she recognizes him.','L',16.8,22,pale,3)
par(41,872,636,'Then a human voice comes from the train behind her.','R',15.7,21,muted,2)
label(41,913,'“Nell? Who’s that wearing my jacket?”','I',24,gold)
finish()
c.save()
