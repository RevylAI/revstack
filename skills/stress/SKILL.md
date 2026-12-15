---
name: stress
description: Use on "/stress <flow> on <environment>", "stress the checkout flow on staging", "run sign-up 20 times in a row" or "does <flow> hold up when it repeats". It checks the resilience of one flow the person names on a non-production environment they name, by running the same flow a bounded number of times in a row on one Revyl session with the revyl CLI and checking after every pass that it still works, writes exactly once, leaks nothing and doesn't slow down or grow. It never targets production, never runs passes in parallel and never generates load. It ends with one verdict, the session link and a table of every pass.
---

# /stress

Run one flow again and again, the same way each time, and find what gives way only on repetition: the tenth save that duplicates, the list that keeps growing, the screen that gets slower, the memory that never comes back. /chaos varies the interruption (double clicks, reloads, closed tabs); /stress keeps the flow fixed and varies only how many times it has run.

Pass `--json` and `--intent "<what this step is for>"` on every `revyl` call, and `--session-id <id>` on every call after `start`, `stop` included. On a non-zero exit, `device` and `app` commands may print the reason only on stderr, so read both.

## What invoking /stress authorizes, and what it never does

- **Only the flow and environment the person named.** The ask must name one flow and one non-production environment (a preview, dev or staging). When either is missing or unclear, ask, and start nothing.
- **Never production.** Repetition on production is load and writes on real data. A production target is refused before any session: INCONCLUSIVE, with that reason.
- **Bounded repetition, one at a time.** By default 10 passes, at most 25, in one session, one pass after another with a 2-second pause between them, never in parallel and never from several sessions. The whole run stays under 20 minutes. More passes or minutes need the person's word.
- **No paid work beyond a stated budget.** A flow that starts paid work (a test run, a build, a message, a payment, an exploration) is stressed only when the person gave a budget that covers every pass. Otherwise it runs once and the report says so.
- **Its own data only.** Every record a pass creates carries the pass's prefix (`stress-<run-id>-<pass>-`); the run deletes all of them before it reports.
- **Publishes its result page inside the person's organization,** and nothing else.

## 1. Pin the flow, the environment, the invariants and the bounds

1. **Flow:** 2 to 8 steps, from the person's words or a saved test (`revyl test inspect <test-id> --json`), ending in a `revyl device validation` that proves the pass did the flow.
2. **Environment:** confirm it isn't production and that it runs what the person expects: read its release sha or build id and write it down. A web session needs a web app (`--app`); create one with the run's prefix and delete it at the end when the origin is private.
3. **Invariants,** checked after every pass:
   - **Works:** the end validation passes.
   - **Exactly once:** the server shows one new record for the pass's prefix, counted by ids through the app's API or the run's own records, never by time.
   - **No errors:** no new request with a `status_code` of 500 or above in `revyl device requests --no-follow --json` (iOS, Android, web).
   - **Doesn't slow down:** the pass's wall-clock time, from the timestamps the script saves.
   - **Doesn't grow (iOS, Android):** RSS from `revyl device perf --no-follow --json` after each pass.
4. **Thresholds:** the person's, or these: a slowdown fails when the median of the last 3 passes is both 50% and 2 s over the median of the first 3; growth fails when RSS rises in every one of the last 5 passes and ends 25% and 50 MiB above pass 1.
5. **Bounds:** passes, pause, session `--timeout`, outer limit, and the paid-work budget if any. Print them with the flow and invariants before the session starts.

## 2. Dry-run, then run the passes

- **Dry-run for free.** Check every command and flag against `revyl device <command> --help` and the device against `revyl device targets --json`. Don't dry-run with `revyl device start`: it can bill.
- **Run the loop** in [references/loop-script.md](references/loop-script.md): one session, pass 1 as the baseline, every pass's JSON saved under `.verify/stress/<run-id>/` (`$OUT`), cleanup and the stop in an `EXIT` trap, under `timeout -s TERM 20m`.
- **Read every pass before the next one.** A step that exits non-zero did nothing, so the pass is inconclusive, not a finding. A step that ended `uncertain` may have worked: check it with a validation, never count it either way.

**Stop early** when:

- pass 1 fails: the flow is broken, not stressed; INCONCLUSIVE.
- a pass writes twice, loses data, or starts paid work past the budget: that's the finding; stop, cancel any paid work (`revyl test cancel`, `revyl workflow cancel`) and report.
- 3 passes in a row are inconclusive: the harness, not the flow; INCONCLUSIVE.
- the session ends under you or the outer limit hits.

## 3. Judge, clean up and report

Mark each pass **ok**, **finding** (an invariant broke: quote the validation's `status_reason` or the server's records) or **inconclusive** (the pass couldn't run as written). Report a failure as a rate, such as "pass 7 and 12 of 15 wrote two rows", and a trend with its first and last medians.

- **FAIL:** any pass broke "works", "exactly once" or "no errors" while pass 1 held, or a slowdown or growth crossed its threshold.
- **PASS:** pass 1 held, at least 80% of the planned passes ran, and every pass that ran held every invariant.
- **INCONCLUSIVE:** pass 1 failed, fewer than 80% of passes ran, the target was production, or the person's authorization didn't cover the flow.

Before the report, confirm every prefixed record is deleted, any web app the run created is deleted, and the session ended: `revyl device report --session-id <id> --json` shows `session_status` `completed` or `failed`.

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <flow> over <n> passes on <environment>
- Change or flow: <the flow>, <environment>, <release sha or build id>
- Session: <the session link (`viewer_url`)>
- Checked: <each invariant, ✓ or ✗ with the passes that broke it>
- Not covered: <invariants not measured on this platform, passes not run, and why>
```

Under it, one row per pass: number, seconds, RSS, new records, error requests, end validation, ok or finding. Save the block as `$OUT/verdict.md` and the session id as `$OUT/sessions.txt`, so /artifact can distill this run later without rerunning it. Then hand back the result page by [references/revyl-artifact.md](references/revyl-artifact.md): it leads with the screen of the first pass that broke an invariant, captioned with the pass and what broke (`✗ Pass 7 · two rows from one save`), then pass 1 and the last pass side by side; when blocked, show the blocker and say which passes were inconclusive; only for a clean run use pass 1 and the last pass with `No findings in <n> passes.` The per-pass table goes in the `<details>`.

## More

- /chaos: varied interruptions of one flow. /perf: one build's cost against a baseline. /stress: the same flow, repeated.
- A check that must repeat unattended belongs in a saved Revyl test run by `revyl test run` or `revyl workflow run` on its own schedule, not in a longer /stress.
