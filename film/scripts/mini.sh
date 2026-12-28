# sh mini.sh <wide|tall> <out folder under work/mini> <samples> <scale %> <frames>: renders frames of the miniature, no window
cd /d/Neel.OS/film; "/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup -P blender/shot.py -- $1 D:/Neel.OS/film/work/mini/$2 $3 $4 $5 2>&1 | grep -E "DONE|Error|error|Traceback|line [0-9]+|memory" | head -80
