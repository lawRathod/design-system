#!/usr/bin/env bash
# Puts the current build into an app's node_modules, to try changes before a release.
#   bun run try funnel
# Undo with `bun install --force` in the app.
set -euo pipefail

cd "$(dirname "$0")/.."
target="projs/${1:?usage: bun run try <app>}/node_modules/prats-ui"
if [ ! -d "$target" ]; then
  echo "Run 'bun install' in projs/$1 first." >&2
  exit 1
fi
bun run build
rm -rf "$target"
mkdir -p "$target"
cp -r dist package.json "$target/"
