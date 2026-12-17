# Proof

Plans a pre-merge sweep from the diff. Runs /verify and only the additional checks the change needs within the agreed device-minute budget, one session at a time. Shows the decisive moment, with redacted supporting evidence and a short pull request summary. Never starts /monitor.

## Structure

- `SKILL.md` - Planning, budgets, evidence collection and one frame for the change
- `references/`
  - `plan.md` - The signals for each skill, reusing finished runs, minute estimates, and the example plan
  - `collect.md` - The CLI commands for each kind of evidence, per session type and per skill
  - `redaction.md` - What to mask, the text filter, boxing out screenshots and clips, and the leak check
  - `page.md` - Which form, the evidence index, session checks, self-contained fallback and short summary
  - `revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and abstract

## Requirements

- The `revyl` CLI, signed in with `revyl auth login` or `REVYL_API_KEY`; the artifact page needs a CLI that has `revyl artifact` (newer than v0.2.173)
- The revstack skills it plans, installed beside it (a missing one is reported as not installed)
- `jq`, `ffmpeg`, `curl` (to fetch the screenshots the CLI resolves) and `python3` (to inline media)

## When to use

- "/proof"
- "Prove this PR before I merge it"
- "/proof quick"
- "/proof --only verify,chaos"
- "Make a proof page from session <session-id> and post it on the PR"
