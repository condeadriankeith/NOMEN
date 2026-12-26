start(3,'Contents | Start here','CONTENTS')
hd('Inside the guide',44)
par(40,157,630,'Select a chapter, or tap any character on the roster. Each hero has a white page for play and a dark page for effects.','L',18,24,body,3)
for j,(n,t1,tx) in enumerate([
(2,'Illustrated roster','Select any of the 31 heroes. Stars flag the easiest starting picks.'),
(4,'The battlefield','Trace all three lanes, both bases and the two river pits.'),
(5,'How to win','Follow a wave, plan a jungle clear and decide when to leave lane.'),
(8,'The game camera','See how a large silhouette and a clear gap can save a life.'),
(9,'Skill effects','Compare threat shapes, color, movement and the timing of a hit.'),
(11,'Choosing a main','Compare the effort to learn and master each hero.'),
(13,'Heroes in play','Explore all 31 kits, from Smudge’s painted road to Nell’s clock.'),
(75,'The world of Orra','Meet six civilizations and the people on the other side of the tracks.'),
(82,'The opening season','Follow the first thirty days of the evacuation.'),
(83,'Production checks','Test the effects against a ten-player fight on a phone.'),
(84,'Reference studies','Open the animation breakdowns and technical references.')]):
 y0=237+63*j
 line(40,y0-19,680,y0-19,rule)
 label(40,y0+7,str(n).zfill(2),'M',15.1,rust)
 smartline(87,y0+8,225,t1,'T',19.2,ink)
 smart(335,y0,338,tx,'R',14.65,18.6,body,2)
 link(35,y0-19,654,58,n)
finish()
