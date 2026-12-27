# What teammates get when they clone

One package in `.agents/skills/verify/`, one link at `.claude/skills/verify`, and `.revyl/verify.md`, all committed. Nobody runs an installer. Each person still needs the `revyl` CLI and their own sign-in (`revyl auth login` or `REVYL_API_KEY`).

| Host | After cloning | Reads |
| --- | --- | --- |
| Claude Code | `/verify` runs the shared skill in place of Claude Code's bundled `/verify` | `.claude/skills/verify`, a link into `.agents/skills/` |
| Cursor | `verify` is listed as a project skill | `.agents/skills/verify` |
| Codex | `verify` is listed as a repository skill | `.agents/skills/verify`, from any folder in the repository |
| OpenCode | `verify` is listed as a project skill | `.agents/skills/verify` |
| Capy | `/verify` in threads started from a branch that has it | `.agents/skills/verify` |

`/setup-verify` is installed the same way, so anyone can rerun it.

## Why a copy and not a plugin reference

A reference would update by itself, but none of these hosts turns a committed one into `/verify` on clone:

- **Claude Code:** `extraKnownMarketplaces` and `enabledPlugins` in `.claude/settings.json` can point at `RevylAI/revstack`. Each person must still trust the folder and run `claude plugin install revstack@revstack --scope project`, and the skill is then `/revstack:verify`. Plain `/verify` stays Claude Code's bundled skill, which can also write its own `.claude/skills/verify/SKILL.md`.
- **Cursor:** a plugin is installed by each person from Customize, or set for a team by an admin in the dashboard. Its docs describe no committed file that does it.
- **Codex:** `.agents/plugins/marketplace.json` and `.codex/config.toml` can list and enable a plugin, in trusted projects, which is more setup than the skill folder Codex already reads.

So the repository holds an unmodified copy with a version mark, and updates come from the tool that wrote it (SKILL.md §4). A team that wants every revstack skill can add the Claude Code plugin reference as well; the two don't clash, since a plugin's skills carry its name.

## Claude Code before commits

From v2.1.286, Claude Code tells Claude to run a project skill named `verify` before each commit, except for docs or tests. `/setup-verify` asks once what that should mean (SKILL.md §2). Record the answer as one line under "Every app" in `.revyl/verify.md`, creating that section if it's missing, and put what Claude Code needs in the committed `.claude/settings.json`:

| Answer | Line in `.revyl/verify.md` | In `.claude/settings.json` |
| --- | --- | --- |
| Always run | `- Before commits: always run` | Nothing |
| Always ask (default) | `- Before commits: always ask` | `{ "permissions": { "ask": ["Bash(revyl device start *)", "Bash(revyl computer create *)"] } }` |
| Off | `- Before commits: off` | `{ "skillOverrides": { "verify": "user-invocable-only" } }` |

- **Always run:** `/verify` doesn't ask, but Claude Code can still show its usual permission prompt for a command the person hasn't allowed. Don't add an `allow` rule for them.
- **Always ask:** `/verify` asks, and the two rules make Claude Code prompt as well, even where `revyl` is allowed and in auto and bypass-permissions modes. They cover every session start in the repository, so a typed `/verify` and other skills prompt too. Where nobody can answer, such as `claude -p` in CI, the start is refused. The rules match the command as typed: a start inside a script or `bash -c`, or with a flag before `device`, gets past them, and then only `/verify`'s own question is left.
- **Off:** `/verify` still works when typed, but Claude no longer picks it up from "verify my change".

**Merge, never replace.** Edit the file in place: append to an existing `ask` list, add to an existing `skillOverrides`, and keep every other key and the formatting. Skip a rule that's already there. Create the file only if it's missing. If it isn't valid JSON, change nothing, in it or in the "Before commits" line, and show the problem. Afterwards check that it parses and show the diff. `.claude/settings.local.json` is one person's own: don't write there, and an entry there doesn't answer for the team.

**To switch later,** rerun `/setup-verify` and say which one you want (it then changes only this, with no skill update), or edit by hand: change the line, remove the old answer's entries from the table (only those), and add the new one's. If the line and the settings disagree, show both and ask which is meant.

## Windows

Git on Windows can check a link out as a small text file, and Claude Code then finds no skill. If teammates use Windows without symlink support, install copies instead: `--copy` on either install command in SKILL.md §4. Both folders then hold the package, and the same update command refreshes both. To switch an existing install from links to copies, ask, then `git rm` the two links in `.claude/skills/` first: the CLI refuses to copy over them.
