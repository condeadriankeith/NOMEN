from pathlib import Path
def revise(file,repl):
 p=Path('tmp/pdfs')/file
 t=p.read_text()
 for a,b in repl:
  assert a in t,a
  t=t.replace(a,b)
 p.write_text(t)
revise('book.py',[
('dial(611,168,68','dial(611,145,60'),
('y=243','y=251'),
('For years','For years') ] if False else [
('dial(611,168,68','dial(611,145,60'),
('y=243','y=251'),
('At high tide, a ship can climb a waterspout into the ocean above the stars. Sailors bottle the weather there. Rain borrowed in one port must eventually fall somewhere else.','At high tide, ships climb waterspouts into the ocean above the stars. Sailors bottle the weather there. Every downpour released at home steals a day of rain from someone along the same current.'),
('THE FREE CAPTAINS   /   EASTERN STRAITS','THE CAPTAINS’ LEAGUE   /   EASTERN STRAITS'),
('A royal seal can make it last.','A court seal can make it last.'),
('The city that skipped a century','Eleven minutes in Aster'),
('At 03:06 a rail experiment punctured the sea above the sky. To keep a whole ocean from pouring into Orra, the dispatchers moved Aster and its flooded gate into the Fold. They had clearance for eleven minutes.','At 03:06 a train bound for the High Sea punctured its floor. To stop the flood, the dispatchers swapped Aster and its leaking gate for an empty valley in the Fold. Their neighbors promised to take in the evacuees eleven minutes later.'),
('The neighbors cut the return line. Time inside Aster stopped. Lumen grew on the exposed ground. When Rivet restored the circuit 180 years later, the clocks in Aster finally ran those eleven minutes. They now tick in step with Lumen.','Afraid the flood would follow, the five rulers cut the line and froze time in Aster. They taught their children that Aster had chosen exile. Lumen grew in the empty valley. When Rivet restored power 180 years later, the eleven minutes began.'),
("print('p7a',y)","par(42,y+7,635,'At 03:17 Nell reached Skip. Both clocks now tick together.','B',16.5,22,gold,2)"),
('The return engine reaches full power in thirty days. Saving both populations means sealing the High Sea breach and finding space that people will freely give up.','On day thirty the engine will swap the entire valley back, taking Lumen with it. To save both cities, the heroes must seal the breach and open the five smaller rail exits first.'),
('0.60-SECOND TIMING','0.60-SECOND TIMING'),
('Start 55 degrees above the ground with a fixed three-quarter view. Test a 32-degree vertical field of view. Hold the player slightly below center. Let them pan to scout, then ease back without rotating or zooming on kills.', 'Aim for a high isometric look. Test a 55-degree downward angle and a 32-degree vertical field of view. Hold the hero slightly below center. Let players pan to scout, then ease back without rotating or zooming on kills.'),
('Bind a tapered blue crescent to the bristle path.', 'Bind a flat, vector-style crescent to the bristle path.'),
('The winning side controls a temporary crossing. Repeated matches are possible outcomes of the crisis, so heroes can fight beside their rivals.','Five rail locks power each Anchor. Each team sends one hero per lock. Matches explore different outcomes, so the same heroes can fight beside their rivals.'),
('Skip sends his double through the door. Mara turns toward it. Smudge paints the way out, then rolls the whole trail back under her feet. Mara could instead guard the exit and make the attackers come through first.', 'Skip sends his double through a door. Mara turns to meet it. Smudge paints her escape route and rolls it up under her feet. A careful Mara could spot the double’s missing shadow and use the same door to escape.'),
('01   /   DAY ONE','01   /   DAY 01'),('02   /   DAY SIX','02   /   DAY 06'),('03   /   DAY FIFTEEN','03   /   DAY 15'),('04   /   DAY TWENTY-NINE','04   /   DAY 29'),
('Mara opens her palace. Orris gives up a winter’s heat. Gill guides Skim under the anchor while Nana Nix knots the breach shut. The first evacuation train rolls through. The other four keys are still missing.', 'Mara opens the palace and turns the first key. Orris lends a winter’s heat. Gill guides Skim under the anchor as Nana Nix knots the breach shut. One train gets through. Four keys remain, and dawn is six hours away.'),
('The city at 03:17','The city at 03:17'),
('for destx,desty,bx,by in [(339,156,370,180)','for destx,desty,bx,by in [(339,156,412,204)'),
('[(307,302),(269,343),(271,397),(314,433),(324,477)]','[(307,302),(269,343),(331,370),(332,426),(324,477)]'),
('[(397,130),(437,168),(487,195),(511,234),(511,278),(548,328),(568,356),(549,409)]','[(397,130),(437,168),(487,195),(511,234),(511,278),(548,328),(572,356),(567,400)]'),
("label(41,520,", "label(41,520,") if False else ('(98,177,5)','(109,193,4)'),
("('Mara","('Mara") if False else ('The first two people to agree on the shape of a crossing can paint it into being.','The first two people to agree on a crossing’s shape can paint it into being.'),
("label(41,654,","label(41,654,") if False else ('A city lost for 180 years is due to return. Its station now stands in the middle of a hospital, and the first person to answer its distress call is a boy with a television for a head.', 'A city lost for 180 years is due to return. A hospital now stands where its station used to be. The first person to answer the distress call is a boy with a television for a head.')
])
revise('cast.txt',[
('A wooden knight carved for a prince became the guardian of the capital bridge. The oath inside him names every legal resident. Yesterday it added two million names, and Check cannot close the gate on any of them.', 'A toy knight became the guardian of the capital bridge. His oath names every legal resident. Yesterday it added two million names. Check cannot close the gate on any of them.'),
('A dispatcher with eleven minutes of seniority left her control booth to look for her brother. She came back with a map of a city that had grown over her home. The return lever is still within reach.', 'On her first shift alone, Nell called her brother to ask for a ride. She reached a city built over her home. She now has thirty days to decide whether to obey the order that would erase it.'),
('He can return it and thaw the stranded city.', 'He can spend it to warm the evacuation trains.'),
('A station runner woke in a junk shop with a television for a head.', 'A station runner woke in a repair shop with a television for a head.'),
('Attacks after a swap cause a burst.', 'A swap arms a burst.'),
('Write a hunting wolf.', 'Write a wolf into being.'),
('A second frost hit briefly roots.', 'Two frost hits pin a foe.'),
('Swallowed debris thickens their shield.', 'Gulp eats rubble for armor.'),
('Open the canopy for a wide spray.', 'Open for a wide spray.'),
('A moving wrecking ball gains force.', 'Moving builds force.'),
('Only the real Skip casts a shadow.', 'Only the real Skip has a shadow and a solid health bar.'),
('Her quill runs away from a bad sentence.', 'Her quill runs away from a bad sentence.'),
('The League trained him','The League trained him')])
