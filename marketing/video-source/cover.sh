#!/usr/bin/env bash
# Give a video a real thumbnail: the frame at TIME becomes the first frame (1/30 s, unseen in playback)
# and is also embedded as cover art. WhatsApp, Instagram and most previews then show it instead of black.
# usage: cover.sh in.mp4 out.mp4 TIME_SECONDS
set -euo pipefail
IN="$1"; OUT="$2"; T="$3"; TMP="$(mktemp -d)"
ffmpeg -v error -y -ss "$T" -i "$IN" -frames:v 1 "$TMP/cover.png"
ffmpeg -v error -y -loop 1 -framerate 30 -t 0.0334 -i "$TMP/cover.png" -i "$IN" -i "$TMP/cover.png" \
  -filter_complex "[0:v]format=yuv420p,setsar=1[a];[1:v]format=yuv420p,setsar=1[b];[a][b]concat=n=2:v=1:a=0[v];[1:a]adelay=33:all=1[au]" \
  -map "[v]" -map "[au]" -map 2:v -c:v:0 libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:v:1 png -disposition:v:1 attached_pic \
  -c:a aac -b:a 192k -movflags +faststart "$OUT"
rm -rf "$TMP"
