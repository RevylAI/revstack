# When the repository already has a verify skill

## Search

Run from the repository root. It changes nothing, and prints nothing when there is nothing to find.

```bash
find . \( -name node_modules -o -name .git \) -prune -o \( -type d -o -type l \) \
  \( -name .claude -o -name .agents -o -name .cursor -o -name .codex -o -name .opencode -o -name .grok \) -print |
while IFS= read -r dir; do
  find -L "$dir/skills" "$dir/commands" -maxdepth 4 \( -name SKILL.md -o -name verify.md \) 2>/dev/null
done | while IFS= read -r file; do
  case "$file" in
    */verify/SKILL.md|*/commands/verify.md) ;;
    */SKILL.md) grep -qE "^name: *[\"']?verify[\"']? *$" "$file" || continue ;;
    *) continue ;;
  esac
  printf '%s -> %s\n' "$file" "$(realpath "$file")"
done
ls -d ~/.claude/skills/verify ~/.agents/skills/verify ~/.cursor/skills/verify ~/.codex/skills/verify 2>/dev/null
ls .agents/skills/verify/.revyl-install.json .claude/skills/verify/.revyl-install.json 2>/dev/null
grep -A6 '"verify"' skills-lock.json 2>/dev/null
grep -nE 'revstack|verify' .claude/settings.json .claude/settings.local.json .codex/config.toml .agents/plugins/marketplace.json .claude-plugin/marketplace.json .cursor-plugin/marketplace.json 2>/dev/null || true
```

Two paths with the same target after `->` are one skill. Read every distinct one, and any plugin the last command names.

| What you found | It is |
| --- | --- |
| `.revyl-install.json` with `"source": "RevylAI/revstack@…"`, or a `skills-lock.json` entry with source `RevylAI/revstack` | The shared `/verify`: update it. If the update reports local changes, someone edited it: treat it as the repository's own |
| `.claude/skills/verify/SKILL.md` that records how to build and drive the app | Often written by Claude Code itself: its bundled `/verify` saves what worked there. It's still the repository's own, and usually the best source of facts |
| Any other skill or command file named `verify` | The repository's own |
| `revstack@…` under `enabledPlugins` | A reference to the shared plugin. It provides `/revstack:verify`, not `/verify`, and can stay |
| A `verify` in the home folder | The person's own. Never touch it; tell them if it wins (below) |

## Which /verify runs

Today, with only the repository's own skill, each host runs it if it reads that folder. The table says which folders those are, and what would happen with the shared one beside it.

| Host | With the repository's own skill and the shared one both present |
| --- | --- |
| Claude Code | One skill per name in `.claude/skills/`, so the repository's own keeps `/verify` until it's replaced or renamed. A skill wins over `.claude/commands/verify.md`. A personal `~/.claude/skills/verify` wins over the project's. One in a subfolder, such as `apps/web/.claude/skills/verify`, stays available as `/apps/web:verify` and can be picked for work there. A plugin's is separate: `/revstack:verify` |
| Codex | Doesn't merge them. `.agents/skills/`, `.codex/skills/` and the same folders between the working directory and the root all load, so two entries named `verify` appear |
| Cursor | Loads `.agents/skills/` and `.cursor/skills/`, and `.claude/skills/` and `.codex/skills/` for compatibility. Its docs don't say which of two same-named skills wins, so treat that as undefined |
| Capy | Reads `.agents/skills/` before `.claude/skills/`, at the root only. The repository's skill wins over Drive and plugin skills |

Describe the case you found, not the whole table.

## Move the facts

Copy into `.revyl/verify.md`, in your own short wording: build and launch steps, preview URLs that stay valid, key flows and their pass conditions, sign-in by profile name, test data, off-limits. Check each against the repository; a recorded recipe can be stale.

Leave out secrets and one-off URLs (tell the person where you saw a secret, without repeating it, and that removing the file doesn't remove it from Git history), account emails, and generic advice on how to verify, which the shared skill covers. Then show a short list: each fact and where it went, and everything you didn't carry over. A skill that runs its own scripts or checks something Revyl can't is a reason to recommend rename or keep.

## Ask

Name the paths, say which `/verify` runs today, recommend one, and wait:

1. **Replace:** remove the old skill and install the shared one as `/verify`. Fits a skill that is mostly facts.
2. **Rename:** move the old one to another name, such as `verify-local`, and install the shared one as `/verify`. Both stay usable.
3. **Keep:** the old skill stays `/verify` and the shared one isn't installed. `.revyl/verify.md` is still useful if the person wants it, but only a skill that reads it will use it.

Each separate skill needs its own answer. After a yes, for that path only:

- **Replace:** `git status --short -- <folder>` must be empty and `git ls-files -- <folder>` must list its files, so Git can restore it; then `git rm -r <folder>`. If anything is untracked or modified, first copy the folder to `.verify/setup-verify/previous/` and say where it is. For a link, remove the link, not its target.
- **Rename:** `git mv` the folder, or `mv` it if it isn't tracked, and set `name:` in its frontmatter to the new name.
- Update mentions of the old skill in `AGENTS.md`, `CLAUDE.md`, docs and CI, or list them.

Then install as SKILL.md §4 says. Don't use an installer's overwrite option instead: it skips the recovery check.
