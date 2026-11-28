#!/bin/sh
# Regenerates every image used by the app. Needs: pip install bpy numpy pillow playwright
cd "$(dirname "$0")"
python3 screen.py
for n in hero pair stack worth peek; do python3 render.py $n 96 80 > render.log 2>&1 || { tail -20 render.log; exit 1; }; echo "rendered $n"; done
python3 finish.py
