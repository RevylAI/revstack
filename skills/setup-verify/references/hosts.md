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

From v2.1.286, Claude Code tells Claude to run a project skill named `verify` before each commit, except for docs or tests. `/setup-verify` asks once what that should mean (SKILL.md §2). Record the answer as one line under "Every app" in `.revyl/verify.md`, creating that section if it's missing, and for off, turn the automatic run off in the committed `.claude/settings.json`:

| Answer | Line in `.revyl/verify.md` | In `.claude/settings.json` |
| --- | --- | --- |
| Always run | `- Before commits: always run` | Nothing |
| Always ask (default) | `- Before commits: always ask` | Nothing |
| Off | `- Before commits: off` | `{ "skillOverrides": { "verify": "user-invocable-only" } }` |

- **Always run:** at most one session per commit. When a change needs more, `/verify` checks what fits and lists the rest as not checked; type `/verify` for a full check. After those checks it tries one edge case, where a typed `/verify` tries 2 to 4. It works the same in CI and headless runs, so pick it if you want sessions there; after a failed check with nobody to ask, the change stays uncommitted. Two kinds of failure are only reported and don't hold up the commit: a bug it reproduced on the old code, and an edge case it can't tell the cause of. A check that failed earlier in the same worktree is that edge case. It can hold up the commit until it passes, but not once the failing change is committed or when there is no preview to retest it on. CI starts without that history. Claude Code can still show its usual permission prompt for a command the person hasn't allowed. Don't add an `allow` rule for it.
- **Always ask:** `/verify` asks before it starts a session that only a commit triggered. A typed `/verify` is the go-ahead and doesn't ask. In CI, `claude -p` or any run where nobody can answer, it starts nothing and commits the change as not verified, unless a failure from an earlier run in that worktree still holds it up.
- **Off:** `/verify` still works when typed, but Claude no longer picks it up from "verify my change".

**For off, merge the entry, never replace the file.** Edit it in place: add to an existing `skillOverrides`, and keep every other key and the formatting. Create the file only if it's missing. If it isn't valid JSON, leave the file alone, show the problem and the entry to add, and still record the line. Afterwards check that it parses and show the diff. In a headless run Claude Code refuses the edit: record the line, and print the entry for a person to add (SKILL.md §2). `.claude/settings.local.json` is one person's own: don't write there, and an entry there doesn't answer for the team.

**To switch later,** rerun `/setup-verify` and say which one you want (it then changes only this, with no skill update), or edit by hand: change the line, and add the `skillOverrides.verify` entry for off or remove it (only that) for the other two. If the line says off and the entry is missing, the answer still stands: Claude Code loads `/verify` before each commit, and `/verify` then skips itself. Add the entry on the next rerun with a person there. If the entry is there but the line says always run or always ask, show both and ask which is meant.

## Windows

Git on Windows can check a link out as a small text file, and Claude Code then finds no skill. If teammates use Windows without symlink support, install copies instead: `--copy` on either install command in SKILL.md §4. Both folders then hold the package, and the same update command refreshes both. To switch an existing install from links to copies, ask, then `git rm` the two links in `.claude/skills/` first: the CLI refuses to copy over them.
