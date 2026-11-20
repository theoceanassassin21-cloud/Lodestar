#!/bin/bash
# Run every suite against ../index.html. Exits non-zero if anything fails.
cd "$(dirname "$0")" || exit 1
tot=0; bad=""
for f in test_*.js; do
  out=$(timeout 60 node "$f" 2>&1)
  p=$(echo "$out" | grep -cE "^ *ok "); fl=$(echo "$out" | grep -cE "FAIL|Error")
  tot=$((tot+p)); [ "$fl" -gt 0 ] && { bad="$bad $f"; st="FAIL"; } || st=" ok "
  printf "%s %-22s %3d\n" "$st" "$f" "$p"
done
echo "--------------------------------"; echo "TOTAL $tot assertions"
[ -z "$bad" ] && echo "ALL GREEN" || { echo "PROBLEMS:$bad"; exit 1; }
