# repro

Turns a report into an observable claim, follows the reported steps on the matching Revyl device or Mac, then tries up to three variations. Shows what happened, how often and what cleared the problem.

## Structure

- `SKILL.md` - Scope, execution, evidence and what to show
- `references/`
  - `reading-reports.md` - Reading supplied session evidence, issues and code
  - `evidence.md` - Recordings, logs, requests and the screenshot burst, per platform
  - `variations.md` - What to change in each of the three variations, and how
  - `run-script.md` - A crash-proof run script that always stops its session and deletes its records
  - `revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and summary

## Requirements

- The `revyl` CLI, signed in with `revyl auth login` or `REVYL_API_KEY`
- `jq`, and `ffmpeg` to cut a web clip

## When to use

- "Can you repro REV-123?"
- "Users say the breadcrumb keeps the old name after a rename. Is that real?"
- "This session showed a crash. Reproduce it on the same device"
- "Does the checkout crash still happen on the latest build?"
