#!/usr/bin/env python3
"""Clean a clip served as video (s01_loop, s20_loop): python3 clean_video.py <id> <in.mp4> <out.mp4>.
Decodes every frame, cleans, re-encodes lossless-ish (crf 12, no audio) for the next step."""
import os, subprocess, sys
import cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import clips

cid, src, dst = sys.argv[1:4]
cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS)
frames = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    frames.append(f)
frames = clips.clean(frames, cid)
h, w = frames[0].shape[:2]
p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}",
                      "-r", str(fps), "-i", "-", "-an", "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", dst],
                     stdin=subprocess.PIPE)
for f in frames:
    p.stdin.write(f.tobytes())
p.stdin.close()
sys.exit(p.wait())
