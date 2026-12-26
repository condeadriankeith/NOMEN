start(9,'VFX target | Shape and timing','ART DIRECTION   /   EFFECTS',True)
hd('What a finished skill should look like',32.6)
par(40,155,639,'Aim for the clarity of a hand-drawn action sequence at match scale. Give each power one dominant shape, a brief point of contact and a recognizable way to disappear.','L',17.1,23,pale,3)
for i,(h,t,s) in enumerate([
(2,'Paper has weight','Paige’s wolf unfolds from one page. Its crease leads the charge. Loose corners lift only after the front paws land.'),
(16,'Water has a cutting edge','Skim’s 3D curl carries an ivory, inked lip. The opening inside it stays visibly clear so a player can dodge into it.'),
(8,'Glass changes direction','Vitra’s windows stand upright. Print the actual beam on the ground too. Let tiny color wedges die before the next turn.'),
(28,'Light leaves a trace','Skip keeps his solid shadow. His double breaks into offset bands, then one bright line, then nothing.')]):
 x=40+(i%2)*325;y=222+(i//2)*297
 power(h,x,y,314,176)
 label(x,y+205,t,'T',18.2,ivory)
 smart(x,y+228,309,s,'R',14.4,18.3,pale,3)
 link(x,y,314,286,14+2*h)
line(40,814,680,814,blue)
label(40,844,'HOW TO READ THE EFFECT PAGES','M',12.3,gold)
smart(40,871,639,'The blue bar gives warning time. Gold is the live effect. Mint is the cosmetic fade after play ends. Timings are in seconds from cast start and show a full example. Early hits, interrupts and cancels can shorten a move. The pictures show peak poses.','R',15.3,20.4,pale,4)
finish()
