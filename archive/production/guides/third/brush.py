start(10,'Animation and vector effects','ART DIRECTION',True)
hd('A brushstroke you can dodge',37)
par(41,157,635,'Keep the 3D swing readable with the effects switched off. Add a flat, sharply cut arc that shows exactly where the bristles will hit.','L',17.7,24,pale,3)
label(41,239,'SMUDGE    /    BROADSIDE    /    PROPOSED 0.60-SECOND TIMING','M',12.2,jade)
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
