#!/usr/bin/env bash
# Re-captures project screenshots from the live sites (1280x800) into src/assets/projects/.
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
OUT=src/assets/projects
PROFILE="$(mktemp -d)"
shot() { "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
  --window-size=1280,800 --virtual-time-budget=8000 --screenshot="$PWD/$OUT/$1.png" "$2" >/dev/null 2>&1; echo "captured $1"; }
shot flipslap https://flipslap-web.litara-app.workers.dev/
shot crewcapade https://crewcapade.com/
shot civic https://civic.the.ismaili/
shot pickleball https://pickleball-tournament-naig.pages.dev/
cp "${WHERELAND_REPO:-../country-guessing-game}/apps/mobile/store/graphics/feature-graphic.png" "$OUT/whereland.png"
echo "copied whereland"
rm -rf "$PROFILE"
