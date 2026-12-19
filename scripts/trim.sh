#!/bin/bash
# Pipeline step 3: trims and loops from art/clips/originals (HANDOFF.md). Re-encode for exact cuts, no audio.
# Usage: bash scripts/trim.sh [id ...]   (default: all). Then python3 scripts/trim_review.py for review/trims.
set -euo pipefail
O=art/clips/originals; C=art/clips
enc=(-an -c:v libx264 -crf 14 -pix_fmt yuv420p)
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
loop() { # $1 id: clean marks, then crossfade the last 0.5 s into the first 0.5 s
  local id=$1 tmp=/tmp/trim_$1_clean.mp4
  python3 scripts/cleanup/clean_video.py "$id" "$O/$id.mp4" "$tmp"
  local d; d=$(dur "$tmp"); local off; off=$(python3 -c "print(round($d-1.0,3))")
  ffmpeg -loglevel error -y -i "$tmp" -filter_complex "[0:v]split[a][b];[a]trim=start=0.5,setpts=PTS-STARTPTS[main];[b]trim=end=0.5,setpts=PTS-STARTPTS[head];[main][head]xfade=transition=fade:duration=0.5:offset=$off[v]" -map "[v]" "${enc[@]}" "$C/$id.mp4"
  rm -f "$tmp"
}
run() {
  case $1 in
    s02) ffmpeg -loglevel error -y -i $O/s02.mp4 -t 6.0 "${enc[@]}" $C/s02.mp4 ;;
    s11) ffmpeg -loglevel error -y -i $O/s11.mp4 -t 5.0 "${enc[@]}" $C/s11.mp4 ;;
    s10) ffmpeg -loglevel error -y -ss 4.0 -i $O/s10.mp4 "${enc[@]}" $C/s10.mp4 ;;
    s14) ffmpeg -loglevel error -y -ss 8.0 -i $O/s14.mp4 "${enc[@]}" $C/s14.mp4 ;;
    s18) ffmpeg -loglevel error -y -ss 5.5 -i $O/s18.mp4 "${enc[@]}" $C/s18.mp4 ;;
    s19) ffmpeg -loglevel error -y -ss 5.0 -i $O/s19.mp4 "${enc[@]}" $C/s19.mp4 ;;
    s20) ffmpeg -loglevel error -y -ss 5.5 -i $O/s20.mp4 "${enc[@]}" $C/s20.mp4 ;;
    s01_loop|s20_loop) loop $1 ;;
    s03|s04|s05|s06|s09|s13|s15|s17) ffmpeg -loglevel error -y -i $O/$1.mp4 -an -c:v copy $C/$1.mp4 ;;  # full clip, audio stripped
    *) echo "unknown clip $1"; exit 1 ;;
  esac
  printf '%s: %.2f s\n' "$1" "$(dur $C/$1.mp4)"
}
ids=("$@"); [ ${#ids[@]} -eq 0 ] && ids=(s01_loop s02 s03 s04 s05 s06 s09 s10 s11 s13 s14 s15 s17 s18 s19 s20 s20_loop)
for i in "${ids[@]}"; do run "$i"; done
