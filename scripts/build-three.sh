#!/bin/sh
# Rebuilds assets/js/vendor/three.bundle.js from the npm package.
# Dev-only: the site itself has no build step and ships the bundle as a static file.
# Usage: scripts/build-three.sh [three-version]   (default: the pinned one below)
set -e
VERSION="${1:-0.187.0}"
TMP="$(mktemp -d)"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$TMP"
npm init -y >/dev/null
npm install --silent "three@$VERSION" esbuild
cp "$ROOT/scripts/three-entry.js" entry.js
npx esbuild entry.js --bundle --minify --format=esm --legal-comments=none \
  --outfile="$ROOT/assets/js/vendor/three.bundle.js"
echo "three@$VERSION -> assets/js/vendor/three.bundle.js"
