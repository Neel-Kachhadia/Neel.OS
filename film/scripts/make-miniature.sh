# bash make-miniature.sh wide|tall: the miniature hard shot at full size, three parts at a time, then its mp4. About 10 minutes for one format.
# It first deletes the old frames of that one format only (work/mini/wide or work/mini/tall).
case "$1" in wide|tall) f=$1;; *) echo "say wide or tall"; exit 1;; esac
cd /d/Neel.OS/film; rm -rf work/mini/$f
for r in 0-19 20-39 40-59; do sh scripts/mini.sh $f $f 44 100 $r > work/mini/$f-$r.log & done; wait
grep -hE "rror|Trace" work/mini/$f-*.log | grep -v HIP; n=$(ls work/mini/$f | wc -l); echo "$n frames"; [ "$n" = 60 ] || exit 1
ffmpeg -y -loglevel error -framerate 24 -i work/mini/$f/%03d.png -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart out/hardshot-miniature-$f.mp4; ls -l out/hardshot-miniature-$f.mp4
