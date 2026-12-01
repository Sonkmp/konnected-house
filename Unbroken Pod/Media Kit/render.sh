#!/bin/zsh
# Renders preview/deck.html to PNGs (preview/p-NN.png) and prints the overflow report.
cd "$(dirname "$0")"
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CH" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="$PWD/preview/deck.pdf" "file://$PWD/preview/deck.html" 2>/dev/null
"$CH" --headless=new --disable-gpu --virtual-time-budget=3000 --dump-dom "file://$PWD/preview/deck.html" 2>/dev/null | grep -o 'data-report="[^"]*"' | sed 's/&quot;/"/g'
python3 -c "
import fitz,sys
d=fitz.open('preview/deck.pdf')
for i,p in enumerate(d): p.get_pixmap(dpi=int(sys.argv[1])).save(f'preview/p-{i+1:02d}.png')
print(d.page_count,'pages')" ${1:-72}
