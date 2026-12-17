# Measuring and recording a climb

## Snapshot and undo without touching the person's work

Both helpers use a private index under the run's folder, so the real index, the stash and every file stay as they are. `snap` prints a tree id for the whole working tree, untracked files included and gitignored ones left out. `.verify/` must be ignored, or the run's own files land in every snapshot: when `git check-ignore -q .verify` fails, add `.verify/` to `.git/info/exclude`, which changes nothing anyone else sees.

```bash
OUT=.verify/hillclimb/<run-id>; mkdir -p "$OUT/attempts"
snap() { GIT_INDEX_FILE="$OUT/.index" git add -A && GIT_INDEX_FILE="$OUT/.index" git write-tree; }
undo() { git diff --quiet "$1" "$2" || git diff --binary "$1" "$2" | git apply -R --whitespace=nowarn; }   # undo <before tree> <after tree>

START=$(snap)                       # the tree before the climb, with the person's own edits
BEFORE=$(snap)                      # before attempt N
# ... make attempt N's one change ...
AFTER=$(snap)
git diff --stat "$BEFORE" "$AFTER"   # only the files this attempt meant to touch
git diff --binary "$BEFORE" "$AFTER" > "$OUT/attempts/N.patch"
# reverted:  undo "$BEFORE" "$AFTER" && [ "$(snap)" = "$BEFORE" ]
```

An attempt whose diff is empty changed nothing: it isn't an attempt. If `git diff --stat` shows a file the attempt didn't mean to change (a formatter, a lockfile, a generated file), undo the attempt and try it again narrower. If `undo` fails to apply, someone edited the same lines meanwhile: stop and tell the person, never force it. At the end, `git diff --stat "$START" "$(snap)"` lists everything the climb kept.

## One measurement, the same every time

Wrap the measured commands in a script that runs one repeat, keeps only reviewed measurement fields, and always stops its session:

```bash
#!/usr/bin/env bash
# measure.sh <label> <repeat>: one repeat, files in $OUT/<label>/<repeat>/
D="$OUT/$1/$2"; mkdir -p "$D"
revyl device start --platform ios --build-version-id "$BUILD" --device-model "$MODEL" --os-version "$RUNTIME" \
  --open=false --timeout 300 --json --intent "hillclimb: $1 repeat $2" > "$D/start.json" 2> "$D/start.err" || exit 3
SID=$(jq -r .session_id "$D/start.json")
trap 'revyl device stop --session-id "$SID" --wait --json --intent "hillclimb: release $1 $2" > "$D/stop.json" 2>&1' EXIT
trap 'exit 143' TERM INT
# the flow's steps, exactly as at baseline, each one's JSON saved to "$D"
revyl device validation "<the flow's end state>" --session-id "$SID" --json --intent "hillclimb: guardrail" > "$D/check.json"
```

Run it under an outer limit (`timeout -s TERM 10m bash measure.sh attempt-2 1`). After it ends, set `D` to the repeat directory, recover `SID` from its `start.json` and save only the number needed. For example, use `revyl device report --session-id "$SID" --no-actions --json | jq -e --arg sid "$SID" 'select(.session_id == $sid and .session_status == "completed") | .duration_seconds | numbers' > "$D/session-seconds"` for full-session time only. Check `revyl device targets --json` lists the exact device pair, and every flag against `--help`, before the first billed start. A metric measured on this machine uses the same script shape without a session.

Use the median of the repeats. A device host can differ between sessions, so compare medians of equal-sized sets, never one run against another.

## The measurement record

Keep every repeat with its source, hypothesis, files, guardrails and keep or revert decision. For example, a 6.1 s baseline with 0.4 s spread fell to 4.9 s. A further 0.1 s change was within noise and was reverted. The final set measured 4.9, 4.8 and 5.0 s.

If those were the measurements, the reader needs “Search improved from 6.1 to 4.9 s but missed the 4 s target.” Link the two sessions in the handoff. Never substitute these illustrative numbers for the saved measurements.
