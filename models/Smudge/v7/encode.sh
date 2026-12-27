#!/bin/sh
# Supply a directory of 336 consecutive PNG renders, starting with 0001.png.
set -eu
test -s "$1/0336.png"
ffmpeg -v error -y -framerate 24 -start_number 1 -i "$1/%04d.png" -i Foley.wav \
    -vf 'format=yuv444p,median=radius=1,format=yuv420p,hqdn3d=6:5:6:5,nlmeans=s=6:p=5:r=7,unsharp=5:5:0.45' -frames:v 336 \
    -c:v libx264 -crf 17 -preset medium -force_key_frames 10 -c:a aac -b:a 128k \
    -movflags +faststart Smudge_v7.mp4
ffmpeg -v error -y -ss 10 -i Smudge_v7.mp4 -map 0:v -c copy -an -movflags +faststart Idle.mp4
