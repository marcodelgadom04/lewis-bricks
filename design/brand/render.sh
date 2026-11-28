#!/bin/zsh
# svg/ → png/ con Chrome sin interfaz. Cada archivo usa un perfil nuevo (evita capturas en caché).
set -e
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
cd "$(dirname "$0")"; mkdir -p png
render() { # svg  png  ancho  alto
  local tmp=$(mktemp -d) html=$(mktemp -t lb).html
  local w=$3 h=$4
  print -r -- "<html><body style='margin:0;background:transparent'><img src='file://$PWD/svg/$1' style='display:block;width:${w}px;height:${h}px'></body></html>" > "$html"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$tmp" --default-background-color=00000000 \
    --window-size=$w,$h --screenshot="$PWD/png/$2" "file://$html" >/dev/null 2>&1
  rm -rf "$tmp" "$html"; echo "png/$2 ($w×$h)"
}
render icon.svg icon.png 1024 1024
render icon-light.svg icon-light.png 1024 1024
render icon-tinted.svg icon-tinted.png 1024 1024
render adaptive-foreground.svg adaptive-icon.png 1024 1024
render adaptive-background.svg adaptive-background.png 1024 1024
render monochrome.svg monochrome-icon.png 1024 1024
render splash-icon.svg splash-icon.png 1024 1024
render icon.svg favicon.png 48 48
for f in wordmark-dark wordmark-light lockup-dark lockup-light; do
  read w h <<< $(python3 -c "import re,sys;t=open('svg/$f.svg').read(200);m=re.search(r'<svg[^>]*width=\"(\d+)\" height=\"(\d+)\"',t);print(m.group(1),m.group(2))")
  render $f.svg $f.png $w $h
done
# iOS exige el ícono sin canal alfa.
sips -s format jpeg png/icon.png --out /tmp/lb-icon.jpg >/dev/null && sips -s format png /tmp/lb-icon.jpg --out png/icon.png >/dev/null && rm /tmp/lb-icon.jpg
