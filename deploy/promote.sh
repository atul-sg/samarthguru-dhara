#!/usr/bin/env bash
# Puts the version that runs on ab.samarthgurudhara.org live on samarthgurudhara.org: the very same image.
# Run on the server, in /home/ubuntu/samarthguru-main:   ./promote.sh        back to the version before:   ./promote.sh --back
set -euo pipefail
cd "$(dirname "$0")"
IMAGE=samarthguru-dhara

start() {
  docker compose up -d --pull never --force-recreate
  for _ in $(seq 1 45); do
    [ "$(docker inspect -f '{{.State.Health.Status}}' samarthguru-main 2>/dev/null)" = healthy ] && return 0
    sleep 2
  done
  return 1
}

before=$(docker image inspect -f '{{.Id}}' $IMAGE:main 2>/dev/null || true)
if [ "${1:-}" = --back ]; then
  new=$(docker image inspect -f '{{.Id}}' $IMAGE:main-previous)
else
  new=$(docker inspect -f '{{.Image}}' samarthguru-dhara) # what ab runs now
fi
[ "$new" = "$before" ] && { echo "The main site already has this version: $new"; exit 0; }

docker tag "$new" $IMAGE:main
if start; then
  [ -n "$before" ] && docker tag "$before" $IMAGE:main-previous
  echo "Live on samarthgurudhara.org: $new (before: ${before:-none})"
else
  echo "The new version did not start." >&2
  docker logs --tail 40 samarthguru-main >&2 || true
  if [ -n "$before" ]; then
    docker tag "$before" $IMAGE:main
    start && echo "The version before is running again: $before" >&2
  fi
  exit 1
fi
