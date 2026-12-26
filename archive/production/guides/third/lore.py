start(75,'The opening call','PROLOGUE',True)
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
for i,(n,title) in enumerate([(76,'Map of Orra'),(77,'Six civilizations'),(80,'Aster and the other worlds'),(81,'Factions and the buried pact'),(2,'Illustrated roster'),(4,'The 5v5 battlefield'),(9,'Animation and effects'),(82,'The first season')]):
 row=i%4;x=43+(i//4)*328;y=704+row*54
 label(x,y,str(n).zfill(2),'M',14,gold);label(x+33,y,title,'B',16.2,ivory,maxw=283)
 line(x,y+15,x+299,y+15,'#2C4159');link(x,y-22,303,45,n)
label(43,926,'Select a chapter or use the contents link at the top of any page.','R',13.6,muted)
finish()
start(76,'Map of Orra','WORLD ATLAS',True)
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
 n+=73;x=40+(i//3)*328;y=819+(i%3)*45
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
 start(77+j,title,'CIVILIZATIONS    /    '+str(j+1)+' OF 3')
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
start(80,'Aster and the other worlds','BEYOND ORRA',True)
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
start(81,'Factions and the buried pact','POLITICS')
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
start(82,'Season one | Eleven minutes','SEASON ONE')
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
