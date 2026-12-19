#!/bin/bash
# npm run frames -- s04   (one clip per command; run only after Stop A approval)
# PNG frames to /tmp, sparkle mask applied if scripts/cleanup/marks.json lists the clip, WebP into public/films.
set -euo pipefail
id="$1"; q1440="${Q1440:-72}"; q768="${Q768:-68}"; fps="${FPS:-12}"
clip="art/clips/$id.mp4"; tmp="/tmp/frames/$id"; out="public/films/$id"
[ -f "$clip" ] || { echo "no $clip"; exit 1; }
rm -rf "$tmp"; mkdir -p "$tmp/1440" "$tmp/768" "$out/1440" "$out/768"
ffmpeg -loglevel error -y -i "$clip" -vf "fps=$fps,scale=1440:-2:flags=lanczos" "$tmp/1440/f_%03d.png"
ffmpeg -loglevel error -y -i "$clip" -vf "fps=$fps,scale=768:-2:flags=lanczos" "$tmp/768/f_%03d.png"
python3 scripts/cleanup/clean_frames.py "$id" "$tmp/1440" "$tmp/768"
rm -f "$out"/1440/*.webp "$out"/768/*.webp
for f in "$tmp"/1440/*.png; do cwebp -quiet -q "$q1440" -m 6 "$f" -o "$out/1440/$(basename "${f%.png}").webp"; done
for f in "$tmp"/768/*.png; do cwebp -quiet -q "$q768" -m 6 "$f" -o "$out/768/$(basename "${f%.png}").webp"; done
n1=$(ls "$out/1440" | wc -l); n2=$(ls "$out/768" | wc -l)
printf '{"fps":%s,"tiers":{"1440":{"count":%s},"768":{"count":%s}}}\n' "$fps" "$n1" "$n2" > "$out/manifest.json"
rm -rf "$tmp"
echo "$id: $n1 frames, 1440 $(du -sh "$out/1440" | cut -f1), 768 $(du -sh "$out/768" | cut -f1)"
