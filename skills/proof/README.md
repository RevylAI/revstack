# Proof

Turns a finished Revyl run into proof a reviewer can trust without rerunning it. The agent finds the run for the current change (a /verify, /chaos, /repro, /matrix, /perf or /explore run, or runs /verify first), collects the session report, the screenshot behind each check, a short clip from the session video, and the logs and requests behind each claim with the `revyl` CLI, masks emails, tokens, signed links and private hosts, and builds one self-contained HTML page that leads with the verdict, plus a short Markdown summary for the pull request. Every claim points to its evidence, anything without evidence is listed as not covered, and the verdict is never upgraded.

## Structure

- `SKILL.md` - What /proof may do, picking the run, collecting evidence, redacting, building the page and summary, and posting only when asked
- `references/`
  - `collect.md` - The CLI commands for each kind of evidence, per session type and per revstack skill
  - `redaction.md` - What to mask, the text filter, boxing out screenshots and the clip, and the leak check
  - `page.md` - The page's sections, an HTML skeleton, inlining media, and the summary template
- `metadata.json` - Version and abstract

## Requirements

- The `revyl` CLI, signed in with `revyl auth login` or `REVYL_API_KEY`
- `jq`, `ffmpeg`, `curl` (to fetch the screenshots the CLI resolves) and `python3` (to inline media)

## When to use

- "/proof"
- "Make a proof page for this PR"
- "Turn session d437c539-8e4d-45cb-aad9-5f88dca32cc7 into a proof"
- "Package the chaos run as proof and post it on the PR"
