from pathlib import Path
folder=Path('tmp/pdfs/second')
old=Path('tmp/pdfs/book.py').read_text()
pre=old[:old.index("start(1,'ELSEFALL'")]
pre=pre[:pre.index('src=[')]+pre[pre.index('def fc('):]
pre=pre.replace('output/pdf/Elsefall_World_and_Hero_Guide.pdf','tmp/pdfs/second/full.pdf').replace("c.setTitle('ELSEFALL  /  The City at 03:17')","c.setTitle('ELSEFALL II  /  31 Heroes of Orra')").replace("c.setAuthor('ELSEFALL  /  Concept edition')","c.setAuthor('ELSEFALL  /  Character edition')").replace('CONTENTS    02','CONTENTS    03').replace('link(556,18,132,38,2)','link(556,18,132,38,3)').replace("f'{pno:02}   /   21'","f'{pno:02}   /   45'")
tail=old[old.index("start(2,'The call and contents'"):old.index("for j in range(5):\n shade=")]
tail=tail.replace("start(2,'The call and contents'","start(36,'The opening call'").replace("start(3,'Map of Orra'","start(37,'Map of Orra'").replace("start(4+j,title","start(38+j,title").replace("start(7,'Aster and the other worlds'","start(41,'Aster and the other worlds'").replace("start(8,'Factions and the buried pact'","start(42,'Factions and the buried pact'")
tail=tail.replace("[(3,'Map of Orra'),(4,'Six civilizations'),(7,'Aster and the other worlds'),(8,'Factions and the buried pact'),(9,'Hero stories and abilities'),(19,'The 5v5 battlefield'),(20,'Animation and effects'),(21,'The first season')]","[(37,'Map of Orra'),(38,'Six civilizations'),(41,'Aster and the other worlds'),(42,'Factions and the buried pact'),(2,'Illustrated roster'),(43,'The 5v5 battlefield'),(44,'Animation and effects'),(45,'The first season')]")
tail=tail.replace(' x=40+(i//3)*328;y=819+(i%3)*45',' n+=34;x=40+(i//3)*328;y=819+(i%3)*45')
tail=tail.replace('Rivet   /   Iris   /   Slice   /   Pip & Gulp','Rivet   /   Iris   /   Slice   /   Pip & Gulp   /   Vitra').replace('Smudge   /   Paige   /   Penny','Smudge   /   Tess   /   Paige   /   Penny').replace('Sizzle   /   Nana Nix   /   Moss   /   Orris','Sizzle   /   Panna   /   Nana Nix   /   Moss   /   Orris').replace('Hocus   /   Gill   /   Snooze   /   Sola','Fen   /   Hocus   /   Snooze   /   Oriel   /   Gill   /   Sola')
tail=tail.replace('A living rescue duck currently holds a seat.','A lifeguard shares one seat with his rescue duck.').replace('At 03:17 Nell reached Skip. Both clocks now tick together.','At 03:17 Nell reached Skip. Toll heard two replies.')
tail+=old[old.index("start(19,'The 5v5 battlefield'"):]
tail=tail.replace("start(19,","start(43,").replace("start(20,","start(44,").replace("start(21,","start(45,")
tail=tail.replace("photo(5,137,640,40)","photo(8,137,640,40)").replace('CAMERA STUDY    /    SMUDGE AND SKIP FACE MARA AT THE STATION','THE CLOCK PLAZA    /    TOLL AND SMUDGE AGAINST MARA').replace('Skip sends his double through a door. Mara turns to meet it. Smudge paints her escape route and rolls it up under her feet. A careful Mara could spot the double’s missing shadow and use the same door to escape.','Toll shields Smudge as he commits to a swing. Mara steps off the blue stroke to dodge his pull. She can cut him off from the returning ring with her sword shards, but doing so leaves the station door open.').replace('the coat and cap settle','the smock and tassel settle').replace('Penny cracks her own casing','Penny cracks her porcelain vault')
code=pre+(folder/'part.txt').read_text()+'\n'+tail
(folder/'edition.py').write_text(code)
import os
if os.getenv('FOR_POSTER')=='yes':code=code.replace('second/full.pdf','second/forposter.pdf')
exec(compile(code,'edition.py','exec'))
