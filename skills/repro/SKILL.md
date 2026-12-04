---
name: repro
description: "Use on \"/repro\", \"reproduce this bug\", \"can you repro <issue>\", \"does this still happen\" or when someone hands over a bug report (an issue, a Slack message, steps, a failed Revyl run). It reproduces the bug on the right Revyl cloud browser, iOS simulator or Android emulator through the Revyl CLI, tries at most 3 variations, and ends with REPRODUCED, NOT REPRODUCED or INCONCLUSIVE, the exact minimal steps, a recording, and the logs and network requests around the failure."
---

# /repro

Turn a bug report into a yes or no. You read the report, pin down what should happen and what the reporter saw instead, start one Revyl session on the platform, device, build and account the report names, follow the steps exactly, and look for the reported behaviour. If it doesn't show, you change one thing at a time, at most three times. You end with one verdict, the shortest steps that still show the bug, a recording, and the logs and requests from around the moment it broke.

/repro drives Revyl only through the Revyl CLI (`revyl`). Every command below exists as written in the CLI; run `revyl <command> --help` or `revyl schema` when you need a flag this file doesn't name. Pass `--json` wherever a command accepts it and read fields from the JSON, never from the human text. Pass `--intent "<what you are doing>"` on every `revyl` command; it is recorded with Revyl's usage analytics, so never put secrets, customer data or code in it.

## What invoking /repro authorizes, and what it never does

- **One bug per run, one session at a time.** Invoking /repro is the go-ahead for one Revyl device or browser session at a time, for at most 20 minutes in all (45 if the person asks for more). Sessions are billed to the key's organization. A second session at the same time (two users, two devices) needs the person's word first.
- **At most 3 variations.** Attempt 1 follows the report as written. Then at most three variations, each changing one thing. After that you stop and report; you never keep trying.
- **User-level only.** /repro does what one user could do. It never load-tests, floods, scans or injects faults into infrastructure, even when the report says "under load".
- **Production is view-only.** On production you may navigate, read, search and filter. You never create, edit, delete, run, start, invite, pay or save there. A bug that needs a write reproduces on a preview deployment, a dev or staging environment or a build; when none exists, the verdict is INCONCLUSIVE and you say what you need.
- **Writes only test data.** Every record a run creates carries the prefix `repro-<run-id>-`, and the run deletes what it created before it reports. Never press anything that emails, invites or messages a real person, spends money, or starts paid work outside this session.
- **Never fabricate a verdict.** REPRODUCED needs evidence you looked at. A step that didn't run, or a screenshot that doesn't show what you expected, is inconclusive until you know why.
- **Secrets:** passwords, API keys, tokens, single-use sign-in links, signed URLs and private preview hosts never go into a command line, a `--target` or step text, an artifact, or the report. Step text and navigated URLs are stored in Revyl's session report. Read secrets from environment variables (`--text-env`, `--launch-env NAME`) and redact hosts from anything you save.

## 1. Read the report into a claim

Before you start anything, write `.revstack/repro/<run-id>/claim.md` with:

1. **Expected:** what should happen, in one sentence.
2. **Actual:** what the reporter saw instead, in one sentence you can check on a screen or in the logs. "The breadcrumb still shows the old name after a rename" is checkable; "renaming is broken" is not. If you can't write this sentence, ask the person one question before you spend a session.
3. **Where:** platform (web, iOS, Android), device model and OS version, browser, app and build (a build version, a commit, a URL), environment, account or role, locale and appearance when they matter.
4. **Preconditions:** the data and state the steps need (a record that exists, a signed-in user, a permission granted, a fresh install).
5. **Steps:** numbered, one user action each, copied from the report. Mark any step you had to guess.
6. **How often:** always, sometimes, once. A "sometimes" bug gets the repeat in step 5.

Fill gaps from the evidence before you guess:

| The report is | Read it with |
| --- | --- |
| A failed Revyl test run | `revyl run summary <execution-id> --json` (steps and the failing one), `revyl run logs <execution-id> --level warn,error`, `revyl run network <execution-id> --failed` (iOS), and `revyl test report <test> --json` |
| A Revyl device session | `revyl device report --session-id <id> --json` (device, OS, build and the steps) and `revyl session download <id> --no-clips` (the timeline) |
| An issue, a Slack message or plain steps | The text, its screenshots, and the code the steps touch. Reading the code often tells you the trigger and how long the bad state should last |

Pick the run id now, for example `RUN=$(date +%m%d)-$(openssl rand -hex 2)`, and keep every artifact under `.revstack/repro/$RUN/`. Add `.revstack/` to `.git/info/exclude` if the repository doesn't already ignore it.

## 2. Pick the target

Reproduce where the reporter was, as closely as Revyl allows:

- **Build:** the build the report names (`revyl build list --app <app> --json`, then `--build-version-id`); otherwise what the app's branch would install (`revyl build which --app <app> --json`). Write down the exact build version or commit you ran.
- **Device:** the model and OS the report names (`revyl device targets` lists them), with `--device-model` and `--os-version`. Without one, use the default and say so.
- **Web:** a public `https://` URL. Revyl's cloud browsers can't reach `localhost` or a private network. `--url` needs `--app <web app>` or creates a web app named after the host; when you create one, name it `repro-<run-id>-web` with `revyl app create --name repro-$RUN-web --platform web --json` and delete it at the end.
- **Sign-in, without typing a password:** a session profile from `.revyl/config.yaml` (`--session-profile <name>`), or for web a Playwright storage-state file (`--cookies-file <path>`). A password goes in only through `revyl device type --text-env <VAR>`. Never pass a sign-in link to `--url` or `revyl device navigate`: the URL is stored in the session report.
- **Preconditions:** create the data the steps need through the product's own API or the `revyl` CLI before the session starts, named with the run's prefix, so every attempt starts from the same state.

With no reachable target, no build, or no way to sign in, stop: the verdict is INCONCLUSIVE and the report says exactly what you need.

## 3. Start one bounded session

```bash
export REVYL_AGENT=<your agent name>   # once per shell, if your agent isn't one Revyl detects
O=.revstack/repro/$RUN
revyl device start --platform <ios|android|web> <the target flags from step 2> \
  --timeout 600 --no-open --json --intent "reproduce <bug> on <target>" > $O/start.json
S=$(jq -r .session_id $O/start.json); echo "$S" > $O/session_id; date -u +%FT%TZ > $O/started_at
```

- **Bounded:** `--timeout` is the idle timeout in seconds; Revyl ends the session after that long without a command. On top of that, keep your own deadline from `started_at` (20 minutes unless the person gave more) and stop when it passes. Each shell is fresh, so keep the session id in `$O/session_id` and read it back in every command.
- **Always stopped:** when anything fails, stop the session first (`revyl device stop --session-id "$S" --wait --json`), then investigate. If you script a span of steps, put the stop in `trap '…' EXIT` so the script can't leave it running.
- Address the session by `--session-id "$S"` on every command, never by index. `revyl device list` shows every live session on the key, including other agents' sessions: never stop one you didn't start.
- The session link is `jq -r .viewer_url $O/start.json` while it runs, and the `report_url` from `revyl device report --session-id "$S" --json` afterwards.

## 4. Attempt 1: the report, as written

For each step:

1. `revyl device screenshot --session-id "$S" --out $O/<nn>-<label>.png --json`. Take a fresh screenshot before every targeted action: a `--target` resolves against the latest screen, and a stale one fails with `stale_target`.
2. Do the step with one command: `revyl device tap --target "<the element as a user sees it>"`, `type --target … --text … --clear-first`, `navigate --url`, `swipe`, `back`, `key --key`, `launch`, `kill-app`, or `revyl device instruction "<one action>"` for a step that needs several. Use the report's own words for the target.
3. Read the screenshot before the next step. A described tap can land on a look-alike.

**Arm the evidence before the step that should fail:**

- **iOS and Android:** `revyl device record start --session-id "$S" --json` just before the trigger, and `revyl device record stop --session-id "$S" --output $O/repro.mp4 --json` once the bug has shown or the attempt is over. A recording stops itself after 3 minutes, so record the span, not the whole run.
- **Web:** `revyl device record` isn't available on web. After the session stops, `revyl session download "$S" --include-full-video --no-clips --output-directory $O/session --json` saves `video.mp4` and `timeline.json`; cut the span around the failure with the action's `video_timestamp_start` from `timeline.json`, for example `ffmpeg -ss <start-5> -to <start+40> -i $O/session/video.mp4 -c copy $O/repro.mp4`.
- **Logs and requests:** snapshot both right after the observation window, before the next attempt:
  ```bash
  revyl device requests --session-id "$S" --no-follow --json > $O/requests-<attempt>.json
  revyl device logs --session-id "$S" --no-follow --json > $O/logs-<attempt>.jsonl
  jq -r '.items[]' $O/logs-<attempt>.jsonl | awk -v t="<trigger time, UTC ISO>" '$1 >= t'
  ```
  `logs --no-follow --json` pages through everything the session captured and prints one JSON object per page, so read it with `jq -r '.items[]'` across all pages. Each line starts with its UTC timestamp: logcat on Android, OSLog on iOS, and the page's console and failed requests on web. `requests --no-follow` keeps only the most recent entries (`dropped_before_cursor` says older ones fell off), so take it right after the window. On web, requests carry only an origin, a status and an anonymized route pattern (`/:segment/:segment`), so they show that a request happened and how it ended, not which endpoint it was; on iOS and Android they carry method, status, timing and URL.

**Observe over time, not once.** Right after the trigger, take a burst of screenshots: about 1, 5, 10, 20, 30 and 45 seconds after it (`for t in …; do revyl device screenshot …; sleep …; done`). "Stays wrong until reload", "wrong for 30 seconds" and "flickers" are different bugs, and one screenshot can't tell them apart. If the bad state clears, find out why before you call it: look in the logs for a page reload (on web, the app's start-up console lines appearing again), a sign-out or a token refresh at that moment. The harness can clear a bug the user would still see, and a sign-in that expires mid-run can make a bug look like it fixed itself.

**Check the server, not only the screen.** When the bug is about data, read the record's real state through the product's API or the `revyl` CLI. It separates "the UI is stale" from "the server is wrong".

**Judge the attempt** against the claim's Actual sentence:

- **shown:** a screenshot (or the logs) shows the Actual behaviour, and you read it yourself.
- **not shown:** every step ran on the right target and the Expected behaviour held for the whole observation window.
- **didn't run:** a step failed, the target was wrong, or the session ended. Fix the harness and retry once; that retry doesn't count as a variation.

`revyl device validation --session-id "$S" "<the Expected sentence>" --json` gives a second opinion (`.step_output.validation_result`, with its reasoning in `.step_output.reasoning`), but it judges the screen at the moment you call it, not the moment of the trigger. When it disagrees with your screenshots, look at the timestamps: the screen may have changed in between.

## 5. Variations, at most 3

When attempt 1 doesn't show the bug, change one thing per attempt, in roughly this order, and pick what the report or the code points to:

| Change | How |
| --- | --- |
| Timing | Act faster (no pause between steps) or slower (wait at the step the report lingers on); watch longer after the trigger |
| State | A fresh install (`revyl device install --clean`), an app relaunch (`kill-app`, then `launch`), a fresh session, or data in the shape the reporter had |
| Device | The other OS version or model the report allows; landscape (`set-orientation`); dark mode (`set-appearance`); larger text (`set-font-size`); another locale (`--locale` on start) |
| Account | The reporter's role, or a user with more or less data |
| Input | The reporter's exact text: long, empty, emoji, another language |

When the bug shows, use what's left of the budget well:

- **Confirm once** with the shortest steps you believe still trigger it, dropping each step that seems irrelevant. If it shows again, those are the minimal steps and the rate is "2 of 2". If it doesn't, report the longer steps as the minimal ones you know and say "1 of 2".
- **A "sometimes" bug:** repeat the minimal steps up to 3 more times in the same session and report the rate, such as "3 of 5".

Stop when the bug has shown and been confirmed once, or when the variations are spent. Don't spend a variation on something the report rules out.

## 6. Stop, clean up and check the end

1. `revyl device stop --session-id "$S" --wait --json`. `stopped: true` means Revyl released the device.
2. `revyl device report --session-id "$S" --json` should show `session_status` as `completed`. A session still running is reported, never left silently.
3. Delete every record the run created, by its `repro-$RUN-` prefix (for a web app you created, `revyl app delete <app-id> --force`), and confirm each is gone. Write what you deleted to `$O/cleanup.json`.
4. Redact before anything leaves the machine: private hosts in logs and requests (web requests carry `url_origin`), sign-in codes, tokens and signed URLs. Screenshots of a URL bar or a session list may show a host; black it out.

## 7. Report

```markdown
**Verdict: REPRODUCED | NOT REPRODUCED | INCONCLUSIVE**: <one sentence: what happens, and how often>
- Bug: <the claim's Actual sentence>, from <the report>
- Target: <platform, device and OS or browser, build version or commit, environment, account role>
- Session: <the session link>
- Checked: <each attempt, ✓ shown or ✗ not shown, with what changed in it>
- Not covered: <what the budget didn't reach, and why>

**Minimal steps** (reproduced N of M):
1. …

**Expected:** … **Actual:** … (<how long it lasts, and what clears it>)

**Evidence:** `repro.mp4` (<the span>), `<nn>-<label>.png`, and the lines from around the failure:
<the log lines and requests, redacted, from a few seconds before the trigger to the end of the window>

**Differs from the report:** <anything the run showed that the report got wrong or left out, or "nothing">

Cleanup: <records created and deleted, or what's left and why>
```

- **REPRODUCED:** an attempt showed the Actual behaviour and you have the evidence. Give the rate.
- **NOT REPRODUCED:** attempt 1 and every variation ran fully on the right target, and the Expected behaviour held each time. Say what you'd need to go further (the reporter's build, account or device).
- **INCONCLUSIVE:** the steps couldn't run as reported: no reachable target or build, no sign-in, a step Revyl couldn't do, a vague report, or an outcome the harness may explain.

Attach the clip and the decisive screenshots. Artifacts stay under `.revstack/repro/<run-id>/`; scripts stay out of commits unless the person asks. When the bug reproduces and the person wants it kept fixed, /pin can turn the minimal steps into a saved Revyl test once the fix lands.
