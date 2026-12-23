#!/bin/bash
# Every check that has to pass before a merge. Same command on a laptop, in CI and in cloud sessions.
# List every folder that has a package.json.
DIRS="."
cd "$(dirname "$0")/.." || exit 1
export CI=1
LOG="$(mktemp -d)"; trap 'rm -rf "$LOG"' EXIT
FAILED=""
run() { # name, folder, command...
  local n="$1" d="$2"; shift 2
  (cd "$d" && "$@") >"$LOG/$n" 2>&1; echo $? >"$LOG/$n.code"
}
script() { # folder key, folder, npm script; says so when the project doesn't have it
  if (cd "$2" && node -e 'process.exit(require("./package.json").scripts?.[process.argv[1]] ? 0 : 1)' "$3"); then run "$1-$3" "$2" npm run "$3"; else echo "none $1-$3 (no such script)"; fi
}
report() {
  local c n
  for c in "$LOG"/*.code; do
    [ -e "$c" ] || continue
    n="$(basename "$c" .code)"
    if [ "$(cat "$c")" = 0 ]; then echo "PASS $n"; else echo "FAIL $n"; tail -n 40 "$LOG/$n"; FAILED="$FAILED $n"; fi
    rm -f "$c"
  done
}
for d in $DIRS; do
  k="$(echo "$d" | tr '/' '-')"; [ "$k" = . ] && k=app
  if [ -f "$d/package-lock.json" ] && [ ! -d "$d/node_modules" ]; then run "$k-install" "$d" npm ci --no-audit --no-fund; report; fi
  for s in lint typecheck test; do script "$k" "$d" "$s" & done; wait; report
  script "$k" "$d" build; report
  script "$k" "$d" smoke; report # opens the built site and visits its pages
done
[ -z "$FAILED" ] && { echo "All checks passed"; exit 0; }
echo "Failed:$FAILED"; exit 1
