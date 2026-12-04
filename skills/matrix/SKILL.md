---
name: matrix
description: Use on "/matrix", "run <flow> across devices", "check <flow> in dark mode / large text / landscape", "does it work on iOS 18 and an iPad" or "test this screen across OS versions and accessibility settings". It runs one iOS or Android flow across a bounded matrix of Revyl cloud devices (models and OS versions from revyl device targets, light and dark, text size, landscape, contrast and other accessibility settings) through the revyl CLI, one session at a time, at most 8 cells. It ends with one verdict, pass, fail or inconclusive, a grid of per-cell verdicts with a screenshot each, the session links, and the cells that failed.
---

# /matrix

Run one flow across the devices and settings your users actually have, and find the cells where it breaks: a button that leaves the screen at the largest text size, a label that vanishes in dark mode, a layout that falls apart in landscape, a crash on one OS version. Every cell is a fresh Revyl cloud device started with that cell's settings before the app opens, the same flow replayed on it, and one verdict per cell.

/matrix runs on the `revyl` CLI. Every command below passes `--json` and `--intent "<what this run is doing>"`; read results from the JSON fields named here, never from the human output.

## What invoking /matrix authorizes, and what it never does

- **At most 8 cells, one session at a time.** Invoking /matrix is the go-ahead for up to 8 device sessions, run one after another. Running cells side by side needs the person's word and a number (at most 4 at once); sessions are billed to the key's organization and count against its device slots.
- **Every session is bounded and stopped.** Each cell starts with `--timeout 300` (the session ends after 5 idle minutes), runs under an outer time limit, and is stopped by its own `--session-id` when the cell ends, passes or fails. Never stop a session you didn't start: another agent may share the API key.
- **One build for every cell.** Resolve the build once and pass its id to every cell, so a difference between cells is the setting, never a new upload.
- **Never on production data.** Run the flow against a build pointed at a preview, dev or staging backend. If the flow writes, every record carries the run's prefix (`matrix-<run-id>-`) and the run deletes what it created before it reports. Never run steps that pay, send messages or email to real people, or invite anyone.
- **Never fabricate a pass.** A cell that didn't run, or whose evidence is ambiguous, is inconclusive. Read every screenshot before you judge a cell.
- **Secrets** never go into step text, `--intent`, artifacts or the report: step text is sent to Revyl and stored in the session report. Use the app's launch variables (`--launch-var`) for credentials.

## 1. Pin the flow and the build

1. **The flow.** Take it from a saved Revyl test or from the person's words:
   - Saved test: `revyl test inspect <test-id> --json --intent "…"` returns `tasks`, each with `step_type` and `step_description`, plus `app_id` and `platform`. The step types /matrix replays are `instruction`, `validation`, `navigate`, `wait`, `kill_app` and `open_app`. A test with module, script, code execution, extract or variable steps can't be replayed step by step: run it per cell with `revyl test run` (step 3b), which covers device, OS version and orientation only, and say which axes that leaves out.
   - Person's words: write 2 to 6 steps, each an `instruction` (what a user does) or a `validation` (what must be true on screen). End with at least one validation: a cell is judged only on validations.
2. **The app and build.** `revyl build which --app <app> --json` gives `build_id`, `build_version` and `branch_name`. Use that `build_id` for every cell. To test another build, the person names it, or pick one from `revyl build list --app <app> --json` (`versions[].id`, `version`, `uploaded_at`).
3. **The environment.** Pick from facts, as every revstack skill does: a build of an unmerged change or one pointed at staging is fine; a production build only for a read-only flow.

## 2. Plan the matrix

Pick the axes the person asked for, or these defaults, and keep the plan at 8 cells or fewer:

| Axis | Values | How a cell sets it |
| --- | --- | --- |
| Device and OS | Exact pairs from `revyl device targets --platform <ios\|android> --json`: each entry's `Model` and `Runtime` | `--device-model "<Model>" --os-version "<Runtime>"` |
| Appearance | light, dark | `--appearance dark` |
| Text size | iOS `ax-xl` (first code at or above 200% for body text) or `ax-xxxl`; Android `2.0` | `--font-size ax-xl` / `--font-size 2.0` |
| Orientation | portrait, landscape | `--orientation landscape` |
| Accessibility | Increase contrast (both); bold text, reduce motion, display size (Android only) | `--increase-contrast`, `--bold-text`, `--reduce-motion`, `--display-size largest` |
| Locale | Only when asked | `--locale fr_FR` |

Rules:

- **Cell 1 is the baseline:** the newest device and OS the person cares about, light, default text, portrait, no accessibility settings. Every other cell changes **one** axis from the baseline, so a failure names its cause. The baseline runs **every** matrix check any cell runs (the layout one and the readability one), so each cell's failure can be held against the baseline on the same check. Combine axes in one cell (dark plus largest text, say) only when the person asks or the 8-cell budget forces it, and say so.
- iOS simulators refuse bold text, reduce motion and display size; don't plan those cells on iOS. Use only `Model` and `Runtime` pairs that `revyl device targets` lists; anything else is refused.
- Write the plan to `.revstack/matrix/<run-id>/plan.json` (cell name, flags, why) and show it to the person in one line per cell before you start. Add `.revstack/` to the repository's `.gitignore` if it isn't there.

## 3. Run each cell

### 3a. Device cells (every axis)

One cell is one session. Settings go on `revyl device start`, so the app opens already in that state, the way a user with those settings meets it. Run this per cell, one cell at a time, in a script with an outer time limit (`timeout 15m bash cell.sh`; on macOS `gtimeout` from coreutils):

```bash
set -uo pipefail
RUN=matrix-20261204-2101   # one run id for the whole matrix
CELL=02-dark               # this cell's name from plan.json
OUT=".revstack/matrix/$RUN/$CELL"; mkdir -p "$OUT"
INTENT="revstack /matrix $RUN cell $CELL: replay the checkout flow"
APP=<app-id>; BUILD=<build_id from step 1>

revyl device start --platform ios --app-id "$APP" --build-version-id "$BUILD" \
  --device-model "iPhone 16" --os-version "iOS 18.5" --appearance dark \
  --timeout 300 --no-open --json --intent "$INTENT" > "$OUT/start.json" 2> "$OUT/start.err"
SID=$(jq -r '.session_id // empty' "$OUT/start.json")
[ -n "$SID" ] || { echo "start failed" > "$OUT/inconclusive"; exit 0; }
trap 'revyl device stop --session-id "$SID" --wait --json --intent "$INTENT" > "$OUT/stop.json" 2>&1' EXIT

revyl device a11y get --session-id "$SID" --json --intent "$INTENT" > "$OUT/settings.json" 2> "$OUT/settings.err"
n=0
step() {  # step <instruction|validation|navigate|wait|kill_app|open_app> "<text>"
  n=$((n+1)); local f; f=$(printf '%s/%02d-%s' "$OUT" "$n" "$1")
  case "$1" in
    instruction|validation) revyl device "$1" "$2" --session-id "$SID" --json --intent "$INTENT" > "$f.json" 2> "$f.err" ;;
    navigate) revyl device navigate --url "$2" --session-id "$SID" --json --intent "$INTENT" > "$f.json" 2> "$f.err" ;;
    wait)     revyl device wait --duration-ms "$(( ${2:-2} * 1000 ))" --session-id "$SID" --json --intent "$INTENT" > "$f.json" 2> "$f.err" ;;
    kill_app) revyl device kill-app --session-id "$SID" --json --intent "$INTENT" > "$f.json" 2> "$f.err" ;;
    open_app) revyl device launch --session-id "$SID" --json --intent "$INTENT" > "$f.json" 2> "$f.err" ;;
  esac
  revyl device screenshot --session-id "$SID" --out "$f.png" --json --intent "$INTENT" > /dev/null
}
step validation "The product catalog is visible."
step instruction "Search for Blue Morpho, open it, add one to the cart and open the cart."
step validation "The cart holds exactly one Blue Morpho with its price and quantity."
step validation "No text on screen is cut off, overlapping or unreadable, and every button is fully visible."
# the baseline cell also runs:
# step validation "Every label, price and icon on screen is readable against its background."
```

- **Confirm the cell is what it claims.** `settings.json` (`revyl device a11y get`) reads back `font_size`, `appearance`, `increase_contrast`, `bold_text`, `reduce_motion` and `display_size` from the device (`null` where the platform has no such setting). Orientation isn't among them: check that the cell's screenshots are wider than tall, and `revyl device report --session-id "$SID" --no-steps --json` lists what the session started with in `launch_start_settings` (`kind`, `value`) next to `screen_width` and `screen_height`. If a setting the cell asked for isn't on screen, the cell is inconclusive, not a pass.
- **An app may not follow a setting.** A portrait-locked app stays portrait in a landscape cell, and an app with no dark theme stays light in a dark cell. That isn't a failure of the cell's flow: report "not applicable: the app stays portrait" under Not covered, unless the person expects the app to support it.
- **The last validation is the matrix check.** For text-size, landscape and display-size cells, end with the layout validation above; for dark and contrast cells, use "Every label and icon is readable against its background". These catch what the flow's own validations don't look at.
- **What a step returned:** each `NN-<type>.json` has `success` and `step_output.status`. An instruction that couldn't finish has `step_output.status: "failed"` and its reason in `step_output.status_reason`. A validation has `step_output.validation_result` (true or false) and its reason in `step_output.reasoning`; a false one also comes back with `success: false`. A failed step exits non-zero and prints `Error: …` on stderr, so keep stderr out of the JSON file (`2> "$f.err"`) and don't run the script with `set -e`. `success: false` with no `validation_result` and a `failed` status that names no screen problem means the step couldn't run.
- **The session link:** `start.json` has `session_id` and `viewer_url`. The viewer needs a sign-in to the same Revyl organization; share it as is, and never create public links unless the person asks.
- After the trap runs, `stop.json` should say `stopped: true`. `stopped: false` with `stop_requested: true` means cleanup was still running after 30 seconds: run the same stop once more, confirm with `revyl device report --session-id "$SID" --no-steps --json` that `session_status` is `completed`, and report the session as still running if it isn't.

### 3b. Saved-test cells (device, OS version and orientation only)

When the flow is a saved test that can't be replayed step by step, run the test itself per cell: `revyl test run <test-id> --build-id <build_id> --device-model "<Model>" --os-version "<Runtime>" --orientation landscape --no-open --json --intent "…" -t 900`. It waits for the run and prints one JSON object: `success`, `status`, `task_id`, `report_url`, `build_version` and, when it failed, `error_message`. `revyl test report <task_id> --json` has the step breakdown. `revyl test run` has no appearance, text-size or accessibility flags, so those cells can't run this way: list them under Not covered.

## 4. Judge every cell

- **pass:** every validation returned `validation_result: true`, the settings read back as planned, and the screenshots agree.
- **fail:** a validation returned `false`, or an instruction couldn't finish because of what the screen shows in this cell (a button pushed off screen, text that hides a control, a crash to the home screen). Quote the validation's `reasoning` or the instruction's `status_reason`, and point at the screenshot.
- **inconclusive:** the session didn't start, a setting didn't apply, a step errored for a reason outside the app (`success: false` with no screen evidence), or the session ended under you.

Before calling a cell fail, compare its screenshot with the baseline's at the same step, not only the two validation results: a model-judged check can pass the baseline and fail a cell on the very same pixels. If the baseline screenshot shows the same problem, it's a finding about the flow, not the setting: report it once, under the flow, and don't count it against the cell. Rerun a failed cell once, alone, to rule out a flaky step, and say "reproduced 2 of 2" or "1 of 2". Don't rerun anything else; every session is billed.

If the **baseline** fails, stop: the remaining cells can't tell you anything about their settings. The verdict is FAIL for the flow itself, and the cells you didn't run go under Not covered.

The verdict:

- **FAIL:** the baseline failed, or any cell failed and reproduced.
- **PASS:** the baseline and every cell that ran passed, and at least half the planned cells ran.
- **INCONCLUSIVE:** the baseline couldn't run, or more than half the cells were inconclusive.

## 5. Confirm the end and report

1. `revyl device list --json` must show none of this run's session ids. Stop any that remain by `--session-id`.
2. Delete any `matrix-<run-id>-` records the flow created.
3. Report:

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <one sentence>
- Flow: <the flow or test>, <app>, build <build_version> (<build_id>)
- Session: <one viewer link per cell, in the grid below>
- Checked: <cells that passed ✓, cells that failed ✗ with the failed check>
- Not covered: <axes or cells not run, and why>

| Cell | Device | OS | Appearance | Text | Orientation | Other | Verdict | Failed check | Screenshot | Session |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 baseline | iPhone 16 | iOS 18.5 | light | default | portrait | none | ✓ pass | | `01-baseline/04-validation.png` | <viewer_url> |
| 03 text ax-xl | iPhone 16 | iOS 18.5 | light | ax-xl | portrait | none | ✗ fail | "Add to cart is off screen" (2 of 2) | `03-text-ax-xl/03-instruction.png` | <viewer_url> |

Failed cells: <list, or none>
Sessions: <n started, n stopped, none left running>
```

Attach the decisive screenshot of every failed cell. A contact sheet (the baseline and each failed cell's screenshot at the same step, side by side) makes the grid readable at a glance; build one with any image tool you have, and save it as `grid.png`. Artifacts stay under `.revstack/matrix/<run-id>/` (`plan.json`, one folder per cell with `start.json`, `settings.json`, each step's JSON and screenshot, `stop.json`), which is gitignored; scripts stay out of commits unless the person asks.
