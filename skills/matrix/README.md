# Matrix

Runs one mobile flow across the devices and settings your users actually have, and finds the cells where it breaks: a button pushed off screen at the largest text size, a label that vanishes in dark mode, a layout that falls apart in landscape, a crash on one OS version. The agent plans up to 8 cells around one baseline, starts each Revyl cloud device with that cell's settings before the app opens, replays the flow with the `revyl` CLI, checks layout and readability against the baseline, and ends with one verdict and a grid of per-cell results with screenshots.

![/matrix card: the prompt /matrix the cart flow, its three steps, and a grid of four iOS cart screenshots where the extra-large text cell is outlined red, with a FAIL badge](images/matrix.png)

*/matrix caught clipped cart buttons at the largest text size; dark mode and landscape didn't apply to this app.*

## Structure

- `SKILL.md` - Authorization and bounds, pinning the build and the change, planning, the dry run and smoke session, judging cells, and the verdict
- `references/`
  - `axes.md` - Every axis, its values, its `revyl device start` flag, and per-platform limits
  - `cell-script.md` - The script that runs one cell, how to read each step's JSON, and saved-test cells
  - `report.md` - The verdict block and the per-cell grid
  - `revyl-artifact.md` - The result page shared by every revstack skill: what it holds, picking and masking its images, the leak check, the push and the local fallback
  - [Illustration](references/edition.webp) and [paper texture](references/paper.webp) - Original artwork for this skill’s result page
- `metadata.json` - Version and abstract

## When to use

- "Run the checkout flow across devices"
- "Check the sign-up screen in dark mode and at the largest text size"
- "Does onboarding work on iOS 18 and an iPad?"
- "Test this screen in landscape and with bold text on Android"
