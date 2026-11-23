#!/usr/bin/env bash
# Encode a generated hero clip for the web.
# usage: tools/encode-hero.sh input.mp4 [scrub|loop]
# scrub = every frame a keyframe so scroll seeking is smooth; loop = normal GOP.
set -euo pipefail
in="$1"; mode="${2:-scrub}"; out=assets/media/hero
mkdir -p "$out"
gop=$([ "$mode" = scrub ] && echo 1 || echo 48)
ffmpeg -y -i "$in" -an -vf "scale=1600:-2,fps=24" -c:v libx264 -preset slow -crf 26 -g "$gop" -pix_fmt yuv420p -movflags +faststart "$out/hero-desktop.mp4"
ffmpeg -y -i "$in" -an -vf "crop=ih*9/16:ih,scale=720:-2,fps=24" -c:v libx264 -preset slow -crf 28 -g 48 -pix_fmt yuv420p -movflags +faststart "$out/hero-mobile.mp4"
ffmpeg -y -ss 0 -i "$in" -frames:v 1 -vf "scale=1600:-2" -q:v 4 "$out/hero-poster.jpg"
ls -lh "$out"
