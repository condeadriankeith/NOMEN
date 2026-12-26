attacks=dict(rows(fpath/'attacks.txt'))
assert list(attacks)==orders
def idletxt(n):
 return bios[n][8].split('. ')[0]+'.'
for idx,(k,r,fx) in enumerate(zip(kits,roster,fxs)):
 nm,diff,tagline,passive,s1,s2,ult,learn,master,counter=k
 cap,sw,details=r[1:]
 origin,story,ultname=bios[nm][1],bios[nm][2],bios[nm][6]
 cl=['#'+s for s in sw.split()];prime=cl[0];number=13+idx*2
 pageheading(number,nm+' | '+cap,roles[nm].upper()+'    /    '+origin.upper(),'CONTENTS')
 smartline(32,122,396,nm,'T',51,ink)
 smartline(36,157,395,cap,'I',20.3,prime)
 for j,(what,scoreval) in enumerate(zip(['LEARN','MASTER'],diff)):
  y=103+30*j;label(461,y,what,'M',11.7,soft);score(529,y-9,scoreval,prime,13);label(684,y,scoreval+' / 5','B',14.4,ink,'right')
 frame(idx,21,179,252,484)
 for j,cc in enumerate(cl):
  rect(40+j*76,674,69,7,cc)
  label(74+j*76,699,cc[1:],'M',10.7,soft,'center')
 x=292;w=392
 y=196
 y=smart(x,y,w,story,'L',15.1,19.8,ink,6)+17
 a0=y
 for j,(a,skill) in enumerate([('A',attacks[nm]),('P',passive),('1',s1),('2',s2),('U',ultname+'~'+ult)]):
  title,explain=skill.split('~')
  pill(x,y-14,21,20,prime,None,3)
  label(x+10.5,y+1,a,'B',13.7,'#FFFFFF','center')
  label(x+30,y+1,title,'B',16.5,prime)
  y=smart(x,y+23,w,explain,'R',15.05,18.7,ink,3)+16
 if y>737:print('KIT-END',nm,y)
 line(35,719,685,719,'#BEC7C7')
 smartline(35,755,646,tagline,'T',23.4,ink)
 for j,(ttl,tx) in enumerate([('PRACTISE',learn),('MASTER',master),('COUNTER',counter)]):
  yy=794+j*51
  label(36,yy,ttl,'M',11.8,prime);smart(134,yy,551,tx,'R',15.1,19.3,body,2)
 foot_nav(number,idx);c.showPage()
 n=number+1
 pageheading(n,nm+' | '+ultname+' • VFX',nm.upper()+'    /    EFFECTS','CONTENTS',True)
 smartline(34,118,525,ultname,'T',42,ivory)
 label(685,113,'U  /  KEY ART','M',11.6,gold,'right')
 power(idx,35,143,650,365)
 a,b,d=map(float,fx[0].split())
 names1=['Windup','Active','Dissolve']
 starts=[0,a,b];ends=[a,b,d]
 def fmt(z):return f'{z:.2f}'
 for j,col in enumerate([az,gold,jade]):
  x=35+starts[j]/d*650
  rect(x,521,(ends[j]-starts[j])/d*650-2,6,col)
  label(35+j*220,551,names1[j].upper()+'   '+fmt(starts[j])+'–'+fmt(ends[j])+' s','M',11.25,col)
 for j,(nm2,desc) in enumerate(zip(['ATTACK','P   /   PASSIVE','1   /   '+s1.split('~')[0].upper(),'2   /   '+s2.split('~')[0].upper(),'U   /   '+ultname.upper()],fx[1:])):
  y=590+49*j
  line(35,y-19,685,y-19,'#2C445D')
  smartline(35,y,161,nm2,'M',11.9,gold if j==4 else jade)
  smart(206,y,478,desc,'R',14.95,18.3,ivory if j==4 else pale,2)
 line(35,822,685,822,blue)
 label(35,845,'IDLE & MOVEMENT','M',11.5,gold)
 txt=idletxt(nm)+' '+details
 smart(35,870,648,txt,'R',14.55,18.6,pale,4)
 foot_nav(n,idx,True);c.showPage()
