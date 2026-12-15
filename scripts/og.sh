#!/bin/sh
# Render the social card (src/pages/og.astro) to public/og.png. Run it while `npm run dev` serves port 4321.
set -e
cd "$(dirname "$0")/.."
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=4000 \
  --screenshot=public/og.png "${1:-http://localhost:4321/og/}"
