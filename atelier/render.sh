node atelier/mesh.mjs && blender -b -t 6 -P atelier/gallery.py > ../gallery.log 2>&1
tail -12 ../gallery.log
