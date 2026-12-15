#!/usr/bin/env bash
# Capture Civic separately at https://the.ismaili/service/ismaili-civic/hub/
# Include the public navigation through the community totals in civic-homepage.jpg.
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
OUT=src/assets/projects
PROFILE="$(mktemp -d)"
shot() { local size="${3:-1280,800}"; "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
  --window-size="$size" --virtual-time-budget=8000 --screenshot="$PWD/$OUT/$1.png" "$2" >/dev/null 2>&1; echo "captured $1"; }
shot pickleball https://pickleball-tournament-naig.pages.dev/
cp "${WHERELAND_REPO:-../country-guessing-game}/apps/mobile/store/graphics/feature-graphic.png" "$OUT/whereland.png"
echo "copied whereland"
rm -rf "$PROFILE"
