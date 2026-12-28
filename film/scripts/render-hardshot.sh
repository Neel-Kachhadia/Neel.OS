# HyperFrames: one shot, one format, to PNG frames. sh render-hardshot.sh wide|tall
export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_RENDER_LOCK=off
export HYPERFRAMES_BROWSER_PATH="$(cygpath -w "$(ls -d ~/AppData/Local/ms-playwright/chromium_headless_shell-1243/*/*.exe | head -1)")"
cd /d/Neel.OS/film/work/hf-$1 && node ../../node_modules/hyperframes/dist/cli.js render . --format png-sequence --fps 24 --workers 1 --sdr --no-best-effort --browser-gpu --quiet -o D:/Neel.OS/film/work/frames/$1
