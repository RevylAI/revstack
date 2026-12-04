---
name: explore
description: Use on "/explore", "explore my app", "map the app", "what screens and flows does this build have", "find dead ends and crashes" or "is anything unreachable". It runs one bounded Revyl exploration of an iOS, Android or web build through the revyl CLI (revyl explore run, bounded by explorers and minutes) and reads the result from revyl atlas. It returns the screens and flows found, crashes, dead ends, screens the app has but this run couldn't reach, and suspicious states, each with a screenshot, and ends with one verdict, pass, fail or inconclusive, the exploration and session links, and what wasn't covered.
---

# /explore

Let Revyl's explorers loose on one build for a bounded time and come back with a map: the screens they reached, the flows they walked, and every place the app crashed, trapped the user, or showed something wrong. You start one exploration, watch its clock, read the map it built from Revyl's Atlas, check each problem against its screenshot and the explorer's own steps, and end with one verdict.

/explore runs on the `revyl` CLI. Every command below passes `--json` and `--intent "<what this run is doing>"`; read results from the JSON fields named here.

## What invoking /explore authorizes, and what it never does

- **One exploration, bounded.** Invoking /explore is the go-ahead for one exploration with **one explorer** (one device session) for at most **10 minutes** of exploring (`--max-duration 10m`), and one short device session to confirm a crash. More explorers or more time need the person's word: each explorer is a billed session, and the CLI's defaults (3 explorers, 30 minutes) are too big for an unasked run.
- **It stops on time.** The run starts with `--no-wait`, so you hold its `run_id` from the first second; you poll it, and cancel it with `revyl explore cancel <run-id>` if it outlives its bound by 5 minutes or the script dies. Without `--no-wait` the CLI prints the `run_id` only at the end, and its own `--timeout` only stops waiting: the exploration keeps running (a Ctrl-C or TERM to the waiting CLI does cancel it).
- **The explorer acts like a user.** It taps, types and navigates, so tell it what's off limits in `--instructions`: never place an order, pay, send a message or email, invite anyone, or delete data. Explore builds pointed at a preview, dev or staging backend, never one that writes to production.
- **Signed-in areas need a way in.** Pass sign-in guidance with `--auth-instructions` and credentials only as stored launch variables (`--launch-var <key>`); never put a password in instructions, `--intent` or the report. Without them, the signed-in part of the app goes under Not covered.
- **Never fabricate a finding or a pass.** A crash, dead end or suspicious state is reported only with its evidence: the explorer's step and its reason, and a screenshot you have read.
- **Signed links stay out.** Atlas JSON carries signed screenshot URLs (`screenshot_url`) and session reports carry signed media URLs. Strip every `*_url` field except `report_url` and `viewer_url` before you save JSON under `.revstack/`, and never paste a signed URL into the report.

## 1. Pick the app, the build and the bounds

1. **App:** `revyl atlas apps --json` (`apps[].id`, `name`, `platform`, `atlas_ready`) or `revyl app list --json`.
2. **Build:** the person's build id, or `revyl build which --app <app-id> --json` (`build_id`, `build_version`, `branch_name`). Pin it with `--build-id` so the map is one build's map.
3. **Bounds:** `--explorers 1 --max-duration 10m --idle-timeout 3m` by default. `--strategy balanced` maps broadly; use `surface-sweep` for breadth, `journey-focus` for one flow the person names, `hard-edges` to hunt for errors. The CLI has no step limit; the minutes are the bound.
4. **What the app already knows:** if `atlas_ready` is true, save `revyl atlas graph --app <app-id> --build <build_id> --json` as `atlas-before.json` (stripped) **before** you start: afterwards it includes this run. It lets you tell "unreachable this run" from "never seen", since tests and earlier explorations of the build feed the same Atlas.

## 2. Start one exploration

```bash
RUN=explore-20261204-2100; OUT=".revstack/explore/$RUN"; mkdir -p "$OUT"
INTENT="revstack /explore $RUN: one bounded exploration of <app>"
revyl explore run <app-id> --build-id <build_id> --explorers 1 --max-duration 10m --idle-timeout 3m \
  --strategy balanced --no-wait --json --intent "$INTENT" \
  --instructions "Map every screen you can reach. Never place an order, pay, send a message or email, invite anyone, or delete data; stop at those steps and note them." \
  > "$OUT/run.json"
RUN_ID=$(jq -r '.run_id' "$OUT/run.json")
```

`run.json` has `run_id`, `build_id`, `branch_name`, `execution_status`, `atlas_status`, `report_url`, `explorers_launched` and `explorer_sessions[]` (`device_session_id`, `session_status`, `report_url`). Check `explorers_launched`: a free first exploration or a short concurrency budget can change it, and the CLI warns on stderr when it does.

Poll every 30 seconds until it ends, and cancel it if it overruns:

```bash
deadline=$(( $(date +%s) + 15*60 ))   # max-duration plus 5 minutes
while :; do
  revyl explore status "$RUN_ID" --json --intent "$INTENT" > "$OUT/status.json"
  jq -e '.execution_status as $e | .atlas_status as $a |
    ($e == "cancelled") or (($e == "completed" or $e == "failed") and ($a == "completed" or $a == "partial" or $a == "failed" or $a == "not_started"))' \
    "$OUT/status.json" > /dev/null && break
  [ "$(date +%s)" -lt "$deadline" ] || { revyl explore cancel "$RUN_ID" --json --intent "$INTENT" > "$OUT/cancel.json"; break; }
  sleep 30
done
```

`revyl explore status` exits non-zero when a finished exploration didn't succeed; read `outcome` and `success` from the JSON rather than the exit code. The exploration is done when `execution_status` is `completed`, `failed` or `cancelled` and `atlas_status` has settled (`completed`, `partial`, `failed`, or `not_started` after a failure). Atlas processing takes a minute or two after the explorers finish.

## 3. Read what it found

For each `explorer_sessions[].device_session_id` (`SID`):

- `revyl run summary <SID> --id-kind session --json`: `total_steps`, `failed_steps`, `failed_step_index`, and `steps[]` with `index`, `step_type`, `description`, `status`, `status_reason`. This is the explorer's own account of what it tried and where it failed.
- `revyl device report --session-id <SID> --json --no-actions`: the session's report id on every step (`steps[0].report_id`), `tldr.key_moments[]` (`description`, `importance` such as `error` or `retry`) and `tldr.insights[]`, plus `video_timestamp_start` and `video_timestamp_end` per step, which point into the session video at the moment of a failure. Save it stripped of `*_url` fields.
- The map of this run only, from that `report_id`:
  `revyl atlas graph --app <app-id> --report-id <report_id> --flows --screenshot-dir "$OUT/screens" --json` returns `nodes[]` (`id`, `name`, `screen_kind`, `product_area`, `landmarks.entry|hub|terminal|transient`, `observations`, `local_screenshot_path`), `edges[]` (`source.name`, `target.name`, `action_label`, `observations`) and `flows[]` (`label`, `path_label`, `depth`, `support`). Strip `screenshot_url` before saving it.

Strip signed links as you save, with jq 1.6 or later:

```bash
strip() { jq 'walk(if type == "object" then with_entries(select((.key | endswith("_url") | not) or .key == "report_url" or .key == "viewer_url")) else . end)'; }
revyl atlas graph --app <app-id> --report-id <report_id> --flows --screenshot-dir "$OUT/screens" --json --intent "$INTENT" | strip > "$OUT/graph.json"
```

## 4. Classify, and read every screenshot

Build these lists from the evidence, and open each screenshot you cite:

| Kind | How you find it | Evidence to cite |
| --- | --- | --- |
| **Screens** | `nodes[]` of this run's graph | name, area, screenshot |
| **Flows** | `flows[]` (`path_label`, `support` = times walked) | the path |
| **Crash** | A step whose `status_reason` says the app stopped, crashed or closed, a `key_moments` entry with `importance: error` that says so, or a jump to the OS home screen or launcher node (`screen_kind: home` in the `System state` area) that the explorer didn't ask for | the step's description and reason, the video window, the screenshot of where the app fell to |
| **Dead end** | A non-terminal screen in this run's graph with no outgoing edge, or a step that failed because no control led onward (`landmarks.terminal` marks an intended end such as an order confirmation, not a dead end) | the screen and the failed step |
| **Unreachable** | A screen in `atlas-before.json` for this build that this run never reached, or a screen the explorer was asked to reach and couldn't (a failed step that names it) | the screen and why it wasn't reached (signed-in only, crash on the way, out of time) |
| **Suspicious state** | A screenshot showing an error banner, empty data where data belongs, placeholder or debug text, a stuck spinner, or a `retry` key moment | the screenshot and what's wrong in it |

Rule out the harness before you call anything a finding: an explorer can misread a screen, fail a step for its own reasons, or stop when it hits the time bound. A finding needs the screenshot to agree.

**Confirm a crash once.** Start one short session on the same build (`revyl device start --platform <p> --app-id <app-id> --build-version-id <build_id> --timeout 300 --no-open --json`), repeat the step that crashed with `revyl device instruction "<the step>" --session-id <id> --json`, take `revyl device screenshot --session-id <id> --out "$OUT/confirm-crash.png" --json`, check with `revyl device validation "<the app is still open on the expected screen>" --session-id <id> --json`, and stop it with `revyl device stop --session-id <id> --wait --json` in a trap, so it stops even when a step fails. Say "reproduced 2 of 2" or "1 of 2".

- A step that fails exits non-zero and prints `Error: <reason>` on stderr. Keep stderr out of the JSON file (`> step.json 2> step.err`) and don't run the script with `set -e`.
- The instruction's JSON has `success` and `step_output.status` (`failed` when it couldn't finish) with the reason in `step_output.status_reason`, which names a crash when the agent saw one ("crashed with 'app keeps stopping'"). A validation that comes out false has `success: false`, `step_output.status: "success"`, `step_output.validation_result: false` and its reason in `step_output.reasoning`.
- The confirmation screenshot is usually the better evidence: it catches the system's crash dialog, while the Atlas keeps only the screen the app fell back to.

The verdict:

- **FAIL:** a crash, or a dead end on a primary flow (one a user needs to finish a task), reproduced or seen twice in the run.
- **PASS:** the exploration completed, mapped more than the entry screen, and found nothing above a suspicious state that a user can recover from.
- **INCONCLUSIVE:** the exploration failed or was cancelled before mapping more than a screen or two, the explorer spent the run stuck at sign-in or setup, or atlas processing failed.

## 5. Confirm the end and report

1. `revyl explore status <run-id> --json` shows a final `execution_status`; every `explorer_sessions[].session_status` is ended, and `revyl device list --json` shows none of this run's sessions, including the crash-confirmation one.
2. Report:

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <one sentence>
- App: <app>, build <build_version> (<build_id>), <platform> on <device>
- Session: exploration <report_url>; explorer <session report_url>
- Checked: <n screens, n flows, n steps (n failed)>; crashes ✗/✓, dead ends ✗/✓
- Not covered: <signed-in areas, screens not reached, time bound hit, and why>

| # | Kind | Where | What happened | Evidence |
| --- | --- | --- | --- | --- |
| F1 | Crash | Account tab | The app stops when the Account tab is tapped (reproduced 2 of 2) | step 3 "keeps stopping"; `screens/launcher.png`; video 1:05–1:49 |

Screens (n): <name (area)>, …
Flows (n): <path_label>, …
Unreachable: <screen: why>, …
Sessions: <n started, n ended, none left running>
```

Attach the screenshot of every finding. Artifacts stay under `.revstack/explore/<run-id>/` (`run.json`, `status.json`, per explorer `summary.json`, `report.json` and `graph.json` stripped of signed URLs, `screens/`, and `confirm-crash.*`), which is gitignored; scripts stay out of commits unless the person asks.
