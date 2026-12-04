#!/bin/sh
# Exports every slide of carousel.html as a PNG into png/ (needs Google Chrome).
# SCALE=2 (default) gives 2160x2880 for print-sharp quality; SCALE=1 gives 1080x1440.
cd "$(dirname "$0")"
SCALE=${SCALE:-2}
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
mkdir -p png
i=1
for name in c1-01 c1-02 c1-03 c1-04 c1-05 c1-06 c1-07 c2-01 c2-02 c2-03 c2-04 c2-05; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=$SCALE \
    --virtual-time-budget=6000 --window-size=1080,1440 \
    --screenshot="$PWD/png/$name.png" "file://$PWD/carousel.html?slide=$i" >/dev/null 2>&1
  i=$((i + 1))
done
ls png
