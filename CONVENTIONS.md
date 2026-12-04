# revstack conventions

Every revstack skill follows these rules, so a person who has used one already knows how the next one behaves. A skill states only what it adds on top. When a skill and this file disagree, fix one of them in the same pull request.

## 1. One runtime: Verify

- Skills drive Revyl only through the Verify SDK: `@revyl/verify` (TypeScript, the default), `revyl-verify` (Python) or `github.com/RevylAI/verify/go`. No skill calls the Revyl API, the `revyl` CLI or an MCP server to start, drive or stop a session.
- A skill may use what the SDK itself documents next to it, such as `playwright-core` attached through `session.cdp()`.
- Skills describe only what the SDK version on npm `latest` ships. Every example runs as written against that version.
- When a skill needs something the SDK doesn't have, the skill works around it in its script and the gap goes to Verify as an SDK request. A skill never grows its own session layer.

## 2. Picking the environment

Pick from facts, never from a branch name, and write down exactly what ran: a commit, a deploy's sha, or a build id.

| The change or flow is | Target | Writes |
| --- | --- | --- |
| Unmerged | A preview deployment of the branch (a public `https://` URL), or a build of the branch uploaded to Revyl | Allowed on test data the person's ask covers |
| Merged to a staging or dev environment | That environment, confirming it holds the commit | Allowed on test data the person's ask covers |
| Released to production | Production, **view-only**: navigate, read, search and filter. Never create, run, start, stop, delete, invite, pay or save | None |

- Revyl's cloud browsers and devices can't reach `localhost` or a private network. With no reachable URL or build, the result is INCONCLUSIVE; ask for one.
- Every record a skill creates carries the run's prefix (`<skill>-<run-id>-`), and the skill deletes what it created before it reports.

## 3. Sessions and snapshots are implicit

The person never names a machine, a snapshot or a session. The skill decides:

- **Start signed in** with the project's session profile, `open(target, { profile })` from `.revyl/config.yaml`. Never type a password or put one in step text. With no profile, check only signed-out pages, or ask the person to add one.
- **Keep a Mac warm** only when a check needs a Mac and the plan allows it: `openPersistent('revstack-<repo>-<skill>')`. A `NOT_AVAILABLE_ON_PLATFORM` answer means a cold `open({ platform: 'mac' })` instead. Never save a snapshot of a signed-in machine unless the person asked.
- **Fresh when state is the question:** sign-in, sign-out, cookies, onboarding and first runs always get a fresh session, never a kept one.
- **Bounded:** one session at a time unless the skill says otherwise and the person's ask covers it. Every target sets a timeout (`idleTimeoutSeconds` for browsers and devices, `timeoutMs` for Macs), the script runs under an outer time limit (`timeout 20m node …`), and every session closes in `finally`.
- **Confirm the end:** after the run, `npx @revyl/verify report <session-id>` shows the session finished. A session still running is reported, never left silently.

## 4. Artifacts

- Everything a run writes goes under `.verify/` in the repository, which is gitignored: `/verify` keeps its few screenshots at the top level; a skill that writes more uses `.verify/<skill>/<run-id>/`.
- Artifacts are publishable as written: no API keys, passwords, login links, `cdp()` URLs, signed recording URLs or private preview hosts. Redact them before they reach a file, a log or a screenshot.
- Scripts stay out of commits unless the person asks.

## 5. The verdict

Every skill ends with exactly one verdict and the session link:

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <one sentence>
- Change or flow: <what was checked>, <commit, deploy sha or build>
- Session: <the session link>
- Checked: <each check, ✓ or ✗, with the reason for a ✗>
- Not covered: <what wasn't checked, and why>
```

- Only a check decides the verdict, never a step that merely ran. A run that only acted is never a PASS.
- FAIL means a check about the product came out false. INCONCLUSIVE means something else stopped the run: a step Revyl couldn't run, a timeout, sign-in, config, a plan refusal, or nothing reachable to open.
- Never fabricate a pass, and never catch an error to make a check pass. Rerun at most once, with one change.
- A skill may add sections after the verdict, such as `/chaos`'s findings table, but never changes these lines.

## 6. Writing a skill

- `skills/<name>/SKILL.md`, with frontmatter `name: <name>` and a `description` that says when to use it, including the slash command.
- Lead with what invoking the skill authorizes and what it never does.
- Keep everything a skill needs inside its own folder; another skill's folder or this file may not be installed beside it in every host.
- `node scripts/check.mjs` must pass.
