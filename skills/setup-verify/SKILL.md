---
name: setup-verify
description: Use on "/setup-verify", "set up /verify for this repo", "install /verify for the team" or "teach /verify how this app builds and signs in". It installs the shared /verify into the repository so everyone who clones it gets it, writes what /verify should know about each app to .revyl/verify.md, and handles a verify skill the repository already has without overwriting it. Rerun it to update either one.
---

# /setup-verify

Give a repository two committed things: the shared `/verify`, unmodified, and `.revyl/verify.md`, the facts `/verify` would otherwise rediscover on every run. `/verify` works without this setup; the file only saves it guessing.

Invoking /setup-verify authorizes reading the repository, writing `.revyl/verify.md`, allowing that file in `.revyl/.gitignore` (created if missing), and installing the shared skills into this repository when no other verify skill is there. It never does these without a yes in this conversation:

- replace, rename, move, edit or delete a verify skill the repository already has
- start a Revyl session (billed), create an app or upload a build
- commit, push or open a pull request
- change `.claude/settings.json`, except to apply the answer to the commit question (§2)
- install or upgrade anything outside the repository, the `revyl` CLI included

Work from the repository root (`git rev-parse --show-toplevel`), also in a monorepo: one install and one `.revyl/verify.md` cover every app.

## 1. Look for an existing verify skill first

Before you write or install anything, run the search in [references/existing-skill.md](references/existing-skill.md). It covers every host's folders at any depth, command files, plugin entries and the person's own home folder. Then:

- **Nothing found:** go on.
- **The shared /verify, installed earlier:** go on; §4 updates it.
- **Anything else is the repository's own.** Leave it in place and follow that page: read its facts into §3, explain which `/verify` would run in each host, and ask whether to replace it, rename it or keep it. With no answer, keep it and don't install the shared one.

An installer isn't a safe way to find out: `npx skills add` overwrites a same-named skill without asking, and `revyl skill install` can report `unchanged` and exit 0 on a skill that isn't the shared one.

## 2. Find the facts, then ask only for what's missing

Read before asking: `.revyl/config.yaml`, the README, `AGENTS.md`/`CLAUDE.md`, package and build files, CI and preview deployment config, and any verify skill from §1. List the apps with their paths, and for each shared package find the apps that import it, so its path goes under every one of them. In a monorepo `revyl init` runs in the app's folder, so also look for `<app>/.revyl/config.yaml`. A repository without one is fine: skip what depends on it. For each app you need:

1. the platform, the target environment, and how to get a build or URL of the change under test
2. how to sign in: a session profile's name, or none needed
3. one to three key flows, each with the visible result that counts as a pass. Propose them from the README and end-to-end tests, most important first
4. what is off-limits: data, accounts, actions, environments
5. up to three edge cases that have broken it before or easily could, such as an empty cart or a double-tap on Pay. Propose them from bug-fix commits and tests. None is a fine answer

Check what you find before you rely on it: `revyl config validate` for the config, that a script or profile a source names exists, and that a build command yields something Revyl can install, not only a local run. Read the code that draws each pass condition too: a date field may show "Fri, Dec 25" where you'd write "Tomorrow", and then `/verify` fails an app that works. A fact you couldn't confirm goes in your questions, not in the file as settled.

Write the draft (§3) from what you confirmed, with "Not known yet" for the rest; never guess. Then ask everything in one message: the gaps, sources that disagree (quote both), the choice about an existing skill from §1, and the commit question below. Show what you found so the person can correct it. §4 waits only for the answer about an existing skill.

**The commit question, asked once.** Claude Code runs a committed skill named `verify` before each commit. Ask how that should work when the repository uses Claude Code (it had a `CLAUDE.md` or its own `.claude/` before this setup, or you are Claude Code) and the shared `/verify` is or will be installed:

> Before Claude commits a change, `/verify` can open your app in a real browser, simulator or emulator and check that the change works. When should it? Each device session is billed.
> 1. **Always run:** Claude checks every commit except docs and tests, and starts the device session without asking. One session per commit, with a time limit, always stopped.
> 2. **Always ask** (default): Claude gets the check ready before each commit and asks before it starts a device session.
> 3. **Off:** nothing runs before commits. You get a device session when someone types `/verify`.
>
> For CI or headless agents (`claude -p`), pick always run if you want sessions. With always ask nobody is there to say yes, so those commits go in unverified.

It's answered already if `.revyl/verify.md` has a "Before commits" line, or if `.claude/settings.json` has `skillOverrides.verify` (off); then add the line if it's missing, and don't ask. Ask again only if the person brings it up. A reply that skips the question means always ask; say in the handover that the default was used. Apply the answer as [references/hosts.md](references/hosts.md) says. With no reply at all, change and record nothing: `/verify` then asks.

An earlier version of this skill also wrote permission rules for always ask. If `permissions.ask` in `.claude/settings.json` has `Bash(revyl device start *)` or `Bash(revyl computer create *)`, say that they make Claude Code prompt at every session start and are no longer needed, and offer to remove them. Leave them until the person says yes.

**Writing `.claude/settings.json`.** Claude Code protects this file, whatever tools are allowed. With a person there, say before you edit that Claude Code will ask them to approve it. When nobody can answer (`claude -p`, CI, or `CLAUDE_CODE_SESSION_ATTENDED` is `0`), the write is refused: don't try it, and don't go around it with a script. Say up front that this mode can't write the file, and print the exact JSON to add or entries to remove, and where. For off, still record the line in `.revyl/verify.md`: `/verify` follows it without the setting.

## 3. Write .revyl/verify.md

Use the layout and rules in [references/context-file.md](references/context-file.md): plain Markdown, one section per app. `.revyl/config.yaml` stays the authority on app IDs, build settings and session profiles, so refer to those by name and never copy their values. No passwords, keys, cookies, signed or one-off URLs, or customer data, and no standing permission to spend, use production or change accounts, apart from the "Before commits" line.

If the file exists, keep every hand edit: change only what the person confirms, and show the diff.

The CLI keeps private state in `.revyl/`, such as `device-sessions.json`. The `.gitignore` that `revyl init` writes there ignores everything it doesn't list. Create the same one if it's missing, and allow this file:

```bash
if [ ! -f .revyl/.gitignore ]; then
  printf '%s\n' '# Only shared project files in .revyl belong in git; the rest is local state.' '*' '!.gitignore' '!config.yaml' '!tests/' '!tests/**' '!modules/' '!modules/**' '!scripts/' '!scripts/**' '!verify.md' > .revyl/.gitignore
elif git check-ignore -q .revyl/verify.md; then
  printf '\n# Repository context for /verify.\n!verify.md\n' >> .revyl/.gitignore
fi
if git check-ignore -q .revyl/verify.md; then git check-ignore -v .revyl/verify.md; fi
```

If the last line prints a rule, such as a root `.gitignore` with `.revyl/`, show it and ask before changing it.

## 4. Install the shared /verify into the repository

The package lives once, in `.agents/skills/`, with a link in `.claude/skills/` for Claude Code. [references/hosts.md](references/hosts.md) says what teammates get in each host, why a plugin reference alone doesn't provide `/verify`, and what to do for Windows checkouts.

Prefer the `revyl` CLI when the release it carries reads the context file:

```bash
if revyl skill show setup-verify >/dev/null 2>&1 && revyl skill show verify 2>/dev/null | grep -qF '.revyl/verify.md'; then
  revyl skill install verify setup-verify --claude --opencode --yes --json
else
  npx -y skills add RevylAI/revstack --skill verify --skill setup-verify --project --yes --agent claude-code cursor codex
fi
```

`--opencode` selects `.agents/skills/`, which Cursor, Codex and Capy read too. Both commands install at project scope; never add `--global`, and never `--force`.

If the shared skill is already there, update it with the tool that installed it, which its version mark shows:

| Version mark | Update |
| --- | --- |
| `.agents/skills/verify/.revyl-install.json` (CLI and revstack version, file hashes) | `revyl skill update verify setup-verify --no-agents-md --json`, only when the CLI passes the `if` test above |
| `skills-lock.json` (source commit and hash) | `npx -y skills update verify setup-verify --project --yes` |

- **The CLI decides the version:** `skill update` writes the copy that CLI carries, so an older CLI would take the repository back. `revyl upgrade --check --json` shows whether a newer one exists; ask before running `revyl upgrade`, then repeat the `if` test. The command says `updated` even when nothing changed, so read `git status --short`.
- **`local changes` from the update:** first compare with the commit (`git diff HEAD -- .agents/skills/verify`). If nothing differs, the checkout's file modes do: run `chmod -R go-w .agents/skills/verify .agents/skills/setup-verify` and update again. If someone edited the copy, treat it as an existing skill (§1): move their facts to `.revyl/verify.md` and ask before restoring the shared version.
- **`.revyl-install.json` from a release that doesn't read the context file:** say so. Offer to keep it until a newer CLI, or to switch to the `npx` install, which replaces the package and needs a yes.

**On a rerun,** ask only about what changed or is still "Not known yet". If `git status --short` is empty at the end, say everything is current and stop: no commit, no second live-check offer.

Never edit the installed files. Repository facts go in `.revyl/verify.md` only; anything else is lost or blocks the next update.

## 5. Check the result

```bash
readlink .claude/skills/verify; head -3 .claude/skills/verify/SKILL.md
grep -lF '.revyl/verify.md' .claude/skills/verify/SKILL.md .agents/skills/verify/SKILL.md
git check-ignore .revyl/verify.md .agents/skills/verify/SKILL.md .agents/skills/setup-verify/SKILL.md .claude/skills/verify .claude/skills/setup-verify
git status --short
```

`grep` must list both files, and `.agents/skills/setup-verify/` must exist too: an installer can skip a name it doesn't find without failing.

`git check-ignore` must print nothing. Many repositories ignore `.claude/`, and then a clone has no `/verify` in Claude Code even though it works here. Show the rule (`git check-ignore -v <path>`) and ask. For the two links in `.claude/skills/`, `git add -f` at commit time is enough, since a link never changes. The same goes for `.claude/settings.json` if you changed it (check that path too): Git keeps following a file once it's committed. Files, such as `.agents/skills/` or a `--copy` install, need the rule itself narrowed, or the next update's new files stay out of Git.

Then run the §1 search again: every hit must be the shared package, or an entry in `.claude/settings.json` from the commit question.

A live check is optional and billed. Offer one `/verify` run of one app's first key flow, and start it only on a yes. Its result follows [references/revyl-artifact.md](references/revyl-artifact.md); a run that didn't finish says nothing about whether the setup is right.

## 6. Hand over

Teammates get nothing until this is committed. Name the exact files, and ask whether to commit them or open a pull request: `.revyl/verify.md`, `.revyl/.gitignore` if created or changed, `.agents/skills/verify/`, `.agents/skills/setup-verify/`, `.claude/skills/verify`, `.claude/skills/setup-verify`, `skills-lock.json` if written, and `.claude/settings.json` if this run changed it. Stage only those, and say so if the current branch is the default one. `/verify` saves screenshots in `.verify/`; if Git doesn't ignore that folder, offer to add it to the root `.gitignore`.

Say in a few sentences:

- which apps, flows and edge cases `/verify` now knows, and what is still "Not known yet"
- what happened to any existing verify skill, and where its facts went
- which hosts now run the shared `/verify`, its version, and how to update it
- that each teammate still needs the `revyl` CLI and their own sign-in
- what Claude Code does before commits (always run, always ask or off), and how to switch ([references/hosts.md](references/hosts.md))

For example: "`/verify` is ready to commit for the iOS app and the web store. Your old skill's build steps and checkout flow are in `.revyl/verify.md`; the old skill is untouched until you pick replace, rename or keep. The Android sign-in isn't known yet."
