# hillclimb

Improves one user-visible goal on a non-production target or locally. Measures the baseline, changes one cause at a time, keeps only improvements beyond noise that preserve the guardrails, and shows the final remeasurement against the target.

## Structure

- `SKILL.md` - Scope, execution, evidence and what to show
- `references/`
  - `climb.md` - Snapshot and undo that never touch unrelated work, a measurement script, and the measurement record
  - `revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and summary

## When to use

- "/hillclimb Store on Android staging. Only improve the time from tapping Search to the first result. Target a median under 2 seconds, keep the same results and don't edit the backend."
- "/hillclimb the search flow's time on the preview, target under 4 s"
- "Get the onboarding check passing reliably, one fix at a time"
- "Hill-climb the list screen's memory on Android without breaking the flow"
- "Make checkout faster, but keep only changes you can prove"
