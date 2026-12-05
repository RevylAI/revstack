---
name: pin
description: "Use on \"/pin\", \"pin this\", \"turn this into a test\", \"keep this flow checked\", \"add this to CI\", or after a /verify PASS the person wants kept green. It turns a passing /verify (or a flow described in words) into a new saved Revyl test from YAML with the revyl CLI, runs it once to prove it is green, and optionally adds it to a Revyl workflow so CI re-checks it. It never overwrites an existing test. It ends with PINNED, NOT PINNED or INCONCLUSIVE, the test id, the green run's link, and the CI hook."
---

# /pin

Make a flow that passed once stay checked. You write the flow as a Revyl test in YAML, save it as a **new** test, run it once on Revyl to prove it is green, and, when the person wants CI to re-check it, put it in a Revyl workflow and hand back the step that runs that workflow on every pull request.

/pin drives Revyl with the `revyl` CLI. Pass `--json` and `--intent "<what this step is for>"` on every call, and `--session-id <id>` on every `revyl device` call after `start`, `stop` included. On a non-zero exit, `device` and `app` commands may print the reason only on stderr, so read both. `revyl <command> --help` and `revyl schema` (its `yaml_test_schema` is the full test format) are the reference.

## What invoking /pin authorizes, and what it never does

- **One new test and its runs.** Invoking /pin is the go-ahead to create one test, run it once, and rerun it at most twice after fixing its YAML, plus one 2-minute smoke session when the flow comes from words. Each run is a billed session that Revyl starts and ends.
- **Never overwrites a test.** A saved test with the same name is never replaced, updated or renamed. /pin checks the name is free before it creates anything, never passes `--force` to `revyl test create` or `revyl test push`, and confirms afterwards that it made a new test. On a collision it picks a new name or asks.
- **Workflows only on the person's word.** Adding the test to a workflow changes what CI runs for everyone, so /pin does it only when the person asks for CI or names the workflow. It adds the one test, or creates a new workflow; it never removes tests from a workflow, changes its settings, or runs it.
- **The test is the deliverable; nothing else stays.** Data the proof needs carries the prefix `pin-<run-id>-` and is deleted before the report. A test that never went green is deleted too, unless the person asks to keep it.
- **Never on production data.** A test that writes runs against a preview, dev or staging environment or a build, never production.
- **Secrets:** passwords, keys and sign-in links never go into the YAML or the report. Use org variables (`{{global.<name>}}`, which the person creates with `revyl global var set`), a session profile, or a module that signs in. Step text is stored and shown in every report.
- **Never fabricate a green.** PINNED needs a run whose every step passed, read from named fields, and whose screens you looked at.

## 1. Start from evidence

The best input is a /verify report with verdict PASS: its target, its steps and its checks. A flow described in words works too; then smoke-test it first (step 4) and say in the report that the green run is its first proof.

Write down before you write YAML, in `.verify/pin/<run-id>/plan.md` (pick the run id with `RUN=$(date +%m%d)-$(openssl rand -hex 2)`):

- **Platform and app:** `ios`, `android` or `web`, and the Revyl app whose build the test installs (`revyl app list --json`).
- **Build, proven to hold the change.** `revyl build which --app <app> --json` shows the branch and build a run would use. When the flow pins a change, confirm that build runs it: read its commit (`metadata.commit_sha` in `revyl build list --app <app> --json`; for a web URL build, the deployment's release sha), deepen a shallow clone, and run `git merge-base --is-ancestor <change commit> <that sha>`. Components deploy separately, so check the one the change lives in. Not an ancestor, or no sha you can find: INCONCLUSIVE; don't create or run anything.
- **Device:** the model and OS the flow was verified on (`revyl device targets`), or the default.
- **Steps**, one user intent each, and **checks**, each one sentence about what a user sees. The checks become the test's validations.
- **What can't be pinned:** a check a test can't express (a log line, a server field, a hover). It goes under Not covered, with how to check it instead, such as `revyl run logs <task-id>` on the green run.

Tests run on iOS, Android and web. A flow that only runs on a cloud Mac can't be pinned as a test: say so and stop.

## 2. Make sure there's a project

`revyl test create --from-file` needs the repository's `.revyl/config.yaml`. Check with `revyl config path`. If it's missing, use `revyl config pull` for a project already registered with Revyl; otherwise stop and ask the person, since `revyl init -y` writes project files they would commit.

## 3. Write the YAML and dry-run it

Keep it in `.verify/pin/$RUN/<name>.yaml` until it is saved; `revyl test create` copies it into `.revyl/tests/`. Name the test for the flow in lowercase words and hyphens, such as `checkout-guest-card`. [references/yaml.md](references/yaml.md) has a complete example and the rules for each block type.

Two free checks before anything is billed:

```bash
revyl test validate ".verify/pin/$RUN/$NAME.yaml" --json --intent "pin: check the YAML"          # is_valid must be true; fix every messages entry
revyl test create --from-file ".verify/pin/$RUN/$NAME.yaml" --dry-run --json --intent "pin: preview the create"
```

## 4. Smoke-test a flow that came from words

A /verify PASS already proved the steps on a device. A flow described in words hasn't, so walk it once in a 2-minute session before you save anything:

```bash
revyl device start --platform <ios|android|web> --app <app id> --open=false --timeout 120 --json --intent "pin: smoke-test the steps" > ".verify/pin/$RUN/smoke-start.json"
SID="$(jq -r .session_id ".verify/pin/$RUN/smoke-start.json")"
revyl device instruction "<step 1>" --session-id "$SID" --json --intent "pin: smoke step 1"
revyl device validation "<check 1>" --session-id "$SID" --json --intent "pin: smoke check 1"
revyl device stop --session-id "$SID" --wait --json --intent "pin: end the smoke session"   # stopped must be true; stop once more if not
```

Read each validation's `step_output.validation_result`; a `false` or a missing result means the step or the check needs rewording before it becomes YAML. A step that ended `uncertain` (such as `typed_text_unverified` or `click_unconfirmed`) may have worked: screenshot and validate before you change it. On web, `revyl device wait --duration-ms` caps at 5000. Stop the session even when a step fails, and confirm with `revyl device report --session-id "$SID" --json` that `session_status` is `completed` or `failed`.

## 5. Check the name is free, create, and confirm it's new

```bash
revyl test query --search "$NAME" --json --intent "pin: is the name free" \
  | jq --arg n "$NAME" '{taken: [.tests[] | select(.name == $n)] | length, has_more}'   # taken must be 0, has_more false
test ! -e ".revyl/tests/$NAME.yaml"                                                       # and no local file by that name
```

On a match, choose another name (add the platform, or `-2`) and check again; ask the person when the name matters to them. Never resolve a collision with `--force`.

```bash
revyl test create --from-file ".verify/pin/$RUN/$NAME.yaml" --no-open --json --intent "pin: save the flow as a new test"
TEST_ID=$(awk '/^ *remote_id:/ {print $2; exit}' ".revyl/tests/$NAME.yaml")
awk '/^ *remote_version:/ {print $2; exit}' ".revyl/tests/$NAME.yaml"                  # must be 1
revyl test versions "$TEST_ID" --json --intent "pin: confirm a new test" | jq .total    # must be 1
```

`create` refuses a name a saved test already has ("A test named … already exists"): that's a collision, never a reason to retry with `--force`. Its `--json` output is only the validation result, so the id comes from the `_meta` block it writes into `.revyl/tests/$NAME.yaml`. A version above 1 means an existing test changed: stop and tell the person at once, with the test id, so it can be restored from its previous version.

## 6. Run it once and prove it's green

```bash
timeout -s TERM 20m revyl test run "$NAME" --json --no-open --timeout 900 --intent "pin: prove the test is green" > ".verify/pin/$RUN/run-1.json"
TASK=$(jq -r .task_id ".verify/pin/$RUN/run-1.json")
revyl test report "$TASK" --json --intent "pin: read every step" > ".verify/pin/$RUN/report-1.json"
jq '{success, session_status, steps: [.steps[] | {status, validation_result, reason: .validation_reasoning}]}' ".verify/pin/$RUN/report-1.json"
```

Green means `success` is `true` in both files, `session_status` is `completed`, every step's `status` is `success`, and every validation step's `validation_result` is `true`. Any other status, `uncertain` included, is not green: read why before you change anything. If the run outlives the outer limit, cancel it with `revyl test cancel "$TASK"` (or the newest run from `revyl test status "$NAME" --json`) and confirm it reached a terminal state.

Then look at the screens yourself. A validation that passed on the wrong screen is a test that will never catch the bug. [references/green-run.md](references/green-run.md) shows how to take one frame inside each validation's span, and what to do with a red run: fix the test at most twice, stop on a regression, rerun once when Revyl couldn't run it. A test that isn't green after the second fix is deleted unless the person asks to keep it: `revyl test delete "$TEST_ID" --force` (on `delete`, `--force` only skips the confirmation prompt).

## 7. Hook it into CI (only when asked)

- **An existing workflow the person named:** `revyl workflow add-tests <workflow> "$TEST_ID" --intent "pin: add the test to CI"`.
- **A new workflow:** check the name is free in `revyl workflow list --json`, then `revyl workflow create <name> --tests "$TEST_ID" --no-open`.
- Confirm with `revyl workflow info <workflow> --json`: its tests include the new one. Don't run the workflow; the test's green run is the proof.

[references/ci.md](references/ci.md) has the GitHub Actions job that runs the workflow on every pull request. Write the file only if the person asks; otherwise put it in the report.

## 8. Clean up and report

Delete any `pin-$RUN-` records the proof needed, and confirm they're gone. Then:

```markdown
**Verdict: PINNED | NOT PINNED | INCONCLUSIVE**: <one sentence>
- Flow: <the flow, from the /verify report or the description>, on <platform, device, app build or commit>
- Session: <the green run's report_link>
- Checked: <each validation, ✓ or ✗, with its reason for a ✗, and that you read its frame>
- Not covered: <the checks a test can't express, and how to check them instead>
- Test: <name> (`<test id>`), new at version 1
- CI: <workflow name and id, and the GitHub Actions job, or "not requested">
```

- **PINNED:** a new test exists, and one run passed every step and you read its frames.
- **NOT PINNED:** the test stayed red after two fixes, or the app regressed. Say which, and what was deleted.
- **INCONCLUSIVE:** nothing could be created or run: the build doesn't hold the change (not an ancestor, or no sha), no project config, no build, a name the person must choose, sign-in, or Revyl couldn't run it.

Artifacts stay under `.verify/pin/<run-id>/`; the saved YAML in `.revyl/tests/` is for the person to commit if their project keeps tests in Git.
