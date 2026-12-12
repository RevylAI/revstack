# repro

Turns a bug report into a yes or no. The agent reads the report into a checkable claim, confirms the environment runs the code the report is about, reproduces the bug on a Revyl cloud browser, iOS simulator, Android emulator or cloud Mac with the `revyl` CLI, and tries at most three one-change variations. It ends with REPRODUCED, NOT REPRODUCED or INCONCLUSIVE, the minimal steps and how often they trigger the bug, a recording, and the logs and network requests from around the failure.

![/repro card: the prompt with the bug report, its three steps, before and after screenshots with the stale breadcrumb ringed, a +1 s to +38 s timeline, and a REPRODUCED badge](images/repro.png)

*/repro reproduced the stale workflow breadcrumb after a rename, 2 of 2, and showed only a reload fixes it.*

## Structure

- `SKILL.md` - The rules and the end-to-end workflow, from claim to verdict
- `references/`
  - `reading-reports.md` - Pulling evidence from failed runs, sessions, issues and the code
  - `evidence.md` - Recordings, logs, requests and the screenshot burst, per platform
  - `variations.md` - What to change in each of the three variations, and how
  - `run-script.md` - A crash-proof run script that always stops its session and deletes its records
  - `revyl-artifact.md` - The result page shared by every revstack skill: what it holds, picking and masking its images, the leak check, the push and the local fallback
  - [Illustration](references/edition.webp) and [paper texture](references/paper.webp) - Original artwork for this skill’s result page
- `metadata.json` - Version and summary

## Requirements

- The `revyl` CLI, signed in with `revyl auth login` or `REVYL_API_KEY`
- `jq`, and `ffmpeg` to cut a web clip

## When to use

- "Can you repro REV-123?"
- "Users say the breadcrumb keeps the old name after a rename. Is that real?"
- "This test failed in CI last night. Reproduce it on the same device"
- "Does the checkout crash still happen on the latest build?"
