start(83,'Production checks | Readability and performance','ART DIRECTION   /   APPROVAL TESTS',True)
hd('Can you see the escape?',39)
smart(40,157,639,'A finished effect must still teach the dodge when the glow, dust and camera shake are off. Build a simple floor shape first. Test that shape against the damage area before polishing the animation.','L',17,22.4,pale,3)
for j,title in enumerate(['01   WARN   /   0.00 s','02   HIT    /   0.65 s','03   FADE   /   1.55 s']):
 x=40+j*217;yt=238
 rect(x,yt,203,139,'#132B42')
 for off in range(0,196,22):
  line(x+off+4,yt+5,x+off+4,yt+134,'#193A51',.6)
 for off in range(0,137,22):
  line(x+4,yt+5+off,x+199,yt+5+off,'#193A51',.6)
 for n in range(3):
  xx=x+35+66*n
  col='#FF8C77' if j<2 else '#405465'
  if j==2:
   for kk in range(3):line(xx-7,yt+28+kk*28,xx+6,yt+28+kk*28,col,.8)
  else:
   if j and n==0:
    rect(xx-16,yt+14,32,111,'#287390')
    for y in [27,63,99]:
     poly([(xx-9,yt+y-8),(xx,yt+y+19),(xx+9,yt+y-8),(xx,yt+y)],'#B6FAF1')
   for sign in (-1,1):
    xx1=xx+sign*17
    hpath([(xx1,yt+14),(xx1,yt+124)],col,1.8,[6,4])
    for v in [30,65,100]:
     poly([(xx1,yt+v-4),(xx1,yt+v+4),(xx1-sign*6,yt+v)],col)
 if j==0:arrow([(x+36,yt+68),(x+58,yt+68)],jade,2.3,6)
 ring(x+(35 if j==0 else 68),yt+68,8,ivory,1.4,teal if j else '#E27958')
 label(x+1,yt+163,title,'M',11.65,gold)
smart(40,435,637,'April’s Cloudburst from above. Dodge into a dry strip before the left strike. The next two fire at 0.95 and 1.25 s. All damage ends at 1.55 s. Let the puddles dry by 1.96 s.','R',15.5,20.2,pale,3)
sectionrows(534,101,40,194,[
('Impact check','Match the first live frame to the contact pose. Show the bright accent for 2–3 frames at 60 fps only on a hit. A miss gets a fading edge. Hold the floor outline until damage ends.'),
('Phone check','Test a 360 px-wide preview with health bars. Ask five new players to identify the caster, danger and safe step after one viewing. Target four correct reads out of five for every skill.'),
('Team fight','Run ten heroes, two waves and a boss. Preserve enemy warnings, exits and target markers. Shorten trails, then drop spray, transparent layers and distant debris. Check again in grayscale.'),
('Roblox build','Attach trails to moving props, use short drawn flipbooks for impacts and low meshes for volume. Target 60 fps on the reference phone and 30 fps on the low tier. Measure both on devices.')],True,486)
label(40,924,'PROPOSED ACCEPTANCE TESTS   /   DEVICE RESULTS PENDING','M',11.5,jade)
finish()
start(84,'Motion references and design notes','REFERENCE LIBRARY')
hd('Motion references',40)
smart(40,154,638,'Open a row to visit the reference. The illustrations and timing values in this guide are original concepts for Elsefall. The linked examples informed movement, readability and production choices.','L',17,23,body,3)
rr=[
('01','Pinterest','Character skill effects VFX','Public previews showed contrasting attack silhouettes. Full clip playback required sign-in. The motion studies below use the artists’ public GIFs.','https://www.pinterest.com/search/pins/?q=character%20skill%20effects%20vfx'),
('02','Inguz   /   Real Time VFX','Hand-drawn slash and impact','See the lightning and impact loops. A hard angular shape collapses to a small bright core, then breaks into short streaks. Compare Jolt on page 48.','https://realtimevfx.com/t/hand-drawn-slash-impact-idea-unity-3d/17503'),
('03','Geri   /   Real Time VFX','Venom Slash','A shaped arc and scattered ground splashes move on different schedules. Compare the large paint curl and separate droplets on page 14.','https://realtimevfx.com/t/venom-slash-breakdown-of-the-effect-included/18903'),
('04','Riot Games','Clarity in League','Read about silhouette, visual hierarchy and matching effects to the area they affect. Page 83 translates those concerns into proposed tests.','https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/'),
('05','Riot Games','How to play','The five positions, lane pressure and neutral jungle objectives inform the format. Aster’s terrain, bosses, railway and rules belong to this design.','https://www.leagueoflegends.com/en-us/how-to-play/'),
('06','Roblox Creator Hub','Particle emitters','Use the flipbook controls to prototype compact, hand-drawn impact bursts. Compare the result at several camera distances.','https://create.roblox.com/docs/effects/particle-emitters'),
('07','Roblox Creator Hub','Trails','Use the two attachment points to shape a brush sweep, a coat edge or a moving blade. Check appearance across graphics settings.','https://create.roblox.com/docs/effects/trails')]
for j,(ind,publisher,title,detail,url) in enumerate(rr):
 y=255+92*j
 line(40,y-22,680,y-22,rule)
 label(40,y,ind,'M',12.5,rust);label(79,y,publisher.upper(),'M',11.3,teal)
 smart(79,y+28,206,title,'T',16.5,20,ink,2)
 smart(300,y+2,359,detail,'R',14.2,18.8,body,4)
 label(679,y+15,'>','B',14,rust,'right')
 c.linkURL(url,(39,H-y-67,684,H-y+21),relative=0,thickness=0)
line(40,878,680,878,rule)
smart(40,905,635,'Combat edition   /   Mechanics, match length and VFX timings are proposals. Validate balance and frame rate in a playable Roblox build.','I',15.2,20.8,body,2)
finish()
