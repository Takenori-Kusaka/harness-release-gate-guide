#!/usr/bin/env bash
# PowerPoint is used by one job at a time. usage: bash scripts/slides/ppt.sh p02
cd "$(dirname "$0")/../.." || exit 1
n=0; until mkdir .tmp/ppt.lock 2>/dev/null; do sleep 5; n=$((n+1)); [ $n -gt 100 ] && { echo "lock timeout"; exit 1; }; done
trap 'rmdir .tmp/ppt.lock' EXIT
node scripts/slides/build.mjs guide --part "$1" --check | tail -3
powershell -ExecutionPolicy Bypass -File scripts/slides/qa.ps1 -Topic guide -Part "$1" 2>&1 | tail -3
cat .tmp/slides/guide/qa/overflow.txt
# keep each part's images: qa.ps1 clears the shared folder on every run
rm -rf ".tmp/qa-$1" && mkdir -p ".tmp/qa-$1" && cp .tmp/slides/guide/qa/"$1"-*.png ".tmp/qa-$1"/ && echo "images: .tmp/qa-$1/"
