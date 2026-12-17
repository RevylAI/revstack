# The stress loop

One session, one pass after another, private measurements. This is a template. Set the agreed platform, passes, pause and deadline. Fill in the flow, server read, focused checks and all stop rules from SKILL.md before the next pass. Run under the agreed limit (default `timeout -s TERM 20m bash loop.sh`), never under `set -e`: a failed validation exits non-zero and must be classified before deciding whether to continue.

```bash
#!/usr/bin/env bash
RUN=$(date -u +%Y%m%dT%H%M%SZ); OUT=.verify/stress/$RUN; mkdir -p "$OUT"
PASSES=10; PAUSE=2

cleanup() {
  pkill -P $$ 2>/dev/null
  # delete every record whose name starts with stress-$RUN- through the app's API, and the run's web app if it made one
  [ -n "$SID" ] && revyl device stop --session-id "$SID" --wait --json --intent "stress: release the session" > "$OUT/stop.json" 2>&1
}
trap cleanup EXIT
trap 'exit 143' TERM INT   # a TERM from the outer limit ends the loop; EXIT then cleans up once

revyl device start --platform android --build-version-id "$BUILD_ID" --open=false --timeout 300 --json \
  --intent "stress: start the run's one session" > "$OUT/start.json" 2> "$OUT/start.err" || exit 3
SID=$(jq -r .session_id "$OUT/start.json"); echo "$SID" > "$OUT/sessions.txt"

for i in $(seq 1 "$PASSES"); do
  P="$OUT/pass-$i"; mkdir -p "$P"; date -u +%s.%N > "$P/t0"
  # the flow's steps, the same every pass; name what it creates stress-$RUN-$i-…
  revyl device validation "<the flow's end state>" --session-id "$SID" --json --intent "stress: pass $i works" > "$P/check.json" 2> "$P/check.err"
  date -u +%s.%N > "$P/t1"
  revyl device requests --no-follow --session-id "$SID" --json --intent "stress: pass $i requests" > "$P/requests.json" 2>&1
  revyl device perf --no-follow --session-id "$SID" --json --intent "stress: pass $i memory" > "$P/perf.json" 2>&1   # iOS and Android only
  revyl device screenshot --session-id "$SID" --out "$P/end.png" --json --intent "stress: pass $i evidence" > /dev/null 2>&1
  # count this pass's records on the server, by ids, into "$P/records.json"
  [ "$(jq -r '.step_output.validation_result' "$P/check.json")" = "true" ] || [ "$i" -gt 1 ] || exit 4   # pass 1 must hold
  revyl device wait --duration-ms 500 --session-id "$SID" --json --intent "stress: keep the session alive" > /dev/null 2>&1
  sleep "$PAUSE"
done
```

- **Seconds per pass:** `t1 - t0`. Only compare passes from this one session.
- **Errors:** rows in `requests.json` with `status_code` 500 or above that weren't in the previous pass's snapshot. On the web the snapshot holds the newest 100 requests.
- **Memory:** the RSS field `perf.json` prints for the app; a web session reports none, so it is "not measured" there.
- **Records:** compare each pass's ids with the one before it; one new id per pass is "exactly once".

Read the boolean explicitly: false is different from missing. Never start another pass before evaluating the stop rules. After the loop, check `stop.json` says `stopped: true` (stop once more if not), then confirm the end with `revyl device report --session-id "$SID" --json`.
