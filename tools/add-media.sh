#!/bin/sh
# Copies an extension's promo video and icon into family/ and draws the video's poster.
# Usage: tools/add-media.sh <id> <promo-video.mp4> <icon-128.png> [poster second, 9 by default]
set -eu
family="$(dirname "$0")/../family"
cp "$2" "$family/$1.mp4"
cp "$3" "$family/$1.png"
ffmpeg -nostdin -v error -y -ss "${4:-9}" -i "$2" -frames:v 1 -vf scale=960:-2 -quality 80 "$family/$1.webp"
