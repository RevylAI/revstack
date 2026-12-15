---
name: artifact
description: Use on "/artifact", "/artifact <session id or run folder>", "turn this run into a Revyl page", "make one result page from these runs" or "distill the last /stress and /prove runs". It distills one or more finished runs (revstack run folders, Revyl device sessions, test or workflow runs) into one concise Revyl result with the overall verdict, the most useful screenshots, the limitations, and the authenticated session report links, using the revyl CLI to read what already ran. It never reruns a test or starts a session, never upgrades a verdict, and publishes only inside the person's Revyl organization, or writes a local HTML file instead.
---

# /artifact

Take runs that already happened and hand back one page a reviewer can trust without rerunning anything: the verdict, the screens that prove it, what wasn't covered, and a link to each session's own report in Revyl.

Pass `--json` and `--intent "<what this step is for>"` on every `revyl` call.

## What invoking /artifact authorizes, and what it never does

- **Reads only, then one page.** It reads finished runs with the CLI and the files they saved. It never starts a device or computer session, never runs or reruns a test or workflow, and never cancels or changes a run.
- **Publishes inside the person's organization, and nowhere else.** Invoking /artifact is the go-ahead to publish one page as a Revyl artifact, which only members of the organization the CLI is signed in to can open. `/artifact local`, or "don't publish", writes the local HTML file only. It never makes a session public (`revyl session share` without `--private`, `revyl session publish`), never creates share links, and never posts the page anywhere.
- **One page, not one more.** When the only source already has a published page, hand back that page's link instead of making another. Several sources get one new page; their own pages stay as they are.
- **Never upgrades a verdict.** Each source's verdict reaches the page as it was or weaker.

## 1. Gather the sources

Take what the person named, or else the runs finished earlier in this conversation. For each source, write down its skill, verdict, sessions and evidence:

| Source | Read it with |
| --- | --- |
| A revstack run folder (`.verify/<skill>/<run-id>/`) | Its `verdict.md` and `sessions.txt` when present, its saved JSON and screenshots, and an `artifact_id` in `artifact/manifest.json` if it published a page |
| A verdict block in this conversation | The block as written, plus each session id it names |
| A device session id | `revyl device report --session-id <id> --json` |
| A test run's task id | `revyl test report <task id> --json` (or `revyl run summary <task id> --json`) |
| A workflow run | `revyl workflow report <task id> --json` |

[references/sources.md](references/sources.md) has the fields to read from each and how to fetch a validation step's screenshot.

- **The verdict comes from the source.** A skill's verdict block is used as it is. A bare session or test run with no verdict gets one from its own checks: PASS when it ran at least one validation and every one passed, FAIL when one came out false, INCONCLUSIVE otherwise (a session that only acted is never a PASS). Say that it was derived.
- **A source that can't be read** (a report that won't load, a folder with no verdict and no session) is listed under Not covered and makes the overall verdict INCONCLUSIVE. Never guess what it showed.
- **Sessions must have ended.** A session still running is reported as running and the page waits or says so; /artifact never stops it.

## 2. Decide the overall verdict

- **One source:** its verdict.
- **Several:** FAIL when any source FAILs on the thing under review, PASS only when every source PASSes, INCONCLUSIVE otherwise. /repro's REPRODUCED counts as FAIL when the bug is what's under review, NOT REPRODUCED as PASS only when the source says the fix was checked.

## 3. Build the page

Build it by [references/revyl-artifact.md](references/revyl-artifact.md), under `.verify/artifact/<run-id>/` (`$OUT`). What /artifact adds:

- **Make one comparison, not a gallery per run.** Lead with the decisive state or a matched pair of masked crops. Use each session's report as the destination of its evidence card. Give the other sessions short descriptive links in the disclosure. Deduplicate sessions reused by several skills.
- **Keep the uncertainty beside the claim.** Separate a blocked attempt from a product failure, an improvement from its remeasure, and a deployed revision from an exercised flow. Keep the most important untested behavior visible.
- **Scope the details.** Group every source verdict, finding and pass row with its evidence. Use the shared reviewed steps query per session for native counts and checks, even with inline CLI crops. Distinguish passes from validations; never add a reused baseline twice. If a pick isn't safe, use a masked snapshot instead.

Then the leak check. A source folder can hold an earlier page or a private host: check everything you copy from it.

## 4. Hand it back

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <what the sources checked, one sentence>
- Change or flow: <each source's change or flow, and its commit, deploy or build>
- Session: <each session's report link (`report_url`), one per session>
- Checked: <each source's verdict line, ✓ or ✗>
- Not covered: <every gap, and every source that couldn't be read>
Page: <artifact link> (your Revyl organization) | <path> (local: <reason>)
```

The reply and page point to the same authenticated reports; keep links in the reply even on a host without frame navigation. Say who can open the page.

## More

- Every revstack skill can hand back its own page; /artifact is for runs that didn't, or for several runs on one page. /proof plans and runs skills for a change and builds its own page, so its runs don't need /artifact.
- `revyl artifact --help` documents publishing, `revyl device report --help` the session report.
