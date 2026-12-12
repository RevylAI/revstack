# Perf

Finds out whether a mobile build got slower, heavier or chattier than the one before it. The agent runs the same flow on the same Revyl cloud device model for the candidate build and a baseline (the newest build on main, the previous build, or a build id), times relaunches, reads CPU, memory and FPS from Revyl's performance capture, records the flow's network calls, and compares the two against regression thresholds. It ends with one verdict and a table of numbers with deltas.

![/perf card: the prompt /perf relaunch time vs main, its three steps, baseline-to-candidate deltas with relaunch +31% in red, the relaunch chart, and a FAIL badge](images/perf.png)

*/perf caught a 31% slower relaunch on the candidate build while CPU, memory and FPS held.*

## Structure

- `SKILL.md` - Authorization and bounds, pinning the builds and the change, the dry run and smoke session, judging regressions, and the verdict
- `references/`
  - `metrics.md` - Every metric, its source, its default threshold, and the JSON fields to read
  - `measure-script.md` - The script that measures one build and stops its session
  - `report.md` - The verdict block and the comparison table
  - `revyl-artifact.md` - The result page shared by every revstack skill: what it holds, picking and masking its images, the leak check, the push and the local fallback
  - [Illustration](references/edition.webp) and [paper texture](references/paper.webp) - Original artwork for this skill’s result page
- `metadata.json` - Version and abstract

## When to use

- "Did this build get slower than main?"
- "Measure launch time, memory and FPS for the checkout flow"
- "Compare this build's performance with build <id>"
- "Check the release candidate for perf regressions"
