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

Wrap the measured commands in a script that runs one repeat, saves every JSON it reads, and always stops its session:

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

Run it under an outer limit (`timeout -s TERM 10m bash measure.sh attempt-2 1`). After it ends, read the number from the saved file, such as `revyl device report --session-id "$SID" --json > "$D/report.json"` and `jq .duration_seconds "$D/report.json"`. Check `revyl device targets --json` lists the exact device pair, and every flag against `--help`, before the first billed start. A metric measured on this machine uses the same script shape without a session.

Use the median of the repeats. A device host can differ between sessions, so compare medians of equal-sized sets, never one run against another.

## The climb table

| # | Hypothesis | Files | Repeats | Median | Δ vs best | Guardrails | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Baseline | none | 6.4, 6.1, 6.0 s | 6.1 s | | ✓ | noise 0.4 s |
| 1 | Search refetches on every keystroke | search.ts | 4.9, 5.0, 4.8 s | 4.9 s | −1.2 s | ✓ | kept |
| 2 | Images decode on the main thread | list.tsx | 4.8, 5.1, 4.7 s | 4.8 s | −0.1 s | ✓ | reverted: within noise |
| F | Final remeasure | | 4.9, 4.8, 5.0 s | 4.9 s | | ✓ | |

Every number in it comes from a file under `$OUT`. The example values are illustrative.
