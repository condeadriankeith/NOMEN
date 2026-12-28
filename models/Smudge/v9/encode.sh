#!/bin/sh
# Run in v9 after rendering into build/frames.
set -eu
test -s build/frames/0288.png
ffmpeg -v error -y -framerate 24 -start_number 1 -i build/frames/%04d.png -i build/Ferry.wav \
 -filter_complex_threads 5 -filter_complex "[0:v]format=yuv444p,split[raw][pre];[pre]median=radius=1[med];[raw][med]blend=all_expr=0.19*A+0.81*B,hqdn3d=4.4:5:5:6,format=yuv420p,nlmeans=s=5:p=5:r=7,unsharp=5:5:0.48,vignette=PI/6,format=gbrp,split[a][b];[b]lutrgb=r='max(val-155,0)':g='max(val-155,0)':b='max(val-155,0)',gblur=sigma=9[glow];[a][glow]blend=all_mode=screen:all_opacity=0.52,format=yuv420p[out]" \
 -map "[out]" -map 1:a -frames:v 288 -c:v libx264 -crf 16 -preset medium -force_key_frames 8 -c:a aac -b:a 160k -movflags +faststart build/Last_Ferry.mp4
ffmpeg -v error -y -ss 8 -i build/Last_Ferry.mp4 -map 0:v -c copy -an -movflags +faststart build/Idle.mp4
