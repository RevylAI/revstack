# Reading a finished run

Everything here reads. None of it starts, reruns or changes a run.

## Device sessions

`revyl device report --session-id <id> --json` returns, among others:

- `session_status` (`completed` or `failed` once it ended), `platform`, `duration_seconds`
- `validations_passed` and `total_validations`
- `report_url`: the session's own report in Revyl, which only members of its organization can open. This is the session link /artifact hands back. Never use `viewer_url` (the live viewer) on a page.
- `steps[]`: `execution_order`, `step_type`, `step_description`, `effective_status`, `status_reason`, and `actions[]` with each action's `screenshot_reference`

Keep raw JSON private: it may include signed links. Save only the fields needed for the checks and report link to `$OUT/sources/<session id>.json`. Verify displayed counts against this record and the source's verdict.

## A validation step's screenshot

Prefer the matching saved screenshot. When a validation action carries a screenshot reference, resolve it privately. With no reference, skip the fetch; the saved crop can still appear beside bound checks.

```bash
REF=$(jq -r '[.steps[] | select(.step_type == "validation")][0].actions[0].screenshot_reference // empty' "$OUT/sources/$SID.json")
if [ -n "$REF" ]; then
  revyl agent evidence "$REF" --json --intent "artifact: fetch check 1's screenshot" |
    jq -er --arg sid "$SID" 'select(.device_session_id == $sid) | .download_url | strings | "url = " + @json' |
    curl -fs --proto '=https' --max-time 60 -o "$OUT/check-1.png" --config -
fi
```

The `download_url` is signed and lasts an hour: fetch at once and never keep, quote or embed the link. Use a source folder's own screenshots when it has them, and a step's screenshot only when they don't show the check.

## Test and workflow runs

- `revyl test report <task id> --json`: `run_status`, the steps with each action's `screenshot_reference`, and `report_url` when the report carries one; `revyl run summary <task id> --json` gives the outcome in short. Never pass `--share`: it creates a shareable link.
- `revyl run inspect <task id> --section steps --json` (add `--id-kind session` for a device session) pages through steps and gives each action's `screenshot_reference` when the report is large.
- `revyl workflow report <task id> --json`: each test in the workflow with its status, and the workflow's `report_url`; read the failing tests' reports the same way.

## revstack run folders

- `verdict.md`: the verdict block exactly as the skill replied. Use it as it is.
- `sessions.txt`: the session ids the run started, one per line. Read each with `device report`.
- `artifact/manifest.json` with an `artifact_id` (push writes it there once it publishes): the run already published a page. For that run alone, hand back its link (`revyl artifact open <artifact id> --no-open --json`) instead of building another.
- Older runs without `verdict.md` keep their verdict in the conversation or in their own report file: read it there.
