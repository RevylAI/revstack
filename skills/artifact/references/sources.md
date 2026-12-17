# Reading a finished run

Everything here reads. None of it starts, reruns or changes a run.

## Device sessions

Start with `revyl device report --session-id <id> --no-actions --json`. Only omit `--no-actions` when authorized and needed for a specific screenshot. Verify `session_id` matches the requested session. Read:

- `session_status` (`completed` or `failed` once it ended), `platform`, `duration_seconds`
- `validations_passed` and `total_validations`
- `report_url`: the session's own report in Revyl, which only members of its organization can open. This is the session link /artifact hands back. Never use `viewer_url` (the live viewer) on a page.
- `steps[]`: `execution_order`, `step_type`, `step_description`, `effective_status`, `status_reason`, and `actions[]` with each action's `screenshot_reference`

Keep raw JSON private: it may include signed links. Save only the fields needed for the checks and report link to `$OUT/sources/<session id>.json`. Verify displayed counts against this record and the source's conclusion.

## A validation step's screenshot

Prefer the matching saved screenshot. When a validation action carries a screenshot reference, resolve it privately. With no reference, skip the fetch; use the reviewed saved crop or plain text. Select the exact checked step and verified action index, not the first validation. Use the original execution order and a nonnegative index into the same saved step. Verify the action really shows the checked state.

```bash
REF=$(jq -r --argjson step "$STEP" --argjson action "$ACTION" '.steps[] | select(.step_type == "validation" and .execution_order == $step) | .actions[$action].screenshot_reference // empty' "$OUT/sources/$SID.json")
if [ -n "$REF" ]; then
  revyl agent evidence "$REF" --json --intent "artifact: fetch the selected check" |
    jq -er --arg sid "$SID" 'select(.device_session_id == $sid) | .download_url | strings | "url = " + @json' |
    curl -fs --proto '=https' --max-time 60 -o "$OUT/check-1.png" --config -
fi
```

The `download_url` is signed and expires: fetch at once and never keep, quote or embed the link. Use a source folder's own screenshots when it has them, and a step's screenshot only when they don't show the check.

For large reports, `revyl run inspect "$SID" --id-kind session --section steps --limit 50 --offset 0 --json` reads session steps. Respect pagination, omissions and scope. Only a supplied finished export is usable for a specifically requested legacy source. Don't create links or request a rerun.

## revstack run folders

Read `handoff.md` for the original observations, checks and limits. Older runs may have `verdict.md`, a report file or just the conversation. Preserve the meaning without copying the old formatting. Don't infer success from missing files.

- `sessions.txt`: the session ids the run started, one per line. Read only the ones in scope with `device report`. For saved-files-only requests, make no remote calls.
- `artifact/manifest.json` with an `artifact_id` (push writes it there once it publishes): the run already published a page. For that run alone, hand back its link (`revyl artifact open <artifact id> --no-open --json`) only when its focus and access match the request. Otherwise use the local route.
