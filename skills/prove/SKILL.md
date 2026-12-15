---
name: prove
description: Use on "/prove", "/prove <pull request> on production", "did <change> ship", "is the fix live on staging" or "prove it works after the rollout". The post-rollout check. It first confirms the named environment actually runs a revision that contains the change, reading the deployed revision with read-only requests and git, then checks the change's claim against that deployed build, and reports INCONCLUSIVE when the rollout or the evidence is missing. Production stays strictly read-only, with no device sessions there; on a non-production environment the check runs by /verify's own instructions. Before merge, use /proof instead. It ends with one verdict, the deployed revision, and the session or report links behind it.
---

# /prove

Prove that a change that already rolled out does what it claimed, on the environment it rolled out to. /prove answers two questions in order, and never the second without the first: is the change in what's deployed, and does the deployed build do what the change said?

/proof is the pre-merge umbrella: it plans skills for a diff. /prove comes after the rollout and checks one change's claim on one deployed environment. Pass `--json` and `--intent "<what this step is for>"` on every `revyl` call.

## What invoking /prove authorizes, and what it never does

- **Read-only everywhere until the rollout is confirmed.** Finding the deployed revision reads: a version or release endpoint with `curl` GET, `git`, `revyl build list`, finished run reports. No session starts before step 2 passes.
- **Production is strictly read-only and gets no device sessions.** On production, /prove only reads: finished Revyl runs, their reports, and unauthenticated GET requests to public pages or endpoints the claim names, a few at most. It never starts a device or computer session there, never signs in, never creates, runs, saves, deletes, invites or pays.
- **A non-production environment** (staging, dev, a preview) may get the sessions /verify needs, by /verify's own instructions and bounds.
- **Never upgrades a verdict.** A reused run's verdict reaches the report as it was or weaker.
- **Publishes its result page inside the person's organization,** and nothing else.

## 1. Pin the change and its claim

- `/prove` with no argument: the current branch's merged pull request, or the last merge on the default branch that the person is talking about. `/prove <pull request | commit>`: that one.
- Write down the merge commit (`git log`, or `gh pr view <n> --json mergeCommit`), the component it lives in (web frontend, backend, worker, iOS or Android app), and the claim: 1 to 3 things a user should now see or get, taken from the pull request's description and diff. A change with no user-visible claim (docs, tests, CI) has nothing to prove after rollout: INCONCLUSIVE, before any read.
- The environment: the one the person named. With none named, ask; don't guess production.

## 2. Confirm the deployed revision first

Read what the environment runs now, for the component the change lives in, from a source it publishes, and write down the source and the UTC time:

| Component | Read the deployed revision from |
| --- | --- |
| Web frontend or backend | Its release or version endpoint, read-only: `curl -fsS --max-time 20 <origin>/<version path>`, the path the project documents (a release JSON, `/version`, a build header) |
| A web build registered in Revyl | `revyl build list --app <app> --json`: the version's `metadata.commit_sha` for the URL that is live |
| iOS or Android app | `revyl build list --app <app> --branch <release branch> --json`: `versions[].metadata.commit_sha` of the build the environment ships |

Then make sure the clone holds both commits (`git cat-file -e <sha>^{commit}` for each; deepen with `git fetch --unshallow` or `git fetch --depth=2000` until it does, since a shallow clone answers "not an ancestor" for a commit it simply lacks), and run `git merge-base --is-ancestor <merge commit> <deployed revision>`.

- **Contained:** go on. If the person named a revision ("v2.4.1", a sha), it must equal what the environment reports; when it doesn't, say what it reports and use that.
- **Not contained, no revision you can read, or the components disagree** (a rollout in progress, one service ahead of another): stop. **INCONCLUSIVE: not confirmed rolled out**, with the revision you read and its source. Start nothing.

Read the revision again right before the verdict. If it changed during the run, the evidence may belong to another build: INCONCLUSIVE unless it was re-gathered on the new one.

## 3. Check the claim against that build

**Reuse first.** A finished run counts when its report names the deployed build or a commit equal to the deployed revision (`revyl device history --build <build id> --json`, `revyl test history <test> --json`, `revyl workflow history <workflow> --json`, then the run's report), it ran on this environment, and it checks the claim. A pre-merge run on a preview is a different build: it doesn't count. Read a reused run's checks with `revyl device report --session-id <id> --json` or `revyl test report <task id> --json`.

**Then, by environment:**

- **Production:** read-only evidence only: reused runs as above, and for a claim visible without signing in, a GET of the public page or endpoint with `curl`, asserting exactly on the status, header or text the claim names (each assertion is a check). A claim that needs a session, a sign-in or a write to see is not checked on production: list it under Not covered and name where it can be (/prove on staging at the same revision, or a saved Revyl test the team runs on production).
- **Not production:** run /verify by its own SKILL.md as installed beside /prove, on this environment, with the claim as its checks. Don't restate or shortcut its method. Ask it for its Markdown only, which skips its own page, so the reviewer gets one page: /prove's. When /verify isn't installed: **INCONCLUSIVE: /verify not installed**.

## 4. Report one verdict

- **PASS:** the deployed revision contains the change, every claim checked, and every check passed on that build.
- **FAIL:** the deployed revision contains the change and a check about the claim came out false on it.
- **INCONCLUSIVE:** the rollout isn't confirmed, the revision moved, a claim had no evidence on this build, or a skill couldn't run.

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <the claim> on <environment>
- Change or flow: <pull request or commit>; deployed <component> on <environment> at <revision>, read from <source> at <UTC time>
- Session: <the session links (`viewer_url`) of sessions /verify started, or the report links of reused runs, or "none: production is read-only">
- Checked: ✓ rolled out (<merge commit> is in <revision>), then each claim ✓ or ✗ with its evidence
- Not covered: <claims not checked and where they could be, and why>
```

Save the block as `.verify/prove/<run-id>/verdict.md` and the session ids as `sessions.txt` beside it, so /artifact can distill it later without rerunning anything. Then hand back the result page by [references/revyl-artifact.md](references/revyl-artifact.md): it leads with the rollout line (`✓ <short merge sha> in <environment> <short revision> (CLI output)`), then the screens that prove the claim from /verify's or the reused runs' validation steps. Production pages carry only reused runs' screens and output lines.

## More

- `revyl <command> --help` documents every command and flag the CLI ships.
