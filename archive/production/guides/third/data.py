kitdata=rows(fpath/'heroes.txt')
kits=kitdata[::2];fxs=kitdata[1::2]
assert len(kits)==31==len(fxs)
for row,d in zip(kits,roster):
 assert d[0]==row[0] and len(row)==10
 assert 1<=int(row[1][0])<=int(row[1][1])<=5
for f in fxs:
 assert len(f)==6 and len(f[0].split())==3
 a,b,d=map(float,f[0].split());assert 0<a<b<d
ids=["4472bdfb","0067ca9e","a1f1e672","2edcf0d9","0a16cdd5","3a092864","a5311606","785e1c45"]
sheets=[str(next(Path('generated_images').glob('exec-'+s+'*.png'))) for s in ids]
sizes=[ImageReader(f).getSize() for f in sheets]
def power(index,x,y,w,h):
 j,k=divmod(index,4)
 u,v=sizes[j];u/=2;v/=2
 ax=u*((k%2)+.5);ay=v*((k//2)+.5);r=max(w/(u-8),h/(v-8))
 c.saveState();p=c.beginPath();p.rect(x,H-y-h,w,h);c.clipPath(p,0,0)
 c.drawImage(sheets[j],x+w*.5-ax*r,H-y-h*.5+ay*r-2*v*r,2*u*r,2*v*r)
 c.restoreState()
def score(x,y,n,col=teal,s=9):
 n=int(n)
 for a in range(5):rect(x+a*(s+3),y,s,8,col if n>a else '#D9DFDE')
def portfolio_page(n):
 return 13+2*orders.index(n)
def foot_nav(n,i,dark=False):
 fg=pale if dark else body;accent=gold if dark else rust
 line(35,940,684,940,blue if dark else '#C7CBC8')
 prv=['<  '+('RATINGS' if not i else orders[i-1].upper()),'HEROES   02',('PLAY   '+str(n-1) if dark else 'VFX   '+str(n+1)),(orders[i+1].upper() if i<30 else 'WORLD')+'  >']
 p=[n-(2 if dark else 1) if i==0 else 13+2*(i-1),2,n+(-1 if dark else 1),15+2*i]
 for j,(x,align,t,pg,cl) in enumerate(zip([35,241,404,684],['left','center','center','right'],prv,p,[fg,fg,accent,fg])):
  label(x,971,t,'B',13,cl,align);link([30,163,328,495][j],942,[130,156,156,196][j],53,pg)
def smart(x,y,w,s,font,size,leading,col,n):
 ini=size
 while len(wrap(s,font,size,w))>n and size>12.6:
  size-=.2;leading-=.14
 if size<ini-1.05:print('SCALE',c.getPageNumber(),round(size,2),s[:60])
 return par(x,y,w,s,font,size,leading,col,n)
def smartline(x,y,w,s,font,size,col,align='left'):
 size=min(size,w/fm.stringWidth(s,font,1))
 label(x,y,s,font,size,col,align)
def pageheading(n,t,l,fright,dark=False):
 add_page(n,t,night if dark else '#FFFFFF')
 col1,col2,stroke=(gold,pale,blue) if dark else (rust,soft,'#C8CDCB')
 star(39,37,7,col1);label(54,41,'ELSEFALL','B',13,ivory if dark else ink)
 label(137,41,'/   '+l,'M',11.5,col2)
 label(685,41,fright+'   /   '+str(n).zfill(2),'M',11.5,col1,'right')
 line(34,58,685,58,stroke);link(31,10,106,45,3);link(550,9,139,45,3)
def sectionrows(start_y,inc,a,b,rows1,dd=False,width=470):
 for i,(h,txt) in enumerate(rows1):
  y=start_y+i*inc
  line(40,y-26,680,y-26,blue if dd else rule)
  label(a,y,h,'B',16.5,gold if dd else teal)
  smart(b,y,width,txt,'R',15.65,20.6,pale if dd else ink,int((inc-9)/20))
