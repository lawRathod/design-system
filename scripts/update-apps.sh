#!/usr/bin/env bash
# Moves every app in projs/ to a published prats-ui version and checks it still builds.
#   scripts/update-apps.sh 0.2.0          update and commit locally
#   scripts/update-apps.sh 0.2.0 --push   also push each app's main branch (this deploys it)
# One app failing doesn't stop the others; the script then exits with an error.
set -uo pipefail

version="${1:?usage: update-apps.sh <version> [--push]}"
push="${2:-}"
cd "$(dirname "$0")/.."
failed=()

update() {
  cd "$1" || return 1
  if [ -n "$(git status --porcelain)" ]; then
    echo "uncommitted changes, skipping"
    return 1
  fi
  git fetch --quiet origin main && git switch --quiet main && git merge --quiet --ff-only origin/main || return 1

  # A fresh release can take a few minutes to show up on npm.
  local added=""
  for _ in {1..20}; do
    if bun add --no-cache "prats-ui@^$version"; then added=1; break; fi
    sleep 15
  done
  if [ -z "$added" ] || ! bun run build; then
    git checkout --quiet -- .
    return 1
  fi

  git diff --quiet && return 0
  git commit --quiet --all --message "chore: update prats-ui to $version" || return 1
  if [ "$push" = "--push" ]; then git push --quiet origin main; fi
}

for app in projs/*/; do
  echo "== $app"
  (update "$app") || failed+=("$app")
done

if [ ${#failed[@]} -gt 0 ]; then
  echo "Not updated: ${failed[*]}" >&2
  exit 1
fi
