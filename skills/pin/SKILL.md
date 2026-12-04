---
name: pin
description: "Use on \"/pin\", \"pin this\", \"turn this into a test\", \"keep this flow checked\", \"add this to CI\", or after a /verify PASS the person wants kept green. It turns a passing /verify (or a flow described in words) into a new saved Revyl test from YAML through the Revyl CLI, runs it once to prove it is green, and optionally adds it to a Revyl workflow so CI re-checks it. It never overwrites an existing test. It ends with PINNED, NOT PINNED or INCONCLUSIVE, the test id, the green run's link, and the CI hook."
---

# /pin

Make a flow that passed once stay checked. You write the flow as a Revyl test in YAML, save it as a **new** test, run it once on Revyl to prove it is green, and, when the person wants CI to re-check it, put it in a Revyl workflow and hand back the lines that run that workflow on every pull request.

/pin drives Revyl only through the Revyl CLI (`revyl`). Every command below exists as written; run `revyl <command> --help` or `revyl schema` (its `yaml_test_schema` is the full test format) when you need more. Pass `--json` wherever a command accepts it and read fields from the JSON, never from the human text. Pass `--intent "<what you are doing>"` on every `revyl` command; it is recorded with Revyl's usage analytics, so never put secrets, customer data or code in it.

## What invoking /pin authorizes, and what it never does

- **One new test and its runs.** Invoking /pin is the go-ahead to create one test, run it once, and rerun it at most twice after fixing its YAML. Each run is a billed device or browser session that Revyl starts and ends for you.
- **Never overwrites a test.** A saved test with the same name is never replaced, updated or renamed. /pin checks the name is free before it creates anything, never passes `--force` to `revyl test create` or `revyl test push`, and confirms afterwards that it made a new test. On a collision it picks a new name or asks.
- **Workflows only on the person's word.** Adding the test to a workflow changes what CI runs for everyone, so /pin does it only when the person asks for CI or names the workflow. It adds the one test to that workflow, or creates a new workflow; it never removes tests from a workflow, changes its settings, or runs it.
- **The test is the deliverable; nothing else is left behind.** The saved test stays. Any data /pin creates to prove it (records a run needs to exist) carries the prefix `pin-<run-id>-` and is deleted before the report. A test that never went green is deleted too, unless the person asks to keep it.
- **Never on production data.** A test that writes runs against a preview, dev or staging environment or a build, never production.
- **Secrets:** passwords, keys and sign-in links never go into the YAML or the report. Use org variables (`{{global.<name>}}`, created by the person with `revyl global var set <name>=<value> --secret`), a session profile, or a module that signs in. Step text is stored and shown in every report.
- **Never fabricate a green.** PINNED needs a run whose every validation passed and whose screens you looked at.

## 1. Start from evidence

The best input is a /verify report with verdict PASS: its target (platform, device, build or URL), its steps, and its checks. A flow described in words works too; then the green run in step 5 is its first proof, so say so in the report.

Write down before you write YAML:

- **Platform and app:** `ios`, `android` or `web`, and the Revyl app whose build the test installs (`revyl app list --json`, then `revyl build which --app <app> --json` shows the branch and build a run would use).
- **Device:** the model and OS the flow was verified on (`revyl device targets`), or the default.
- **Steps:** one user intent each.
- **Checks:** the /verify checks, each as one sentence about what a user sees. These become the test's validations.
- **What can't be pinned:** a check a test can't express (a log line, a server field, a tooltip that needs a hover). List it in the report's Not covered, and say how to check it instead, such as `revyl run logs <task-id>` on the green run.

## 2. Make sure there's a project

`revyl test create --from-file` needs the repository's `.revyl/config.yaml`. Check with `revyl config path`. If it's missing, use `revyl config pull` for a project already registered with Revyl; otherwise stop and ask the person, since `revyl init -y` writes project files they would commit. /pin never creates or migrates project configuration on its own.

## 3. Write the YAML

Keep it in `.revstack/pin/<run-id>/<name>.yaml` until it is saved; `revyl test create` copies it into `.revyl/tests/`. Name the test for the flow in lowercase words and hyphens, such as `checkout-guest-card`.

```yaml
test:
  metadata:
    name: android-settings-then-chrome
    platform: android
  build:
    name: android-minimal          # the Revyl app name
  blocks:
    - type: manual
      step_type: open_app
      step_description: com.android.settings
    - type: validation
      step_description: "The Android Settings app is on screen, showing its list of settings such as Network & internet and Apps"
    - type: manual
      step_type: open_app
      step_description: com.android.chrome
    - type: validation
      step_description: "Google Chrome is on screen (its welcome screen, a new tab or a web page), and the Settings list is no longer showing"
```

- `instructions` blocks are one user intent each, in the words a user would use ("Tap Sign in"). `validation` blocks describe what is visible, broadly enough to survive copy changes, and say what must no longer be showing when that matters.
- `manual` blocks cover what a user can't tap: `open_app`, `kill_app`, `go_home`, `navigate`, `wait`, `set_orientation`, `set_appearance` and `set_location` on devices; only `wait`, `navigate`, `back` and `end` on web. The app under test opens on its own at the start.
- Don't assume state from an earlier run: a test starts from a fresh install. Sign-in goes in a module (`module_import`) or steps that use `{{global.<name>}}` variables.
- Add a `device:` section (`model`, `os_version`, `orientation`) only when the flow was verified on a specific device.

Check it with `revyl test validate <file> --json`: `is_valid` must be `true`, and each `messages` entry is fixed before you go on.

## 4. Check the name is free, create, and confirm it's new

```bash
NAME=<the test name>
revyl test query --search "$NAME" --json \
  | jq --arg n "$NAME" '[.tests[] | select(.name == $n)] | length'   # must be 0, with has_more false
test ! -e ".revyl/tests/$NAME.yaml"                                    # and no local file by that name
```

On a match, choose another name (add a qualifier such as the platform, or `-2`) and check again; ask the person when the name matters to them. Never resolve a collision with `--force`.

Then create it:

```bash
revyl test create --from-file .revstack/pin/$RUN/$NAME.yaml --no-open --intent "pin <flow> as a saved test"
```

The command refuses when a saved test already has the name ("A test named … already exists"); treat that as a collision, never as a reason to retry with `--force`. Its `--json` output is only the validation result, so read the new test's id from the `_meta` block it writes into `.revyl/tests/$NAME.yaml`:

```bash
TEST_ID=$(awk '/^ *remote_id:/ {print $2; exit}' .revyl/tests/$NAME.yaml)
awk '/^ *remote_version:/ {print $2; exit}' .revyl/tests/$NAME.yaml   # must be 1
revyl test versions "$TEST_ID" --json | jq .total                    # must be 1: a new test, not an update
```

A version above 1 means an existing test changed. Stop and tell the person at once, with the test id: that test needs restoring from its previous version.

## 5. Run it once and prove it's green

```bash
revyl test run "$NAME" --json --no-open --timeout 900 --intent "prove the pinned test is green" > .revstack/pin/$RUN/run1.json
jq '{success, status, task_id, report_link, build_version}' .revstack/pin/$RUN/run1.json
revyl run summary "$(jq -r .task_id .revstack/pin/$RUN/run1.json)" --json | jq '{run_success, steps: [.steps[] | .status]}'
```

Green means `success` is `true`, `run_success` is `true`, and every step is `passed`. Then look at the screens yourself: `revyl session download <task-id> --include-full-video --no-clips --output-directory .revstack/pin/$RUN/session --json` saves `video.mp4` and `timeline.json`, where each step has `video_timestamp_start` and `video_timestamp_end`; take a frame inside each validation's span (`ffmpeg -i video.mp4 -vf "select='gte(t,<start>)'" -frames:v 1 <step>.png`) and check it shows what the validation says. A validation that passed on the wrong screen is a test that will never catch the bug; tighten its wording and rerun.

**When it's red**, read why before you change anything: `revyl run summary <task-id> --json` names the failing step, and `revyl run logs <task-id> --level warn,error` shows what the app said. Then:

- **The test is wrong** (a step too vague, a validation too exact, a missing wait after a slow screen): fix the YAML in `.revyl/tests/$NAME.yaml` and save it with `revyl test push "$NAME"` (the file is linked to the test /pin just made, so no `--force` is needed or allowed), then rerun. At most two fixes.
- **The app is wrong** (the flow that passed before fails now): stop. That's a regression, not a pinning problem; report it and suggest /repro.
- **Revyl couldn't run it** (no device, a build that won't install, a timeout): rerun once; if it fails the same way, the outcome is INCONCLUSIVE.

A test that isn't green after the second fix is deleted unless the person asks to keep it: `revyl test delete "$TEST_ID" --force` (on `delete`, `--force` only skips the confirmation prompt).

## 6. Hook it into CI (only when asked)

- **An existing workflow the person named:** `revyl workflow add-tests <workflow> "$TEST_ID"`.
- **A new workflow:** check the name is free in `revyl workflow list --json`, then `revyl workflow create <name> --tests "$TEST_ID" --no-open`.
- Confirm with `revyl workflow info <workflow> --json`: its `tests` list includes the new test. Don't run the workflow; the test's own green run is the proof.

Hand back the CI step that runs the workflow on every pull request. The person adds `REVYL_API_KEY` as a repository secret themselves:

```yaml
name: Revyl tests
on:
  pull_request:
jobs:
  revyl:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install the Revyl CLI
        run: |
          curl -fsSL https://revyl.com/install.sh | sh
          echo "$HOME/.revyl/bin" >> "$GITHUB_PATH"
      - name: Run the workflow
        env:
          REVYL_API_KEY: ${{ secrets.REVYL_API_KEY }}
        run: revyl workflow run <workflow> --github-actions
```

`revyl workflow run` exits 0 when every test passes and 1 otherwise. Write the file only if the person asks; otherwise put it in the report.

## 7. Clean up and report

Delete any `pin-<run-id>-` records the proof needed, and confirm they're gone. Then:

```markdown
**Verdict: PINNED | NOT PINNED | INCONCLUSIVE**: <one sentence>
- Flow: <the flow>, from <the /verify report or the description>, on <platform, device, app build>
- Test: <name> (`<test id>`), new at version 1
- Green run: <report_link>, <duration>, every step passed
- CI: <workflow name and id, and the GitHub Actions step, or "not requested">
- Checked: <each validation, ✓ or ✗, and that you read its frame>
- Not covered: <the checks a test can't express, and how to check them instead>
```

- **PINNED:** a new test exists, and one run passed every step and you read its frames.
- **NOT PINNED:** the test stayed red after two fixes, or the app regressed. Say which, and what was deleted.
- **INCONCLUSIVE:** nothing could be created or run: no project config, no build, a name the person must choose, sign-in, or Revyl couldn't run it.

Artifacts stay under `.revstack/pin/<run-id>/`; the saved YAML in `.revyl/tests/` is for the person to commit if their project keeps tests in Git.
