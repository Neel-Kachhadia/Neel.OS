#!/bin/bash
# bash scripts/book-model.sh <tools dir> <fall.py> <jolt.py> <name>: models the book in Blender and packs it to public/lab/book/<name>.glb
set -e; B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"; T="$1/$4-raw.glb"
"$B" -b --factory-startup -P art/book-film/blender/book.py -- "$T" "$2" "$3" 2>&1 | grep -E 'Error|Traceback|WROTE' ; node scripts/book-pack.mjs "$1" "$T" "public/lab/book/$4.glb"
