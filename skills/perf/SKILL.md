---
name: perf
description: Use on "/perf", "did this build get slower", "measure launch time / FPS / memory for <flow>", "compare performance with main" or "check this build for perf regressions". It measures one iOS or Android flow on a Revyl cloud device through the revyl CLI (relaunch time, CPU, memory and FPS from revyl device perf and revyl run perf, network calls from revyl device requests) and, given a baseline build (the newest build on main, or a build id), measures that too on the same device and compares. It ends with one verdict, pass, fail or inconclusive, a table of numbers with deltas against thresholds the person can set, the session links, and what wasn't measured.
---

# /perf

Find out whether a build is slower, heavier or chattier than the one before it. You run the same flow on the same device model, once on the candidate build and once on the baseline, sample launch time, CPU, memory, FPS and network calls while it runs, and compare the two against regression thresholds. With no baseline you still get the numbers, judged against the person's budgets if they gave any.

/perf runs on the `revyl` CLI. Every command below passes `--json` and `--intent "<what this run is doing>"`; read results from the JSON fields named here.

## What invoking /perf authorizes, and what it never does

- **Two sessions, one at a time:** one for the candidate and one for the baseline, plus one rerun of the candidate only to confirm a regression. Sessions are billed to the key's organization.
- **Every session is bounded and stopped.** Each starts with `--timeout 300`, runs under an outer time limit, and is stopped by its own `--session-id` when its measurement ends, passed or failed. Background samplers (`device perf`, `device requests`) are killed before the stop. Never stop a session you didn't start.
- **User-level only.** /perf measures what one user's run of the flow costs on one device. It never load-tests a backend, floods an endpoint or replays traffic.
- **Never on production data.** Measure builds pointed at a preview, dev or staging backend; writes only carry the run's prefix (`perf-<run-id>-`) and are deleted before the report.
- **Never fabricate a number or a pass.** A metric the platform doesn't report is "not measured", never zero. If the flow fails on either build, its numbers aren't comparable.
- **Secrets** never go into step text, `--intent`, artifacts or the report. Network rows are written redacted: method, status, host and path only, no query strings, headers or bodies.

## 1. Pin the builds, the device and the flow

1. **Candidate:** the build the person names, or `revyl build which --app <app> --json` (`build_id`, `build_version`, `branch_name`).
2. **Baseline,** only if the person gave one:
   - "main" or another branch: `revyl build list --app <app> --branch main --limit 1 --json`, then `versions[0].id` and `versions[0].version`.
   - a build id: use it as is.
   - "the previous build": `revyl build list --app <app> --branch <candidate's branch_name> --limit 2 --json` and take the version after the candidate.
   Both builds must be the same app and platform. Write both ids and versions down.
3. **Device:** one exact `Model` and `Runtime` pair from `revyl device targets --platform <ios|android> --json`, the same for both builds. Defaults: the newest iPhone model and runtime listed, or the first Android entry.
4. **The flow:** 2 to 6 steps, from a saved test (`revyl test inspect <test-id> --json`: `tasks[].step_type`, `tasks[].step_description`; replay `instruction`, `validation`, `navigate` and `wait` steps) or from the person's words. It must end in at least one validation, so you know both builds actually did the flow.
5. **Thresholds.** Use the person's, or these defaults. A metric regresses only when it crosses **both** the relative and the absolute floor, so noise on a small number doesn't fail a build. Extremes from one session (CPU `P95` and `Max`, `min_fps`) swing with a single slow frame or a relaunch, so report them next to the gated numbers but don't fail a build on them unless the person sets a threshold for one:

| Metric | Source | Regression when the candidate is worse by more than |
| --- | --- | --- |
| Relaunch, median of 5, net of the round trip | wall time of `revyl device launch` minus that of `revyl device kill-app` | 20% and 300 ms |
| CPU, average over the session | `run perf` → `cpu.Avg` (live: `device perf` → `items[].cpu.app_percent`) | 25% and 5 points |
| Memory, peak app RSS | `run perf` → `memory.Max` in MiB (live: `items[].memory_app.rss_kb`) | 15% and 25 MiB |
| FPS, average | `run perf` → `summary.avg_fps` (live: `items[].fps`) | 10% and 5 fps lower |
| Requests made by the flow | `device requests` | 25% and 5 more |
| Failed requests (status ≥ 400 or a transport error) | `device requests` | any new failing host and path |
| Slowest request | `device requests` | 30% and 300 ms |

## 2. Measure one build

Run this once per build, candidate first, under an outer time limit (`timeout 15m bash measure.sh`; on macOS `gtimeout`):

```bash
set -uo pipefail
RUN=perf-20261204-2130; WHICH=candidate          # or baseline
OUT=".revstack/perf/$RUN/$WHICH"; mkdir -p "$OUT"
INTENT="revstack /perf $RUN: measure the $WHICH build"
APP=<app-id>; BUILD=<build id>; PERF_PID=; NET_PID=

revyl device start --platform ios --app-id "$APP" --build-version-id "$BUILD" \
  --device-model "iPhone 16" --os-version "iOS 18.5" \
  --timeout 300 --no-open --json --intent "$INTENT" > "$OUT/start.json" 2> "$OUT/start.err"
SID=$(jq -r '.session_id // empty' "$OUT/start.json")
[ -n "$SID" ] || { echo "start failed" > "$OUT/inconclusive"; exit 0; }
cleanup() {
  [ -n "$PERF_PID" ] && kill "$PERF_PID" 2>/dev/null
  [ -n "$NET_PID" ] && kill "$NET_PID" 2>/dev/null
  revyl device stop --session-id "$SID" --wait --json --intent "$INTENT" > "$OUT/stop.json" 2>&1
}
trap cleanup EXIT

for i in 1 2 3 4 5; do
  t0=$(date +%s%N)
  revyl device kill-app --session-id "$SID" --json --intent "$INTENT" > "$OUT/kill-$i.json" 2>&1
  t1=$(date +%s%N)
  revyl device launch --session-id "$SID" --json --intent "$INTENT" > "$OUT/launch-$i.json" 2> "$OUT/launch-$i.err"
  t2=$(date +%s%N)
  echo "$(( (t1 - t0) / 1000000 )) $(( (t2 - t1) / 1000000 ))" > "$OUT/launch-$i.ms"   # kill ms, launch ms
done

revyl device perf --session-id "$SID" --interval 1s --json --intent "$INTENT" > "$OUT/perf.jsonl" 2> "$OUT/perf.err" & PERF_PID=$!
revyl device requests --session-id "$SID" --interval 2s --json --intent "$INTENT" > "$OUT/requests.jsonl" 2> "$OUT/requests.err" & NET_PID=$!

n=0
step() {  # step <instruction|validation> "<text>"
  n=$((n+1)); local f; f=$(printf '%s/%02d-%s' "$OUT" "$n" "$1")
  revyl device "$1" "$2" --session-id "$SID" --json --intent "$INTENT" > "$f.json" 2> "$f.err"
  revyl device screenshot --session-id "$SID" --out "$f.png" --json --intent "$INTENT" > /dev/null
}
step validation "The home screen is visible."
step instruction "Open the catalog, scroll to the bottom and back to the top."
step validation "The catalog list is visible with product names and prices."
revyl device wait --duration-ms 10000 --session-id "$SID" --json --intent "$INTENT" > /dev/null
echo "$SID" > "$OUT/session-id"
```

A step that fails exits non-zero and prints `Error: …` on stderr; that's why stderr goes to its own file and the script doesn't use `set -e`. `stop.json` should say `stopped: true`. `stopped: false` with `stop_requested: true` means cleanup was still running after 30 seconds: run the same stop once more, and confirm with `revyl device report --session-id <id> --no-steps --json` that `session_status` is `completed`.

- **Relaunch time** comes from wall clocks, because `launch --json` returns only `bundle_id` and `status` (`launched`), with no timing of its own. Each `launch-N.ms` holds the `kill-app` time and the `launch` time. The launch time includes the CLI's round trip to the device, and each session can land on a different device host, so the round trip differs between builds. `kill-app` is the control: it makes the same round trip but does almost no work on the device. Compare **median launch minus median kill-app**, never raw launch times, and say in the report that this is process start, not time to first frame. Drop launches whose `status` isn't `launched`. (On macOS, `date +%s%N` needs coreutils' `gdate`.)
- **`perf.jsonl`** is the live stream, one JSON object per poll with `capture_running` and `items[]`: `timestamp` (seconds since capture began), `cpu.app_percent`, `memory_app.rss_kb`, `memory_system` on Android, and `fps` on samples that have one. The first poll starts at the beginning of the session's capture, so it also covers the relaunches; use it to see spikes and when they happened. Fewer than 10 samples, or `capture_running: false` throughout, means the live stream measured nothing.
- **`requests.jsonl`** has one JSON object per poll that captured something, with `capture_running` and `items[]`, one per request: `method`, `url`, `status_code`, `duration_ms`, `start_time_s`, `request_body_size`, `response_body_size` and `error`. On Android, only a debuggable build launched with the session is captured. An empty file means nothing was captured: network is "not measured", not zero. Write the redacted rows (method, status, host, path without the query, duration) to `requests.csv` and delete `requests.jsonl`, because `url` keeps query strings.
- Each step's JSON has `success` and `step_output.status`. An instruction that couldn't finish has `step_output.status: "failed"` and the reason in `step_output.status_reason`; a validation has `step_output.validation_result` and the reason in `step_output.reasoning`. If a validation is false, the build didn't do the flow: stop, and don't compare its numbers.
- **The numbers you compare** come from Revyl's finalized capture once the session has stopped: `revyl run perf <session-id> --id-kind session --json` returns `cpu` and `memory` (each with `Min`, `P50`, `P95`, `Max`, `Avg`, `Samples`; memory in MiB), `summary` (`avg_cpu_percent`, `peak_cpu_percent`, `peak_memory_rss_kb`, `avg_memory_rss_kb`, `avg_fps`, `min_fps`, `sample_count`, `duration_s`) and `partial`. Save it as `perf-final.json`. It covers the whole session (relaunches, flow and the idle wait); both builds run the same script, so the two are comparable. `partial: true` means the capture didn't finalize: wait a minute and read it again before you compare.
- **Network after the fact:** `revyl run network <session-id> --id-kind session --json` reads the session's captured HTTP traffic (iOS only); `revyl run summary <session-id> --id-kind session --json` says under `artifacts.network_requests_available` whether there is any.

## 3. Compare and judge

Build one table: each metric for the candidate and the baseline, the delta (absolute and %), the threshold, and ✓ or ✗.

- A metric that regresses past its threshold is a **regression**. Rerun the candidate once, alone, before you call it one, and say "reproduced 2 of 2" or "1 of 2"; a regression that doesn't reproduce is noise, listed but not failing.
- One sample of each build is a small sample. Say so when a delta sits within 1.5× its threshold.
- Network: list new hosts and paths, ones that disappeared, and any request that now fails.

The verdict:

- **FAIL:** a regression past its threshold reproduced, or the flow fails on the candidate while it passes on the baseline.
- **PASS:** both builds did the flow, every measured metric stayed within its threshold, and launch time plus at least one of CPU and memory were measured. With no baseline, PASS needs budgets from the person, and every measured metric within them.
- **INCONCLUSIVE:** a session didn't start, the flow failed on the baseline, the key metrics weren't measured, or there was neither a baseline nor a budget to judge against (report the numbers anyway).

## 4. Confirm the end and report

1. `revyl device list --json` must show neither session id. Stop any that remain by `--session-id`.
2. Delete any `perf-<run-id>-` records the flow created.
3. Report:

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <one sentence>
- Flow: <the flow>, <app>, candidate <build_version> (<id>) vs baseline <build_version> (<id>), on <Model> <Runtime>
- Session: candidate <viewer_url>, baseline <viewer_url>
- Checked: <each metric ✓, or ✗ with its delta>
- Not covered: <metrics not measured, and why>

| Metric | Baseline | Candidate | Δ | Threshold | |
| --- | --- | --- | --- | --- | --- |
| Relaunch, median of 5, net of round trip (process start) | 412 ms | 455 ms | +43 ms (+10%) | 20% and 300 ms | ✓ |
| Peak RSS | 182 MiB | 241 MiB | +59 MiB (+32%) | 15% and 25 MiB | ✗ 2 of 2 |
| CPU p95 (not gated) | 7.0% | 12.6% | +5.6 points | none | |

Network: <request counts, new or removed hosts and paths, new failures>
Sessions: <n started, n stopped, none left running>
```

Artifacts stay under `.revstack/perf/<run-id>/` (one folder per build with `start.json`, `launch-N.ms`, `perf.jsonl`, `perf-final.json`, `requests.csv`, step JSON and screenshots, `stop.json`, plus `compare.json`), which is gitignored; scripts stay out of commits unless the person asks.
