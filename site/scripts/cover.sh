#!/bin/sh
# Renders the README covers (docs/images/cover-<lang>-<theme>.png) and the social preview
# (site/public/og.png) from scripts/cover.html, with headless Chrome. Made-up figures only.
#   sh site/scripts/cover.sh
set -eu
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
chrome=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
profile=$(mktemp -d)
trap 'rm -rf "$profile"' EXIT
shot() { # url, output, scale
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --user-data-dir="$profile" --force-device-scale-factor="$3" --window-size=1280,640 \
    --virtual-time-budget=3000 --screenshot="$2" "$1" >/dev/null 2>&1
}
for lang in en it; do
  for theme in light dark; do
    shot "file://$here/cover.html?lang=$lang&theme=$theme" "$root/docs/images/cover-$lang-$theme.png" 2
  done
done
shot "file://$here/cover.html?lang=en&theme=light" "$root/site/public/og.png" 1
echo "covers written to docs/images and site/public/og.png"
