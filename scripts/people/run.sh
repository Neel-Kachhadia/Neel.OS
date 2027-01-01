#!/bin/bash
# run.sh name...: three at a time
export BLENDER_USER_RESOURCES="C:/people-work/blender-user"; cd "C:/people-work/people"
one() { timeout 400 "/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --python-exit-code 3 --python ../body.py -- "C:/people-work/people/jobs/$1.json" > jobs/$1.log 2>&1 || { echo "FAIL $1"; grep -A12 Traceback jobs/$1.log | tail -6; return; }; python ../trace.py jobs/$1.json | sed "s/^/$1 /" && python ../draw.py jobs/$1.json ${HH:-700}; }
i=0; for n in $(echo "$@" | tr -d "\r"); do one $n & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
