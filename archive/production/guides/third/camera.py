add_page(8,'Battlefield silhouettes',ivory)
titleband(8,'CAMERA STUDY')
label(32,117,'The view from above','T',42,ink)
label(685,113,'ASTER CENTRAL','M',11.9,rust,'right')
photo(8,150)
label(35,584,'CONCEPT ART     /     TOLL, SMUDGE AND MARA     /     PROPOSED MATCH CAMERA','M',11,soft)
for k,(nm,bl) in enumerate([('Toll','A round brim and the open space under it separate the head from the bell. The outward ring carries the shield. Watch for a second, finer rim on its way back.'),('Smudge','The painter leads with his shoulder. A flattened blue arc continues the bristle path and tapers to the actual end of the strike. The cream impact star appears only on contact.'),('Mara','The queen stays still inside a red triangle. The sword moves for her. Space the shards wide enough to show a safe path between them, even when several heroes fill the lane.')]):
 y=637+k*100
 label(35,y,nm,'T',24,ink)
 par(170,y-3,511,bl,'R',16.3,21,body,4)
 if k!=2:line(36,y+66,685,y+66,rule)
footer(8);c.showPage()
