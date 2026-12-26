start(11,'Learning curve and mobile controls','PLAY    /    DIFFICULTY')
hd('How hard is this hero?',40)
par(40,157,636,'Learn measures the first useful play. Master measures what it takes to repeat the best play under pressure. Both run from 1 to 5. A higher score never buys extra power.','L',17.3,23.8,body,3)
label(40,251,'LEVEL','M',11.5,rust);label(198,251,'LEARN   /   FIRST MATCH','M',11.5,rust);label(451,251,'MASTER   /   UNDER PRESSURE','M',11.5,rust)
for j,(tt,l,m) in enumerate([('Direct','One clear tap or aimed shot works on its own.','Repeat one action with forgiving timing.'),('Familiar','Add a stance, a pair of actions or a single resource.','Pick a good position and manage one timing window.'),('Practised','Track a second location or a changing count.','Read a rival and adjust your route, range or release.'),('Advanced','Prepare the exit before taking the first step.','Combine setup and timing while the enemy is moving.'),('Expert','Aim several linked parts before the attack works.','Rebuild the plan in motion after a target dodges or a link breaks.')]):
 yy=289+j*66;line(40,yy-21,680,yy-21,rule)
 label(40,yy,'0'+str(j+1),'M',12.2,teal);label(68,yy,tt,'B',16.2,ink)
 smart(198,yy,226,l,'R',14.6,18,body,3);smart(451,yy,230,m,'R',14.6,18,body,3)
rect(0,617,720,180,night)
label(40,650,'FIRST FIVE   /   A BEGINNER TEAM','M',11.8,jade)
for j,nm in enumerate(['Smudge','Slice','Paige','April','Ducky']):
 x=40+j*131
 label(x,690,nm,'T',21,ivory)
 label(x,715,roles[nm].upper(),'M',11.6,gold)
 link(x-4,663,126,65,portfolio_page(nm))
smart(40,748,636,'Start with one job each. Hold top, finish a jungle clear, send a wolf through mid, farm bottom and protect the carry. Add the first river fight once all five can get there on time.','R',15.3,20.7,pale,2)
label(40,841,'Controls on a phone','T',23,ink)
smart(40,870,635,'Move with the left thumb. Hold A to repeat basic attacks. Drag 1, 2 or U to aim, release to cast and slide onto cancel to abort. Tap a portrait for ally selection. P is automatic. A glowing rim means the same button can be pressed again.','R',15.5,21,body,4)
finish()
start(12,'All 31 heroes | Ratings by position','PLAY    /    ROLE INDEX')
hd('Choose a main',42)
smart(40,158,638,'Select a name to open the kit. Within each position, start at the top for the most approachable designs. Numbers are proposed playtest ratings.','L',17.4,23,body,3)
for ii,rolelist in enumerate([['Top','Jungle','Carry'],['Mid','Support']]):
 x0=40+ii*334
 y0=231
 for role in rolelist:
  members=sorted([(k[1],k[0]) for k in kits if roles[k[0]]==role])
  rect(x0,y0-19,306,28,night)
  label(x0+8,y0,role.upper(),'M',12.5,ivory)
  label(x0+176,y0,'LEARN','M',10.8,jade,'center')
  label(x0+258,y0,'MASTER','M',10.8,gold,'center')
  y0+=35
  for diff,nm in members:
   label(x0+6,y0,str(portfolio_page(nm)),'M',10.4,soft)
   smartline(x0+31,y0,101,nm,'B',15.2,ink)
   for j,(num,accent) in enumerate(zip(diff,[teal,rust])):
    x1=x0+143+j*82
    score(x1,y0-9,num,accent,7)
    label(x1+57,y0,num,'M',12,accent)
   line(x0,y0+8,x0+306,y0+8,rule)
   link(x0,y0-19,306,28,portfolio_page(nm));y0+=31.5
  y0+=9
 print('Ratings end',ii,y0)
 if ii==1:
  label(x0,y0+4,'PICK A PRACTICE GOAL','M',11.5,rust)
  smart(x0,y0+31,302,'Try the first drill five times. After four clean attempts, add a moving rival. Then practise the counter from the other side.','R',14.65,19.4,body,4)
finish()
