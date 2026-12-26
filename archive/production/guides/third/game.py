start(5,'Win conditions and lane play','BATTLEFIELD    /    MATCH RULES')
hd('How a lane wins the game',39)
stage(40,141,640)
label(40,524,'MID LANE   /   THE CLOCK BRIDGE AT ASTER CENTRAL','M',11.7,rust)
sectionrows(570,94,41,183,[
('Three waves','Both bases send minions down all three lanes at 0:15 and every 25 s after. The side lanes bend around opposite corners. Mid is the fastest route between bases.'),
('Siege order','Push with a wave. Break the outer tower, inner tower and gate tower in order on the same lane. Each side has nine towers. A tower resists heavy damage without an enemy wave.'),
('Win condition','Break a gate to add a stronger minion to each friendly wave in that lane. Destroy the exposed enemy Anchor to win, even if both other gates stand.'),
('Gold and levels','Nearby allies share gold and experience from minion kills. Last hits earn a bonus. Start with one skill, take the second at level 2 and unlock the ultimate at level 4. Recall to shop and heal.')],False,497)
finish()
start(6,'The first rotation | Five positions','BATTLEFIELD    /    WEST TEAM',True)
hd('Five jobs on the opening wave',36.7)
map_draw(40,147,415,True)
for i,(title,tx,co) in enumerate([
('Top  /  Smudge','Hold the long road alone. Freeze the wave near your tower.',az),
('Mid  /  Paige','Clear the middle wave and check which river entrance is safe.',az),
('Carry  /  April','Collect the bottom wave. Save the umbrella fan for a dive.',az),
('Support  /  Ducky','Protect April, then check the lower brush before the boss.',jade),
('Jungle  /  Slice','Take the numbered camps. Arrive with a wheel ready for an exit.',gold)]):
 x=475;y=162+i*84
 label(x,y,title,'B',15.3,co)
 smart(x,y+21,205,tx,'R',13.8,17.1,ivory,3)
label(41,592,'EXAMPLE ROUTE   /   FROM THE SOUTHWEST ANCHOR','M',11.9,gold)
sectionrows(638,78,42,171,[
('01  /  Scout','Clear the small camp. Brush hides a hero from distant sight until an enemy enters, reveals it or the hidden hero attacks.'),
('02  /  Charge','Take the upper buff for faster skill recovery. Cross behind your own mid tower if the enemy mid has left sight.'),
('03  /  Turn','Take the lower buff for a slowing first hit. If both lanes are pushed in, defend the wave and wait for help.'),
('04  /  Contest','Meet support at the Heron pit. Ask mid to guard the river. If the enemy arrives first with more heroes, take a tower or steal a camp instead.')],True,509)
finish()
start(7,'The river bosses and the Junction','BATTLEFIELD    /    NEUTRAL OBJECTIVES')
hd('When to leave your lane',40)
power(31,40,140,336,189)
label(398,162,'NORTHWEST    /    06:00','M',12.4,rust)
label(397,198,'Rail Leviathan','T',25,ink)
smart(398,228,280,'The locomotive dragon charges the wall it faces. Sidestep the brass rails. Defeat it to add a siege engine to your next wave in the lane your team chooses. It returns after 4 min.','R',15.6,20.5,body,6)
sectionrows(381,116,40,191,[
('02:00  /  Heron','At the southeast pit, the Glass Heron paints a fan on the water before pecking. Take it for team gold and a 30 s shield for each living ally. It returns after 3 min. The last hit secures either boss.'),
('03:00  /  Junction','Every 3 min the central clock opens for 30 s. Hold it alone or with allies for 6 uninterrupted seconds. Choose top or bottom. A two-way train connects mid to the selected side stop for 20 s. Both teams can ride.'),
('Inside the jungle','Each of four sections has two small camps and one buff camp. Small camps return 60 s after a clear. Buff camps return in 90 s and grant a 60 s bonus. The opposite team’s route rotates 180 degrees.'),
('Close the game','At 10 min, siege minions join every third wave. Use the Leviathan to push one lane while another threatens a second tower. The clock never awards a win. The design target is a 12–15 minute match.')],False,487)
rect(0,831,720,103,night)
label(40,860,'CALL TO MAKE    /    06:00','M',11.5,gold)
smart(40,887,636,'If all five enemies start the Leviathan and your bottom wave is already at the gate, commit to the gate. An open lane can be worth more than a late fight.','L',16,21,pale,2)
finish()
