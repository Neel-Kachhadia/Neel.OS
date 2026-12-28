# The whole chain for the hard shot: lay out, HyperFrames to PNG frames, Remotion to mp4, one format after another at the same time.
cd /d/Neel.OS/film/scripts && node build-hardshot.mjs; export DO_NOT_TRACK=1; B="$(cygpath -w "$(ls -d ~/AppData/Local/ms-playwright/chromium_headless_shell-1243/*/*.exe | head -1)")"
rm -rf ../work/frames
one() { sh render-hardshot.sh $1 > ../work/hf-$1.log 2>&1 && cd .. && node node_modules/@remotion/cli/remotion-cli.js render src/remotion/index.jsx $1 out/hardshot-painted-$1.mp4 --public-dir work/frames --browser-executable "$B" --codec h264 --crf 17 --pixel-format yuv420p --color-space bt709 --image-format png --muted --concurrency 2 --log error > work/rm-$1.log 2>&1; echo "$1 $?"; }
one wide & one tall & wait
