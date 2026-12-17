---
name: proof
description: Use on "/proof", "prove my change", "prove this PR", "proof for this PR", "/proof quick" or "/proof --only verify,chaos". The top-level prove-my-change command. It reads the current change (the branch's diff or its pull request), plans which revstack skills it needs (/verify always; /chaos, /repro, /matrix, /perf or /explore when the diff calls for them), states the plan and a device-minute budget before anything billed, runs each skill by its own instructions one session at a time (reusing finished runs of the same change), and publishes one proof page as a Revyl artifact in the person's organization (or a self-contained HTML file when the CLI or backend can't) and separately returns supporting checks, gaps, session reports and a short Markdown summary for the pull request. Everything is collected with the revyl CLI and redacted, and it never overstates the evidence.
---

# /proof

One command to prove a change. /proof reads the diff, decides which revstack skills the change needs, runs them within a budget it states up front, and publishes one frame showing the decisive evidence. The handoff says what was checked, what was not and why.

/proof plans, budgets, collects and builds the page. The checking itself is done by each skill, by its own instructions. Pass `--json` and `--intent "<what this step is for>"` on every `revyl` call. On a non-zero exit, `device` and `app` commands may print the reason only on stderr, so read both.

## What invoking /proof authorizes, and what it never does

- **The sessions in the stated plan, and no more.** Invoking /proof is the go-ahead for the plan it prints: by default at most 3 skills and 45 device-minutes, one session at a time, each skill within its own bounds. A bigger plan, a fourth skill, or more minutes needs the person's word first. Reading finished sessions starts nothing and bills nothing.
- **Each skill keeps its own rules.** A skill /proof runs follows its own SKILL.md, including what it authorizes and never does (production stays view-only, test data carries the run's prefix and is deleted). /proof never copies a skill's method or loosens it.
- **Publishes inside the person's organization, and posts only on their word.** It publishes the page as a Revyl artifact, which only members of the person's Revyl organization can open, and hands back its link and the summary. It comments on the pull request only when the person says so ("post it"), and it never makes a session public (`revyl session share` without `--private`, or `revyl session publish`) unless they ask for that too: a public link discloses the whole session report.
- **Preserve uncertainty.** Never strengthen a skill’s conclusion; an INCONCLUSIVE stays INCONCLUSIVE whatever the screenshots look like. A run that only acted or took screenshots is never a PASS.
- **Redacts before anything leaves this machine.** Emails, tokens, keys, sign-in links, signed URLs and private preview hosts are masked in text, screenshots and clips ([references/redaction.md](references/redaction.md)). A signed media link is never embedded, quoted or captured into a page.

## 1. Read the change

- **`/proof`, `/proof quick`, `/proof --only …`:** the current change. Read it: `git status`, `git diff`, and on a branch `git diff $(git merge-base HEAD origin/main)`, or the branch's open pull request. Read the description and any linked issue: a "fixes <bug>" claim matters for the plan. Write the change down as `<base>..<head>` (short shas) or the pull request number.
- **`/proof <pull request>`:** that pull request's change.
- **`/proof <session id | run>`:** prove that one finished session or revstack run (`.verify/<skill>/<run-id>/`) as it stands: plan nothing, run nothing, and build the page from it with a single source in the handoff.

If the diff touches nothing a user can reach (only docs, tests, CI or infrastructure), stop before any session: explain why the diff has nothing to check on a device.

## 2. Plan, and state the budget before anything billed

[references/plan.md](references/plan.md) has the signals for each skill, the reuse rules, the minute estimates and an example plan. In short:

| Skill | When |
| --- | --- |
| /verify | Always |
| /chaos | The change touches a flow that writes records, handles sign-in, permissions, money or paid work, or has concurrency (double submits, tabs, retries, background jobs) |
| /repro | The pull request or its issue claims to fix a bug: show the bug is gone on this build, and still present on the base when that's cheap |
| /matrix | Mobile UI or layout changes |
| /perf | Mobile build, startup or dependency changes, or anything performance-sensitive |
| /explore | New screens or changed navigation |

- `/proof quick` plans /verify only. `/proof --only verify,chaos` plans exactly those. Only plan the listed pre-merge skills. No /monitor, even via `--only`.
- Rank by risk and keep the default cap of 3 skills and 45 device-minutes. A skill that doesn't fit goes in the plan as "not run: over budget", and the person can ask for it.
- Look for finished runs of the same change before planning sessions: in this conversation and under `.verify/`. A run counts only when it names this change's head commit, or a deploy or build that contains it. A reused run costs nothing and says so.

Explain what will run, why and within what budget before the first billed session. Then go on without waiting, unless the plan needs the person's word.

## 3. Run each skill by its own instructions

- Never invoke /monitor. Run the planned skills one at a time, /verify first, each by its own SKILL.md as installed beside /proof. Don't restate or shortcut its method; give it the change, the environment /verify chose, and its share of the budget.
- One session at a time across the whole plan. Keep a running total of device-minutes from each skill's session reports; when the next skill can't fit, it's "not run: budget spent".
- A planned skill that isn't installed is **INCONCLUSIVE: not installed**. A skill that stops early keeps its original limitations.
- Record for each skill its conclusion, its checks, findings with how many times each reproduced (`N of M`), and every device or computer session ID and exploration run it started.

## 4. Collect, redact, and build one page

1. **Collect** each skill's evidence with the CLI ([references/collect.md](references/collect.md)): the session report, the validator's screenshot for each check, a short clip, and the logs and requests behind a claim. Give every piece an id (`E1`, `E2`, …) with its session, step and command. Explain which claims lack evidence.
2. **Redact** every text field, screenshot and clip, then run the leak check ([references/redaction.md](references/redaction.md)). A page that fails it doesn't leave this machine.
3. **Weigh the evidence internally:**
   - **FAIL** when any skill FAILs on the change: a check about the change came out false, or a finding the change caused.
   - **PASS** only when every planned skill PASSes (for /repro, the bug no longer reproduces on this build).
   - **INCONCLUSIVE** otherwise: a skill inconclusive, not installed, or not run for budget.

   A finding that also happens on the base, or that sits in code the change doesn't touch, is reported with its evidence but doesn't fail the change; say which and why.
4. **Build** one [proof frame and handoff](references/page.md) using the [shared canvas](references/revyl-artifact.md). Show the decisive observation and its linked crop. Keep the detailed record in `handoff.md` and the pull request summary to six lines in `summary.md`. The skills /proof runs don't publish pages of their own.

## 5. Show the change in use

“Opening a background tab now brings its contents to the front.” Show the active tab and its distinctive page content in one crop linked to the session that checked focus. If another planned check contradicted the claim or couldn't run, make that clear rather than choosing a flattering screenshot.

Return the organization-only page or local `proof.html` with the reviewed `handoff.md` and short `summary.md`. Post the summary on the pull request only when asked. Never make a session public to illustrate a comment without separate explicit permission.
