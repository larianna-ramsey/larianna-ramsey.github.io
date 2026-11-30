#!/usr/bin/env bash
# Rebuilds the OutBound demo in outbound-demo/ from the app's source.
# Usage: outbound-demo/_build/build.sh [path-to-app-checkout]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
demo="$(dirname "$here")"
APP_REF=47ac3a38e3b268b08fc780f0b763b93ab1988a2a   # bostonhacks_teamvibes_v2 commit this demo is built from
work="$(mktemp -d)"
if [ $# -ge 1 ]; then app="$(cd "$1" && pwd)"; else
  git clone -q https://github.com/lariram/bostonhacks_teamvibes_v2 "$work/app"
  git -C "$work/app" checkout -q "$APP_REF"
  app="$work/app"
fi
[ -d "$app/node_modules" ] || (cd "$app" && npm install --no-audit --no-fund)
# the demo also needs a Buffer polyfill
[ -d "$app/node_modules/buffer" ] || (cd "$app" && npm install --no-save --no-audit --no-fund buffer)
# copy these files next to the app so its node_modules resolve
src="$app/frontend/.outbound-demo"
rm -rf "$src" && mkdir -p "$src" && cp -R "$here/." "$src/"
export APP="$app" OUT="$work/dist"
(cd "$app/frontend" && npx vite build --config "$src/vite.demo.config.ts")
rm -rf "$src"
# replace the old build, keeping _build/
find "$demo" -mindepth 1 -maxdepth 1 ! -name _build -exec rm -rf {} +
cp -R "$work/dist/." "$demo/"
echo "Built demo into $demo"
