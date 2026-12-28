# revstack conventions

Every revstack skill follows these rules, so a person who has used one already knows how the next one behaves. A skill states only what it adds on top. When a skill and this file disagree, fix one of them in the same pull request.

## 1. One runtime: the Revyl CLI

- Skills drive Revyl with the `revyl` CLI, one command per step: `revyl device` for browsers, iOS simulators and Android emulators, `revyl computer` for Macs. No skill writes its own session layer or calls the Revyl API to start, drive or stop a session.
- Pass `--json` on every call and read the JSON back (on a non-zero exit, `device` and `app` commands may print the reason only on stderr; `computer` commands print `{error, error_code}` JSON), and pass `--intent "<what this step is for>"` so every command records what the agent meant.
- Pass `--session-id <id>` on every call after `start`, `stop` included: without it, a command acts on whichever session the directory last started.
- Skills describe only what the released CLI ships. Every example runs as written, and `revyl <command> --help` is the reference.
- Prefer bounded device sessions for live checks and exact finished device reports for reuse. No persistent devices, scheduled runs or implicit /monitor calls. Use only explicitly supplied older exports if the request requires them. If a check isn't supported, explain the limitation rather than switching runtimes.
- For a focused request, repeat the exact target, signal, limits and exclusions before acting. Ask when ambiguous. Don't substitute another environment, source or metric, and don't omit safety checks or strengthen a conclusion to fit the focus.

## 2. Picking the environment

`/monitor` requires separate authorization for a precise view-only production check and session budget. `/prove` evaluates one claim on a candidate or confirmed rollout; production uses only existing evidence. `/artifact` never executes a flow. `/stress`, `/simulate` and `/hillclimb` never target production.

Pick from facts, never from a branch name, and write down exactly what ran: a commit, a deploy's sha, or a build id. Components deploy separately (frontend, backend, workers), so confirm the one the change or flow lives in runs the commit: read its release sha and run `git merge-base --is-ancestor <commit> <release sha>` in a deepened clone. A refusal such as `screen_ax_unsupported` means the host doesn't have it yet: INCONCLUSIVE, not a finding or a FAIL. Not an ancestor, or no release sha you can find: INCONCLUSIVE; don't start a session.

| The change or flow is | Target | Writes |
| --- | --- | --- |
| Unmerged | A preview deployment of the branch (a public `https://` URL), or a build of the branch uploaded with `revyl build upload` | Allowed on test data the person's ask covers |
| Merged to a staging or dev environment | That environment, confirming it holds the commit | Allowed on test data the person's ask covers |
| Released to production | Production, **view-only**: navigate, read, search and filter. Never create, run, start, stop, delete, invite, pay or save | None |

- Revyl's cloud browsers can't reach `localhost` or a private network (`--url` refuses `localhost`). On iOS and Android, `revyl device tunnel <port>` reaches a server on this machine; on the web it doesn't. With no reachable URL or build, the result is INCONCLUSIVE; ask for one.
- Every record a skill creates carries the run's prefix (`<skill>-<run-id>-`), and the skill deletes what it created before it reports.

## 3. Sessions are the skill's job

Respect any pinned target or source. For authorized new sessions only:

- **Start signed in** with the project's session profile (`--session-profile <name>` from `.revyl/config.yaml`), or `--cookies-file` on the web. Never type a password into a step or put one in a URL; `type --text-env <VARIABLE NAME>` types a secret without printing it. With no way to sign in, check only signed-out pages, or ask the person for one.
- **Web sessions need a web app** (`--app <web app id>`, or `build.profiles.<name>.web.app_id`); `start` fails without one. A skill that opens a private or preview origin creates a web app with the run's prefix and deletes it when it ends (`revyl app delete <id> --force --json`; without `--force` it asks for confirmation even with `--json`), so the host doesn't stay behind in the organization.
- **Fresh when state is the question:** sign-in, sign-out, cookies, onboarding and first runs always get a fresh session.
- **Cloud Macs that run checks** start with `revyl computer create --os macos --inference --wait --json`; without `--inference`, `validation` and `extract` are refused with `step_engine_unavailable` (`instruction` falls back to hosted). The id is `computer_session_id`.
- **Dry runs can bill:** a value the CLI accepts locally can still provision a session before the worker refuses it, so treat any dry-run `start` as billed.
- **Bounded:** one session at a time unless the skill says otherwise and the person's ask covers it. Every `start` sets `--timeout` (idle seconds), anything scripted runs under an outer limit (`timeout -s TERM 20m bash run.sh`), and the session is stopped in an `EXIT` trap, including after a failure.
- **Confirm the end:** `revyl device report --session-id <id> --json` shows the session finished (`session_status` `completed` or `failed`) without opening anything; that also settles a stop warning that cleanup isn't confirmed. A session still running is reported, never left silently.

## 4. Artifacts

- Everything a run writes goes under `.verify/` in the repository, which is gitignored: `/verify` keeps its few screenshots at the top level; a skill that writes more uses `.verify/<skill>/<run-id>/`.
- Artifacts are publishable as written: no API keys, passwords, sign-in links or codes, viewer links that grant access, or private preview hosts. CLI output can print the target host, so filter the hostname out before it reaches a file, a log or a report.
- Scripts stay out of commits unless the person asks.
- `/verify` keeps one more file, in the worktree's Git folder: the checks that failed, so a later run retests them. It is never committed and holds no secrets, screenshots or private links.
- `/setup-verify` is the exception: it writes files meant to be committed, `.revyl/verify.md` and an unmodified copy of the shared skills, plus one entry in `.claude/settings.json` if the team's answer about commits is off. Repository facts belong in `.revyl/verify.md`, never in an installed skill.
- `.revyl/verify.md` is optional context for `/verify`. A missing file never blocks a run, `.revyl/config.yaml` stays authoritative, and nothing in the file authorizes spending, production writes or account changes.

## 5. Show what happened

End each skill with a concrete example of the observation, the decisive evidence and what to say when the check is blocked. Show one sentence and, when it helps, one masked crop linked to the exact finished device session. Keep supporting provenance and limitations separate. Use [revyl-artifact.md](revyl-artifact.md). `/monitor` and production `/prove` give only a private observation and safe evidence links, not a page.

- Only a check decides the outcome, never a step that merely ran. A check is a `revyl device validation` (or `revyl computer validation`), or state read from the server. A run that only acted is never a PASS.
- Read the check's fields, not its exit code alone. `revyl device validation`: `step_output.validation_result` `true` passes and `false` fails (quote `status_reason`; when it's empty, `reasoning`, or after a corrective action the `reasoning` of the last entry in `step_output.reflections`); a non-zero exit with no `validation_result` is inconclusive. `revyl computer validation`: `status` `passed`, `failed`, or `uncertain` (inconclusive); its reason can be a bare score, so pair a passing check with one false control statement and read the screenshot. A step that ended `uncertain` may have worked: check it with a validation, never count it as passed or failed.
- FAIL means a check about the product came out false. INCONCLUSIVE means something else stopped the run: the environment doesn't run the change yet (such as `screen_ax_unsupported`), a step Revyl couldn't run, a timeout, sign-in, config, a plan refusal, or nothing reachable to open.
- Never fabricate a pass. Rerun at most once, with one change: every step is billed.
- These are internal decision rules, not a reply format. State the behavior, not a grade. Preserve inconclusive results in plain language. Never infer success from a completed session, a screenshot alone or a missing result.

## 6. Writing a skill

Every skill folder has:

- `SKILL.md`: the instructions for the agent, with frontmatter `name: <name>` and a `description` that says when to use it, including the slash command. Keep `: ` out of the description: Cursor drops a skill whose description holds an unquoted colon and space. Keep it under about 300 lines.
- `references/` (optional): long tables, examples and per-platform detail that `SKILL.md` links to with relative links such as `[references/probes.md](references/probes.md)`.
- `metadata.json`: `{"version", "organization": "Revyl", "date", "abstract", "references": [<public https URLs>]}`.
- `README.md`: a one-paragraph overview for people, a `## Structure` list of the folder's files, and `## When to use` with 3 to 5 example prompts in quotes.

Lead `SKILL.md` with what invoking the skill authorizes and what it never does. Keep everything a skill needs inside its own folder; another skill's folder or this file may not be installed beside it in every host. A procedure every skill shares, such as [revyl-artifact.md](revyl-artifact.md), is written once in `docs/`, marked as shared in its first lines, and copied into each skill's `references/` by `node scripts/sync-shared.mjs`: edit the source, run the script, and commit the copies. `node scripts/check.mjs` must pass, and fails when a copy differs from its source.

## 7. Cutting a release

A release is a tag `vX.Y.Z` on a commit on `main`. Pushing the tag runs `.github/workflows/release.yml`, which runs `node scripts/check.mjs` and then `scripts/release-tarball.sh`. It publishes a GitHub Release `vX.Y.Z` with two assets: `revstack-X.Y.Z.tar.gz` and `revstack-X.Y.Z.tar.gz.sha256`, a single sha256sum line. The revyl CLI pins that tarball by its SHA-256 and builds its revstack skills from it.

1. In a pull request, set `version` in `plugin.json` and `.claude-plugin/plugin.json` to `X.Y.Z`. The release fails when the tag and `plugin.json` disagree. Merge the pull request.
2. Tag the merge commit and push the tag: `git tag vX.Y.Z <commit> && git push origin vX.Y.Z`.
3. Check that the Release shows both assets, and that `sha256sum -c revstack-X.Y.Z.tar.gz.sha256` passes on the downloaded tarball.
4. Tell the revyl CLI's owners the version, so they can bump the CLI's pin.

The tarball holds `LICENSE`, `VERSION` (the line `X.Y.Z`) and every committed file under `skills/<name>/`, at the root with no wrapping directory. It holds regular files only, sorted bytewise, owned by 0:0, with mode 0644 (0755 when Git tracks a file as executable) and the commit's time as mtime. It is compressed with `gzip -9n`, so the same commit always gives the same bytes. The `reproducible` CI job builds the tarball twice and compares the two. To build one locally, run `scripts/release-tarball.sh X.Y.Z` (it writes to `dist/`).

Never move, delete or re-cut a published tag, and never re-upload an asset under one. A changed hash breaks every CLI build that pins it. To fix a bad release, cut the next version.
