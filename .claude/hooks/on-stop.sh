#!/bin/bash
# Cloud sessions only; on Ash's Mac the global hook ~/.claude/hooks/check-before-done.sh does this.
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2
if bash scripts/check.sh > /tmp/check.log 2>&1 < /dev/null; then rm -f /tmp/check.tries; exit 0; fi
echo try >> /tmp/check.tries
if [ "$(wc -l < /tmp/check.tries)" -gt 3 ]; then
  rm -f /tmp/check.tries
  echo '{"systemMessage": "scripts/check.sh is still failing after three tries"}'; exit 0
fi
echo "scripts/check.sh failed:" >&2; tail -n 80 /tmp/check.log | tail -c 8000 >&2
echo "Fix the cause. If a check is wrong or you can't reach something, don't work around it; say what's blocking you." >&2
echo "Checks failed"; exit 2
