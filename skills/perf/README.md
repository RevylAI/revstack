# Perf

Measures the same mobile flow on matched devices. Compares relaunch time, CPU, memory, FPS and network calls against a baseline or budget. Shows the measured difference and checks a regression again before calling it.

## Structure

- `SKILL.md` - Scope, execution, evidence and what to show
- `references/`
  - `metrics.md` - Every metric, its source, its default threshold, and the JSON fields to read
  - `measure-script.md` - The script that measures one build and stops its session
  - `report.md` - Evidence behind the observation
  - `revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and abstract

## When to use

- "Did this build get slower than main?"
- "Measure launch time, memory and FPS for the checkout flow"
- "Compare this build's performance with build <id>"
- "Check the release candidate for perf regressions"
