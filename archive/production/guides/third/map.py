import math
az='#5BC5FF';scar='#FF7D71';grass='#A7D273';op='#234654';water='#53CFD9'
def stone(x,y,r,n,aa=-pi/2):
 return [(x+r*cos(aa+i*pi*2/n),y+r*sin(aa+i*pi*2/n)) for i in range(n)]
def pill(x,y,w,h,bg,edge=None,r=5):
 fc(bg)
 if edge:sc(edge)
 c.setLineWidth(0.9);c.roundRect(x,H-y-h,w,h,r,stroke=bool(edge),fill=True)
def hpath(pts,col,width,dash=None,closed=False):
 c.saveState();c.setLineCap(1);c.setLineJoin(1);sc(col);c.setLineWidth(width)
 if dash:c.setDash(dash)
 p=c.beginPath();p.moveTo(pts[0][0],H-pts[0][1])
 for x,y in pts[1:]:p.lineTo(x,H-y)
 if closed:p.close()
 c.drawPath(p,0,1) if False else c.drawPath(p,stroke=1,fill=0)
 c.restoreState()
def arrow(pts,col,w=3,sz=9):
 x,y=pts[-1];a,b=pts[-2];arg=math.atan2(y-b,x-a)
 hpath(pts,night,w+3);hpath(pts,col,w)
 poly([(x+sz*cos(arg),y+sz*sin(arg)),(x+sz*cos(arg+2.25),y+sz*sin(arg+2.25)),(x+sz*cos(arg-2.25),y+sz*sin(arg-2.25))],col,night,.9)
def tag(x,y,txt,s=14,cl=ivory,clr=night):
 w=fm.stringWidth(txt,'B',s)+15
 pill(x-w/2,y-10.5,w,21,clr,None,4)
 label(x,y+4.5,txt,'B',s,cl,'center')
def field_icon(t,x,y,col=gold,scal=1):
 c.saveState();c.translate(x,H-y);c.scale(scal,scal);c.translate(0,-H)
 if t=='base':
  poly(stone(0,0,32,8,pi/8),night,col,2);ring(0,0,24,col,1.7);poly(stone(0,0,19,4),col);star(0,0,11,night)
 if t=='tower':
  ring(0,2,13,night,1.5,night);ring(0,0,12.3,col,1.35,night)
  pts=[(-6,6),(-4,0),(-7,-3),(-7,-7),(-4,-7),(-4,-4),(-1,-4),(-1,-7),(1,-7),(1,-4),(4,-4),(4,-7),(7,-7),(7,-3),(4,0),(6,6)]
  poly(pts,col);line(-6,7,6,7,col,1.8)
 if t=='camp':
  ring(0,0,10,'#8AAEAD',.8,night);poly([(-6,4),(-3,-4),(0,0),(3,-6),(6,4)],ivory)
 if t=='buff':
  poly(stone(0,0,15,6),night,col,1.8);poly([(-7,2),(-3,-2),(-4,-5),(0,-2),(4,-9),(5,-4),(8,1),(5,7),(-4,7)],col);star(1,3,4,night)
 if t=='bush':
  pill(-14,-6,28,15,'#2C5B50',None,6)
  for dx in [-9,-3,3,9]:poly([(dx-4,5),(dx-2,-4),(dx+3,-8),(dx,5)],grass)
 if t=='wall':
  hpath([(-12,3),(-5,-4),(10,-4)],'#101D29',14);hpath([(-12,2),(-5,-5),(10,-5)],'#899294',10)
 if t=='station':
  poly(stone(0,0,17,8,pi/8),night,ivory,1.1);ring(0,0,11,gold,1.4);star(0,0,8,gold)
 if t=='boss':
  poly(stone(0,0,15,6),night,col,1.2);poly([(-9,-6),(-4,-3),(0,-8),(4,-3),(9,-6),(6,4),(0,9),(-6,4)],col);poly([(-5,-2),(-1,2),(-4,2)],night);poly([(5,-2),(1,2),(4,2)],night)
 if t=='stop':
  poly(stone(0,0,13,4),night,gold,1.3);line(-3,-4,-3,4,gold,2.4);line(3,-4,3,4,gold,2.4)
 c.restoreState()
def map_draw(x,y,side,route=False):
 c.saveState();c.translate(x,H-y);c.scale(side/600,side/600);c.translate(0,-H)
 clip=c.beginPath();clip.rect(0,H-600,600,600);c.clipPath(clip,stroke=0,fill=0)
 rect(0,0,600,600,'#122D36')
 flip=lambda pts:[(600-x,600-y) for x,y in pts]
 mirror=lambda pts:[(y,x) for x,y in pts]
 def four(pts):return [pts,flip(pts),mirror(pts),flip(mirror(pts))]
 for a in range(-600,620,25):
  line(a,0,600+a,600,'#193743',.62);line(a,600,600+a,0,'#193743',.62)
 for pts in four([(89,147),(244,300),(103,444),(77,431),(80,253)]):
  poly(pts,'#204943','#214A4D',1)
 for bld in four([(17,105),(23,134),(20,164),(23,218),(23,257),(23,309),(21,357),(18,397),(19,443)]):
  for ix,(xx,yy) in enumerate(bld):poly(stone(xx,yy,12+ix%3*3,6,pi/4),'#1E3D43','#38515C',.6)
 # River and stone margins
 river=[(-17,-17),(86,86),(144,157),(187,193),(225,222),(275,274),(325,326),(375,378),(413,407),(456,443),(514,514),(617,617)]
 for w,t in [(70,'#0D232F'),(62,'#327A7F'),(56,'#165770'),(43,'#1D6E80')]:hpath(river,t,w)
 for i in (-12,10):
  hpath([(u+i,v-i) for u,v in river],'#4497A3',1.0,[9,6,3,8])
 for rg in (114,124):
  ring(300,300,rg,'#60817A',.55)
 # Jungle paths, heavy terrain and clustered trees
 r=random.Random(44)
 for g in four([(60,390),(142,372),(184,324),(245,305),(279,277)]):
  hpath(g,'#152E32',20);hpath(g,'#415751',15)
 for g in four([(60,225),(126,253),(184,295),(201,346),(236,364)]):hpath(g,'#405D53',15)
 for g in four([(116,417),(122,359),(124,292),(126,248),(159,192)]):hpath(g,'#405D53',13)
 for seg in [[(93,188),(109,199),(120,223)],[(97,277),(116,295),(146,295)],[(161,234),(156,247),(174,258)],[(87,329),(103,343)],[(152,337),(164,316)],[(210,257),(223,278)],[(125,398),(143,387)],[(186,372),(194,363)]]:
  for path in four(seg):
   hpath([(u,v+3) for u,v in path],'#102633',20);hpath(path,'#395356',18);hpath([(u,v-2) for u,v in path],'#798B85',14);hpath([(u,v-4) for u,v in path],'#9BA79A',1.2)
   for xx,yy in path:
    for _ in range(4):
     u,v=r.uniform(-12,12)+xx,r.uniform(-12,12)+yy
     d0=r.uniform(3.5,6.8)
     poly(stone(u,v,d0,6),r.choice(['#32604E','#416C50','#2B5B4E']),'#192F30',.6)
     poly(stone(u-1,v-2,d0*.65,5),'#547B53')
 # objective pools
 for (xx,yy,nm,cl) in [(173,173,'LEVIATHAN','#F3C55F'),(427,427,'HERON','#8FE8EC')]:
  ring(xx,yy,41,'#53635B',6,night);ring(xx,yy,36,cl,1.5,'#14485A');ring(xx,yy,28,cl,.7,'#123545')
  for s in (0,pi):
   hpath([(xx+41*cos(a*.1+s),yy+41*sin(a*.1+s)) for a in range(2,15)],'#236777',9)
  field_icon('boss',xx,yy-6,cl,1.06)
  if not route:tag(xx,yy+17,nm,11.4,cl)
 # Lanes and brass rail inlay
 top=[(60,540),(60,112),(64,92),(74,74),(92,64),(112,60),(540,60)]
 for track in [top,flip(top),[(60,540),(540,60)]]:
  for width,color in [(40,'#0D1F2D'),(34,'#A99C72'),(30,'#5A5F5C'),(24,'#384957'),(21,'#586064')]:hpath(track,color,width)
  hpath(track,'#B8AD88',1.3,[8,7])
 for g in four([(98,145),(151,210),(210,314),(260,250),(96,427),(150,350)]):
  for xx,yy in g:field_icon('bush',xx,yy,grass,.88)
 for g in four([(132,251),(135,369),(186,299)]):
  for k,(xx,yy) in enumerate(g):
   field_icon('buff' if k==2 else 'camp',xx,yy,gold,1.0)
 dial(300,300,31,'#E6BE69',36)
 field_icon('station',300,300,gold,1.25)
 for x0,y0 in [(76,76),(524,524)]:field_icon('stop',x0,y0,gold,1.02)
 for color,base,mode in [(az,(60,540),0),(scar,(540,60),1)]:
  x0,y0=base
  ring(x0,y0,56,color,.8);ring(x0,y0,49,'#678485',.55)
  field_icon('base',x0,y0,color)
  pts=[(60,446),(60,308),(60,162),(154,540),(292,540),(438,540),(130,470),(182,418),(236,364)]
  for xx,yy in (flip(pts) if mode else pts):field_icon('tower',xx,yy,color)
 if not route:
  for xx,yy,t,cl in [(55,25,'TOP',ivory),(545,579,'BOTTOM',ivory),(304,345,'MID',ivory),(75,583,'WEST ANCHOR',az),(525,18,'EAST ANCHOR',scar)]:tag(xx,yy,t,13,cl)
  for xx,yy,txt in [(226,226,'RIVER'),(374,374,'RIVER')]:
   c.saveState();c.translate(xx,H-yy);c.rotate(-45);c.translate(0,-H);label(0,0,txt,'M',10.5,'#AFDBE1','center');c.restoreState()
 else:
  for routepts,txt,col in [([(60,465),(60,198),(61,121)],'TOP',az), ([(150,450),(228,372),(273,327)],'MID',az), ([(145,533),(378,533),(476,533)],'CARRY',az), ([(146,553),(442,553),(444,503),(433,472)],'SUPPORT',jade), ([(97,458),(102,392),(135,369),(179,345),(186,299),(238,318),(281,362),(301,414),(343,408),(366,408),(386,417)],'JUNGLE',gold)]:
   arrow(routepts,col,5,11)
  for xx,yy,txt,col in [(65,89,'TOP',az),(263,298,'MID',az),(497,563,'CARRY',az),(465,499,'SUPPORT',jade),(139,312,'JUNGLE',gold)]:tag(xx,yy,txt,15,col)
  for j,(xx,yy) in enumerate([(135,369),(186,299),(301,414),(427,427)]):
   ring(xx,yy,14,night,1.4,gold);label(xx,yy+5,str(j+1),'B',16,night,'center')
 c.restoreState()
def map_page():
 start(4,'Aster Central | Tactical map','BATTLEFIELD     /     5v5',True)
 hd('Aster Central',43);label(680,110,'THREE LANES    /    10 PLAYERS','M',12.5,gold,'right')
 map_draw(40,136,640)
 for i,(t,txt,cl) in enumerate([('base','Anchor',az),('tower','Tower',scar),('station','Junction',gold),('stop','Side stop',gold),('camp','Small camp',ivory),('buff','Buff camp',gold),('bush','Brush',grass),('wall','Solid wall',ivory)]):
  x0=56+161*(i%4);y0=806+38*(i//4)
  field_icon(t,x0,y0,cl,.51 if not i else .89);label(x0+24,y0+5,txt,'R',14.6,pale)
 line(40,870,680,870,blue)
 par(41,900,637,'Push top along the west and north edges, mid through the clock, or bottom along the south and east. Break the three towers on one route to expose the opposing Anchor.','L',15.7,21,ivory,3)
 finish()
