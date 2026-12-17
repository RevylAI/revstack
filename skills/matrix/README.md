# Matrix

Runs the same mobile flow in a fresh device session for each of up to eight configurations. Compares each with the baseline and shows which setting changed the result, such as extra-large text clipping a button.

## Structure

- `SKILL.md` - Scope, execution, evidence and what to show
- `references/`
  - `axes.md` - Every axis, its values, its `revyl device start` flag, and per-platform limits
  - `cell-script.md` - The script that runs one cell, how to read each step's JSON, and session cleanup
  - `report.md` - Evidence behind the observation
  - `revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and abstract

## When to use

- "Run the checkout flow across devices"
- "Check the sign-up screen in dark mode and at the largest text size"
- "Does onboarding work on iOS 18 and an iPad?"
- "Test this screen in landscape and with bold text on Android"
