#!/bin/sh
# take.sh <out.png> : copies the newest picture Chrome is holding while its save window waits, then cancels that window
for i in $(seq 1 30); do f=$(ls -t ~/Downloads/*.tmp 2>/dev/null | head -1); [ -n "$f" ] && file "$f" | grep -q "PNG\|JPEG\|Web/P" && break; f=; sleep 0.5; done
[ -z "$f" ] && { echo "nothing to take"; exit 1; }
sleep 0.5; cp "$f" "$1"; pwsh -NoProfile -File D:/Neel.OS/film/scripts/savewin.ps1 -Close; file "$1"
