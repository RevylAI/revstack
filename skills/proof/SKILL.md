---
name: proof
description: Use on "/proof", "make a proof", "proof artifact for this PR", "show me the evidence" or "post the proof". It turns a finished Revyl run (a /verify, /chaos, /repro, /matrix, /perf or /explore run, a session id, a test run or a pull request) into one self-contained HTML proof page and a short Markdown summary for a pull request comment. Everything is collected with the revyl CLI, every claim points to a screenshot, a clip, a report step, a log line or a request, and emails, tokens, signed links and private hosts are masked. With no argument it proves the current change, running /verify first when no finished run exists. It never upgrades a verdict.
---

# /proof

Turn a Revyl run into something a reviewer can trust without rerunning it: one HTML page that opens offline and leads with the verdict, then the change, the environment and build, each check with the screenshot that decided it, a short clip, what wasn't covered, and the session links. A short Markdown summary goes with it for the pull request. Every claim on the page points to a piece of evidence you collected with the `revyl` CLI; anything you can't back goes under "Not covered".

Pass `--json` and `--intent "<what this step is for>"` on every `revyl` call. On a non-zero exit, `device` and `app` commands may print the reason only on stderr, so read both.

## What invoking /proof authorizes, and what it never does

- **Reads, then writes two local files.** /proof reads finished sessions, reports, videos, logs and requests, and writes the page and the summary under `.verify/proof/<run-id>/`. Reading a finished session starts nothing and bills nothing.
- **A new session only through /verify.** When there's no finished run to prove, /proof runs /verify, which follows its own rules and bounds. /proof starts no session of its own.
- **Posts only on the person's word.** It hands back the two files. It comments on the pull request only when the person says so ("post it"), and it never makes a session public (`revyl session share` without `--private`, or `revyl session publish`) unless they ask for that too: a public link discloses the whole session report.
- **Never upgrades a verdict.** The page carries the run's verdict or a weaker one: a PASS whose checks can't be backed becomes INCONCLUSIVE; an INCONCLUSIVE stays INCONCLUSIVE whatever the screenshots look like. A run that only acted or took screenshots is never a PASS.
- **Redacts before anything leaves this machine.** Emails, tokens, keys, sign-in links, signed URLs and private preview hosts are masked in text, screenshots and the clip ([references/redaction.md](references/redaction.md)). A signed media link is never embedded or quoted: the media is inlined into the page instead.

## 1. Pick the run to prove

- **`/proof <session id>`:** that device session. A test execution id (from `revyl test run` or a workflow) works the same way. A cloud Mac's `computer_session_id` works with fewer kinds of evidence (no session video).
- **`/proof <pull request>`:** the change in that pull request; then find its run as below.
- **`/proof <run>`:** a revstack run by its id or folder (`.verify/<skill>/<run-id>/`).
- **`/proof` with no argument:** the current change. Read it: `git status`, `git diff`, and on a branch `git diff $(git merge-base HEAD origin/main)`, or the branch's open pull request. Write it down as `<base>..<head>` (short shas) or the pull request number. Then look for a finished revstack run of that change: in this conversation, then under `.verify/` (`.verify/chaos/`, `.verify/repro/`, `.verify/matrix/`, `.verify/perf/`, `.verify/explore/`, and /verify's own files in `.verify/`). A run counts only when it names this change's head commit, or a deploy or build that contains it.
- **No finished run:** run /verify on the change, following /verify's own instructions, and prove the run it produces. If /verify isn't installed beside /proof, stop: **Verdict: INCONCLUSIVE**: no finished run to prove; ask for a session id or a /verify run.

Collect from the run: its verdict line, its checks and their results, every session id (device and computer), test execution and exploration run it started, the commit, deploy sha or build it ran against, and any findings with how often each reproduced.

## 2. Collect the evidence

Work in `.verify/proof/<run-id>/` (run id `proof-<mmdd>-<4 hex>`). [references/collect.md](references/collect.md) has the commands per kind of run. For each session:

1. **The report:** `revyl device report --session-id <id> --json` (a test execution: `revyl run summary <task_id> --json`; a cloud Mac: `revyl computer report`). It gives the status, platform, device or browser, OS, build, each step with its type and result, each validation's `validation_result` and reasoning, and the session's `report_url`.
2. **One screenshot per check:** the screenshot the validator saw, from its action's `screenshot_reference`, resolved with `revyl agent evidence <reference> --json` and fetched right away to a file (its `download_url` lasts an hour). The run's own saved screenshots (`.verify/…`) count too when they're tied to a check.
3. **The clip:** `revyl session download <id> --include-full-video --no-clips` saves `video.mp4` and `timeline.json`; cut 5 to 20 seconds around the decisive moment with `ffmpeg`, using the step's `video_timestamp_start` and `video_timestamp_end`.
4. **Logs and requests that back a claim:** `revyl run logs <id> --id-kind session --json` for device or console logs, `revyl device report --session-id <id> --artifact network --download` where the platform captured network traffic, and any `revyl device requests` output the run saved. Keep only the lines a claim cites.

Give every piece an id (`E1`, `E2`, …) and write down where it came from: the session, the step id, and the command. A check, a finding or a sentence about the environment with no evidence id goes under "Not covered", with why.

## 3. Redact

Apply [references/redaction.md](references/redaction.md) to every text field, screenshot and the clip before building the page: mask emails, tokens, keys, sign-in links, signed URLs and private hosts in text, and box them out of images and the clip. Then run its leak check on the finished page and the summary. A page that fails the check doesn't leave this machine.

## 4. Build the page and the summary

[references/page.md](references/page.md) has the page's sections, the inlining script and the Markdown summary. In order:

1. **Verdict first:** the run's verdict line, one sentence, and the counts (checks passed, failed, inconclusive; findings by severity).
2. **The change:** `<base>..<head>` or the pull request, with its title.
3. **Environment and build:** platform, device or browser and OS, the build or URL kind (never a private host), and the commit or deploy sha the run confirmed, with the evidence for that confirmation.
4. **Each check:** the statement, its result (✓, ✗, or inconclusive with its reason), the screenshot, and one line on what it proves. Include the false control when the run had one; a control that came back true makes the whole run INCONCLUSIVE.
5. **Findings,** when the run had any: severity, what happened, the repro, how many times it reproduced (`N of M` runs), and its evidence.
6. **The clip,** with a caption saying what it shows and when.
7. **Not covered:** every check or claim without evidence, every probe that didn't run, and why.
8. **Sessions:** each session id with its `report_url` (signed-in Revyl members only), the CLI version, and when the run happened.

Images and the clip are inlined as data URIs, so the page is one file that opens offline and holds no media links.

## 5. Hand it back, and post only when asked

Hand back the page and the summary, with the verdict line in your reply. When the person says to post it, comment the summary on the pull request and attach the page where the host lets you. Images in a comment need a public URL: use `revyl session publish` only when the person agreed that the session becomes public, and say which session in the comment.

## More

- /verify proves a change works, /chaos tries to break a flow, and /proof packages what either of them found.
- `revyl <command> --help` documents every command and flag the CLI ships.
