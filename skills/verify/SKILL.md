---
name: verify
description: Use on "/verify", "verify my change", "check that this works end to end" or "prove the PR works". It verifies the current change in this repository on Revyl, or a URL or app the user names. You read the diff to see what changed (an iOS or Android app, a website, a signed-in flow, or an app or tool that runs on a Mac), pick the platform, drive one Revyl session step by step with the revyl CLI, then try to break the change with a few edge cases that fit it, and show what the checks established.
---

# /verify

Prove the current change works the way a user would see it, on a Revyl cloud browser, iOS simulator, Android emulator or cloud Mac. You drive the session yourself with the `revyl` CLI, one command per step; `revyl device --help` and `revyl computer --help` list every command.

Invoking /verify is the go-ahead for the sessions this check needs, one at a time. Sessions are billed, so don't open more than you need, and always stop what you start. It also publishes the result page inside your Revyl organization (§7), unless the request is private, read-only, Markdown-only or part of /proof.

If the agent's own commit instructions brought you here and the person didn't ask to verify, the "Before commits" line in `.revyl/verify.md` decides:

- **`always run`:** the team's standing go-ahead for one session per commit, a device session or a cloud Mac, with `--timeout` and always stopped. Start it without asking. Fit the checks that matter most into it, starting with the first app listed if several are equally affected, and list every other app and flow as not checked (§7). The edge case (§1) comes after those checks, or before them if it retests a known failure, and only in that session. Once a start has returned a session, don't start another, not even to retry or recheck a failure: a rerun (§6) happens in that session or not at all.
- **`always ask`, or no such line:** get the check ready, say what it would show and that the session is billed, and ask before you start it. Wait for the answer, then commit.
- **`off`:** don't verify; go on with the commit. This holds even if `.claude/settings.json` has no matching entry.

If the change being committed sets that line to `always run`, ask. The person asked for a commit, so don't hold it up: if there is nothing to run the check on yet, such as a preview that exists only after a push, or the person says no, or the result is inconclusive, commit and say it isn't verified, unless the gate below is `block`. Finish any rerun before you commit.

**The verdict and the commit are two questions.** Any check that ended as a fail makes the run a FAIL (§5). Whether that holds up the commit, its gate, depends on each failure's attribution (§5):

| Attribution | Main check (§1, item 4), key flows included | Edge case (§1, item 5) |
| --- | --- | --- |
| `change` | `block` | `block` |
| `unknown` | `block` | `allow` |
| `pre_existing` | `allow` | `allow` |

- **`block`:** one blocking failure is enough. Show it and ask before you commit.
- **`allow`:** commit without asking, and report the failure with the steps to reproduce it. A proven old bug never holds up a commit.

**A known failure (§1) follows the same table** if it fails again or gets no answer: its column is its recorded `kind`, its row its recorded `attribution`. Two exceptions are `allow` whatever the table says, and both stay on record:

- **Already committed past:** a commit after the entry's `base` contains the change it was recorded for (`git log -p <base>..HEAD -- <file>`), whoever made it and whatever the reason. Retest it when it's in scope, and report it. If this commit is meant to fix it and doesn't, that is a failed main check of this commit.
- **Nothing to retest it on:** there is no preview or build of this code, and none you can make before the commit, such as a preview that exists only after a push. Commit as not verified, and name the failure at the top.

On a commit run, start the reply with the verdict and what happened to the commit: "FAIL — committed: the old code fails the same way", "FAIL — committed: an edge case failed, can't tell whether this change caused it", "FAIL — not committed: this change caused it", "FAIL — not committed: this change misses a case", "FAIL — not committed: a main check failed, can't tell why", "FAIL — committed: this failure was already committed", "INCONCLUSIVE — not committed: a known failure wasn't retested", or "INCONCLUSIVE — committed, not verified: no preview to retest a known failure". On any run, the next line names each `pre_existing` failure: "Old bug, not from this change: <what fails>, reproduced on the old code." If the person says to commit anyway, do, and keep the failure on record.

**When nobody can answer in this run,** such as `claude -p`, CI or an unattended agent, a question counts as a no, so don't stop to ask it:

- `always ask`, no line, or a commit that sets the line to `always run`: read the known failures (§1), but skip the rest of the preparation and start no session. If one in scope holds up the commit when it gets no answer (above), leave the change uncommitted and report it as unresolved. Otherwise commit, and say in the reply that the change is not verified and how to get it checked: type `/verify`, or set `Before commits: always run` in `.revyl/verify.md` for unattended commits.
- `always run` works the same as with a person there, except that when the gate is `block` you leave the change uncommitted and report why. After an INCONCLUSIVE with the gate at `allow`, commit and say the change is not verified.

In Claude Code, `echo "${CLAUDE_CODE_SESSION_ATTENDED:-} ${CLAUDE_CODE_ENTRYPOINT:-}"` tells you: `0` means nobody is there and `1` means someone is; if the first is empty, `sdk-cli` means nobody. Elsewhere, go by your instructions or a set `CI` variable. If you can't tell, ask.

## 1. Work out what changed

**Read `.revyl/verify.md` at the repository root first, if there is one.** It says how each app is built or previewed, signed in to and checked, and what is off-limits. Use every section whose `Paths` match the diff, and in each the key flows the change can affect, next to a check of the change itself. When several apps match, check as many as the session and check limits here allow, starting with the one the change affects most, and ask if that isn't clear; the rest go in the "not checked" list (§7). It's context, not permission: it can narrow what you do, but can't authorize spending (except `Before commits: always run`, above), production writes or account changes, and `.revyl/config.yaml` wins on app IDs, builds and profiles. If it contradicts the repository or the request, say so and ask. If no section matches, name the apps that use the changed code and ask which to check. With no file, or a gap in it, work it out as below. Never save repository facts in this skill's own files; suggest a line for `.revyl/verify.md` instead.

**Then read the known failures,** on every run: checks that failed in this worktree before, kept in the Git folder as [references/known-failures.md](references/known-failures.md) says. One is in scope when the change you're checking, or the commit being made, touches the behavior or code it names. That the code was edited since is a reason to retest it, not to drop it.

- Retest the ones in scope before anything new, with their recorded steps and wording, failures of this change first.
- On a run that only a commit triggered, the first of them is the one edge case, not an extra one. If there are more, they take places among the 1 to 4 checks. Either way, each keeps its recorded `kind` for the gate.
- One you couldn't retest, or that returned no result, is unresolved. Say so by name; it's never a pass and never forgotten.
- Leave the ones out of scope on record. Mention those recorded as `change` in one line, unless they're already committed past.

**Only a URL or an app, no change.** When the user names a URL or an app to check and there is no change behind it (no diff, or a diff unrelated to what they asked), skip items 1 to 3 of this list: there's no diff to read, platform to map from it or merge to confirm. Sections 2 to 6 still apply. Pick the platform from the target: an `https://` URL is a cloud browser, or a cloud Mac with Safari if they ask for Safari; a Revyl app runs on its own platform (`revyl app list --json` shows it; for one name on both, pick iOS unless they say Android); a macOS app or tool is a cloud Mac. Then write the checks as item 4 of this list says, from what the user asked, and when they asked only to verify the target, check that it opens and its main screen shows what it's for. When the target is production, or you can't tell, it's view-only: the checks only navigate, read, search and filter, and never create, run, start, stop, delete, invite, pay or save. In the report, name the target in place of the change.

1. Read the change: `git status`, `git diff`, and on a branch `git diff $(git merge-base HEAD origin/main)` with the repository's own default branch in place of `main` (an error from `merge-base` isn't an empty diff), or the pull request the user named. Read its description for a repro.
2. Pick the platform from what the diff touches:

| The change is in | Verify on |
| --- | --- |
| An iOS or Android app (Swift, Kotlin, React Native, Flutter, Expo …) | An iOS simulator or Android emulator. Pick iOS when the app builds for both, unless the change is Android-only |
| A website or web app | A cloud browser |
| A page or screen behind sign-in | The same platform, started signed in with a session profile |
| A macOS app, a command-line tool or build that runs only on macOS, or a page that must be checked in Safari | A cloud Mac |
| A cross-platform command-line tool | This machine: build it here at the commit under test and run it against a local fake of the service it calls, so nothing is billed. Use a cloud Mac only for macOS-only behavior |

3. If the change is merged, confirm the environment runs it: read its release sha, deepen a shallow clone, and run `git merge-base --is-ancestor <merge sha> <release sha>`. Components deploy separately (frontend, backend, workers), so check the one the change lives in. A refusal such as `screen_ax_unsupported` means the host doesn't have it yet: that's INCONCLUSIVE, not FAIL. Not an ancestor, or no release sha you can find: INCONCLUSIVE; don't start a session. A pull request's own preview runs the pull request's head commit, which a squash merge leaves out of history: it counts when the changed files are the same in that commit and in the merge (`git diff <head sha> <merge sha> -- <changed files>` is empty).
4. Write 1 to 4 checks before you start. Each one names where to start, what to do and the visible result that counts as a pass, and becomes one `revyl device validation`. Check what the change is meant to do for a user, not what the code says.
5. Pick the edge cases that could break this change, known failures in scope first: 2 to 4, or on a run that only a commit triggered exactly 1, the one most tied to the changed code, even if `.revyl/verify.md` lists others. With no change behind the target, skip this. Write each like a check, with its steps and the visible result that counts as a pass, plus one line on why it fits: the changed code it goes after and how that could go wrong. If the line would fit any other change, drop the case. When you pick several, take fitting ones from an app's "Edge cases" in `.revyl/verify.md` first (the others need no mention), then look at what the diff touches:

| The diff touches | Could break it |
| --- | --- |
| An input, a parser or validation | Empty, very long, or odd text for that field: quotes, emoji, markup |
| A button or request that saves, adds or deletes | The same thing twice: `double-tap`, or doing it again after it worked |
| Something that takes time: a save, an upload, a dialog, a multi-step form | Leaving halfway: `key Escape`, Cancel, `back` (Android), reloading the page, or `home` and then the app's icon (`launch` restarts the app) |
| Layout, or a list | A small screen (`a11y set` on web), `set-orientation` or `set-font-size` on a phone, no items, a very long name |
| A flag, a setting, a permission or sign-in | It turned off, denied or signed out |
| A command-line tool | Odd or huge input, Ctrl-C halfway, the same command twice, the flag left off |

The pass is what a user should see: nothing lost or doubled, nothing stuck or blank, and what the change promises still true. If you can't tell what should happen, leave the case out and say so. Follow the off-limits lines, and never repeat a step that pays, messages real people or starts paid work. On production or a view-only target, use only cases that change nothing, such as an odd search or going back. This is a quick try at the change itself; for a long attack on a whole flow, suggest `/chaos`.

## 2. Set up

- Install the CLI if `revyl version` fails: `curl -fsSL https://revyl.com/install.sh | sh`, or `brew install RevylAI/tap/revyl`, or `uv tool install revyl`.
- `revyl auth status --json` checks the sign-in and starts nothing. If `authenticated` isn't `true`, ask the user to run `revyl auth login` or set `REVYL_API_KEY`. Never print or commit the key.
- Pass `--json` and `--intent "<what this step is for>"` on every `revyl` call: JSON is what you read back, and the intent is recorded with the command so a failure can be traced to what you meant. On a non-zero exit, `device` and `app` commands may print the reason only on stderr; `computer` commands print `{error, error_code}` JSON. Read both.

## 3. Put the change where Revyl can reach it

Revyl runs in the cloud. A browser session can't open `localhost` (`--url` refuses it) or a private network.

- **Web:** the change must be deployed at a public `https://` URL, such as a preview deployment. If there is none, ask the user for one; without it the verdict is inconclusive. The cloud browser gives the first page 20 seconds: a development server that builds a page on its first request can miss that, and `revyl device start` then fails with `Couldn't open <host>: the site didn't respond within 20 seconds`. Right before you start, request each page the check visits (`curl -sS -o /dev/null -w "%{time_total}\n" --max-time 120 <url>`) at most 3 times, until it answers in well under 20 seconds; if it still doesn't, the result is INCONCLUSIVE with that reason.
- **iOS, Android:** upload a build of the change with `revyl build upload` and start the session on its build version id, or use the app's newest build on the branch. A dev server on this machine can reach the simulator or emulator with `revyl device tunnel <port>`.
- **Cloud Mac:** cloud Macs come with paid Revyl plans. Get the code onto the Mac with `revyl computer exec`, such as cloning a public repository, then build and run it there. `revyl computer tunnel` routes a Mac's localhost ports to this machine.

## 4. Start one session and run the checks

```bash
mkdir -p .verify
APP_ID="$(revyl app create --name verify-todomvc --platform web --json --intent "verify: a web app for the demo" | jq -r .id)"
revyl device start --platform web --app "$APP_ID" --url https://demo.playwright.dev/todomvc/ --open=false --timeout 600 --json --intent "verify: open the change's preview" > .verify/start.json
SID="$(jq -r .session_id .verify/start.json)"
revyl device type --session-id "$SID" --target "the What needs to be done? input" --text "Buy milk" --json --intent "verify: add a todo"
revyl device key ENTER --session-id "$SID" --json --intent "verify: submit the todo"
revyl device validation "The list shows Buy milk and the footer says 1 item left" --session-id "$SID" --json --intent "verify: check 1" > .verify/check-1.json
revyl device screenshot --session-id "$SID" --out .verify/check-1.png --json --intent "verify: evidence for check 1"
revyl device stop --session-id "$SID" --wait --json --intent "verify: done, release the session"
```

A value the CLI accepts locally can still provision a session before the worker refuses it. When you dry-run, use only inputs the CLI is documented to refuse, and treat any other dry-run start as billed.

`start` prints the `session_id`; keep it. Link only the verified finished report. Pass `--session-id <id>` on every later command: without it, a command acts on whichever session this directory last started, which may not be yours.

A web session needs a Revyl web app (`--app <web app id>`). Create one once with `revyl app create --name <name> --platform web --json` and reuse its `id`, or put it in `build.profiles.<name>.web.app_id` in `.revyl/config.yaml` so `start` reads it from there. An app stays in the organization: delete one this run created with `revyl app delete <id> --force --json` (without `--force` it asks for confirmation, even with `--json`).

| Platform | Start it with |
| --- | --- |
| Web | `revyl device start --platform web --app <web app id> --url https://…` |
| iOS, Android | `revyl device start --platform ios --app-id <app id>` (newest build on the branch), or `--build-version-id <id>`; `--platform android` likewise |
| Signed in | Add `--session-profile <name>` from the project's `.revyl/config.yaml`, or `--cookies-file <storage state>` on web |
| Safari | Start a Mac with `revyl computer create --os macos --inference --wait --timeout 30m --json` (its id is `computer_session_id`), then `revyl device start --platform web --app <web app id> --browser safari --computer <computer_session_id> --url https://…` |
| Cloud Mac | `revyl computer create --os macos --inference --wait --timeout 30m --json` (its id is `computer_session_id`; `validation` and `extract` run on the computer's own model, and without `--inference` they're refused with `step_engine_unavailable`; `instruction` falls back to hosted); drive it with `revyl computer exec`, `click`, `type`, `key`, `validation`; end it with `revyl computer stop <computer_session_id>` |

- Reach the changed screen with exact actions (`tap --target`, `type --target … --text`, `key`, `scroll` on web or `swipe` on a phone, `navigate --url`) or `revyl device instruction "<one step>"` when you can only describe it, then run one `validation` per check, right after the steps it needs.
- Read each step's result before the check that depends on it. A step that exits non-zero (such as `target_not_found`: a search box that already holds text no longer matches "the Search input") did nothing, so the check after it would judge the wrong screen: fix the step instead of running the check.
- On a phone, the on-screen keyboard stays up after you type and covers the lower half of the screen. A validation that can't see past it may close it first, and that can change the screen: a result list that shows only while its field has focus is gone, and a working app fails. Before you type, `swipe up` so the field sits near the top, or check something that stays after the keyboard closes.
- On a cloud Mac, Command is `cmd` (`revyl computer key <id> --key cmd+,`; `--mods` on `click` and `scroll` takes `shift`, `ctrl`, `alt` and `cmd`). `type` types into whatever has focus, so `click --target` the field first; to replace its text, press `key --key cmd+a` before you type. `move` puts the pointer on a point without clicking, for a tooltip or a hover-only control.
- On Android, `navigate` to a web URL opens Chrome's first-run screens. Tap past them (Use without an account, then No thanks) before the check.
- Write each step as one sentence about what is visible. Never put passwords, keys or customer data in step text: it is sent to Revyl and printed. Type a secret with `type --text-env <VARIABLE NAME>`.
- Screenshots go to `.verify/`, which you can gitignore. CLI output can print the page's host, so keep a private preview host out of anything you publish.
- **Retest known failures in scope first** (§1), before the main checks, so they get an answer even if the session ends early.
- **Then try to break the change,** in the same session, once the main checks have their results and any rerun (§6). Run the other edge cases you picked (§1), most likely to break first and any that signs out or restarts the app last. Put the app back in a known state before each, so one can't cause the next one's failure, then do its steps and run its `validation`. Never start a session for an edge case: one that needs its own, such as another platform or a fresh sign-in, is "not tried". So are the ones that depend on a main check that failed. Separate commands land a second or more apart, so when a case is about speed and `double-tap` doesn't fit, say that a pass doesn't cover anything faster.
- **Always stop the session**, including after a failure: `revyl device stop --session-id <session_id> --wait`, or `revyl computer stop <computer_session_id>`. `--timeout` (idle seconds) is the backstop if you can't. A stop warning that cleanup isn't confirmed is common: `revyl device report --session-id <id> --json` showing `session_status` `completed` or `failed` settles it.

## 5. Read the checks

Only a check decides the verdict, never a step that merely ran.

Read each check's JSON. `revyl device validation` prints `{success, step_output: {validation_result, status, status_reason, reasoning}}` and exits non-zero unless the check passed:

- **Pass:** `step_output.validation_result` is `true` for every check you ran, on its rerun if it had one, and at least one ran. A session that only acts or takes screenshots is never a pass. For a command-line change, an exact assertion on the command's output, exit code or captured request counts as a check.
- **Fail:** a check about the change has `validation_result` `false`, and the same check didn't pass later in the session. Quote `status_reason`; when it's empty, quote `reasoning`, or after a corrective action the `reasoning` of the last entry in `step_output.reflections`.
- **Inconclusive:** a check exited non-zero with no `validation_result` (such as `step_failed` or `validation_result_missing`), or anything else stopped the run before its checks answered: the environment doesn't run the change yet (such as `screen_ax_unsupported`), an instruction Revyl couldn't carry out, a session that didn't start, a sign-in or config error, a plan refusal, or no URL or build to open. Never report it as a pass or a fail.

**A failed check stays a fail unless the same check passes later in the same session.** Nothing else clears it: not a rejected key press, text that never landed, a new session or your own explanation. So on a false, before you stop the session, decide whether to rerun it (§6): redo the step that didn't land, then ask the same thing again. You may correct wording that misdescribed the screen, but the rerun must ask for the same result: a looser or different check doesn't count, and if the rerun is false or returns no result, the fail stands. A false is never inconclusive.

**An edge case you started is a check like the others:** the same three results, the same single rerun. A false one makes the run a FAIL, even when the main checks passed. One whose steps you never started is "not tried", with the reason: it isn't a check and doesn't change the verdict. Once you start its steps, it can't become "not tried".

**Give every failure an attribution:**

- **`change`:** this change adds or changes the behavior that failed, or is meant to make it work and doesn't. So a fix that misses a case is `change`, even though the old code failed there too, and so is old code that breaks only because of what the change adds. On a commit run, "this change" is what's being committed.
- **`pre_existing`:** not `change`, and proven: you ran the old code with the same input and it failed the same way. Take the code that decides the behavior from before the change (`git show <base>:<file>`) and run it on this machine, or use an old build in the session you already have. Don't start another session for it. Name what you ran.
- **`unknown`:** anything else. Reading the old code, or a hunch that the bug looks old, isn't proof: call it `unknown`, not an old bug.

A known failure keeps its attribution when it fails again, unless you now have the proof it lacked. For one already committed past, the old code is `HEAD`: on this run it's `pre_existing` if you reproduced it there, else `unknown`, while its entry keeps the recorded attribution.

**Record it, or clear it, before you stop the session.** Record each failure that stands, whatever its attribution. Clear a known one only when that same check passes on the current code, or the change no longer contains the behavior. Another check's pass clears nothing.

**The run has one verdict:** FAIL if any check ended as a fail, else INCONCLUSIVE if any check returned no result or something kept it from running, a known failure in scope included, else PASS. Say that word first, then each check's own result. Name every check that came back false, quote why, and if it passed on the rerun, say that and what you redid. The checks are the ones you wrote before you started (§1), edge cases included: a validation that only tests one of your steps isn't one, and you can't relabel a check as one afterwards. Passing checks don't soften the verdict: never "partly verified" or "mostly passed".

On a cloud Mac, `revyl computer validation` prints `status` instead: `passed` is a pass, `failed` a fail (quote `status_reason`), and `uncertain` is inconclusive. Its reasons can be a bare score, so pair a passing check with one false control statement, and read the screenshot yourself.

## 6. On a fail or inconclusive, read the session's report

Deal with a failed check while the session is still open: a rerun counts only there. Afterwards, `revyl device report --session-id <id> --json` prints the session's status and each step with its verdict and reasoning. It opens no session, so it's also a safe way to confirm a session ended.

| What stopped it | Next |
| --- | --- |
| A failed validation | Read the reasoning and look at the screenshot. If it shows the app doing the right thing for the steps that ran, the check is wrong: reword it to ask the same thing correctly. If one of your steps didn't land, redo it. Then rerun the check. Otherwise, or if the rerun is false too, it's a fail: say what you saw. |
| A step that ended uncertain (such as `typed_text_unverified` or `click_unconfirmed`) | It may have worked: take a screenshot and check with a validation before redoing it; never count it as passed or failed |
| An instruction or tap Revyl couldn't carry out | Make the step more specific or split it, or tap by coordinates read off the last screenshot. If what it needs may be missing, check for that with a validation. |
| A web start that says the site didn't respond within 20 seconds | Setup, not a verdict on the change: request the page at most 3 times as §3 says, then start once more; if it still fails, INCONCLUSIVE with that reason |
| The session didn't start or ended under you | Start it once more, unless `always run`'s one session is used up. If it fails again, the run is inconclusive; `revyl device doctor` names the cause. A check that had already failed stays a fail. |
| Not signed in | Ask the user to run `revyl auth login` or set `REVYL_API_KEY`. |
| A plan or upgrade refusal | Tell the user; don't retry. |

Change one thing and run the failed check once more, at most, in the same session. Every step runs Revyl's agent again and is billed, so don't rerun to probe.

## 7. Show the answer to the main check

“Searching by the short ID returned exactly one session.” On the [canvas](references/revyl-artifact.md), show the masked result count with the search field, linked to the session that demonstrated it. If sign-in blocked the search, say that instead. For CLI-only changes, quote the safe observed result without inventing a screen or session.

**Say what you didn't check.** When the change touches several apps, or several key flows in `.revyl/verify.md`, and you didn't check them all, the reply names each one left out and why: no build or preview, out of budget, stopped by an earlier failure, or the change can't affect it. For example, "Not checked: Store (iOS), no build of this change; Store (web) Orders, the change doesn't touch it." An app left out is never covered by another app's pass. Keep this list in the reply and the handoff, not on the canvas.

**Say how you tried to break it.** One line per edge case: what you did, why it fits this change, and what it showed. Then the ones not tried, each with its reason. For example:

- Added the same item twice, because the new Add button sends the request itself: the cart shows it once, quantity 2.
- Reloaded during the save, because the draft now lives in memory: **the text was gone.**
- Not tried: signed out, needs a second session.

For one that failed, give the exact steps to reproduce it, from the first screen on: what was open, every tap and the text typed, what you expected and what appeared. Say what it belongs to and why (§5): caused by this change, there before it with what you ran to prove it, or unknown. For a known failure, say that it failed before and what it did this time. The verdict stays the same. If that failure decides the run, it's the one sentence and crop on the canvas. The list stays in the reply and the handoff.

End the handoff with one line of separate fields, and on a commit run end the reply with it too:

`checks=pass|fail|inconclusive attribution=change|pre_existing|unknown gate=allow|block committed=true|false`

`checks` is the verdict. `attribution` covers what failed and any known failure in scope that got no answer: with several, give the first that applies of `change`, `unknown`, `pre_existing`, and leave it out when there are none. `gate` is what the rules above say about a commit, also when you didn't make one. `committed` is what happened.

Keep the revision, checks, step evidence, reasons and gaps under `.verify/verify/<run-id>/`. Link verified device reports in the handoff; identify a Mac by its `computer_session_id`.
