# Proof

The one command to prove a change. The agent reads the current change, plans which revstack skills it needs (/verify always, plus /chaos, /repro, /matrix, /perf or /explore when the diff calls for them), prints the plan and a device-minute budget before anything billed, runs each skill by its own instructions one session at a time, reusing finished runs of the same change, and publishes one proof page as a Revyl artifact in the person's organization, with an overall PASS, FAIL or INCONCLUSIVE verdict, decisive evidence from the checks, gaps, named session links, and a short Markdown summary for the pull request. When the CLI or backend can't take artifacts, it builds one self-contained HTML page with the screenshots and clip inlined instead. Everything is collected with the `revyl` CLI, redacted, and never upgraded.

![/proof card: the prompt /proof, its three steps, and a plan of /verify planned and passing with /chaos and /repro not needed, flowing into the published proof page with a PASS badge](images/proof.png)

*/proof planned /verify for the diff, ran it on Revyl and published one PASS proof page as a Revyl artifact.*

## Structure

- `SKILL.md` - What /proof may do, reading the change, planning and budgeting, running each skill, the overall verdict, and handing back the page
- `references/`
  - `plan.md` - The signals for each skill, reusing finished runs, minute estimates, and the plan block
  - `collect.md` - The CLI commands for each kind of evidence, per session type and per skill
  - `redaction.md` - What to mask, the text filter, boxing out screenshots and clips, and the leak check
  - `page.md` - What the proof page holds, the self-contained fallback, and the summary template
  - `revyl-artifact.md` - The result page shared by every revstack skill: what it holds, picking and masking its images, the leak check, the push and the local fallback
  - [Illustration](references/edition.webp) and [paper texture](references/paper.webp) - Original artwork for this skill’s result page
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
- "Make a proof page from session d437c539-8e4d-45cb-aad9-5f88dca32cc7 and post it on the PR"
