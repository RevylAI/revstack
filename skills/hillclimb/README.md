# hillclimb

Improves one goal a person can see, such as a flow's time, a check's pass rate or a screen's memory, from first principles and bottom up. The agent states the goal and measures a baseline with the `revyl` CLI on a Revyl cloud browser, iOS simulator or Android emulator (or on this machine when the metric is local), breaks the number into its parts, and changes the one part that matters most. Each attempt is one bounded change, remeasured under the same conditions, kept only when the numbers beat the noise and every guardrail holds, and otherwise reverted by reversing that attempt's own diff, never the person's other work. It stops on the target, the budget or no progress, and ends with PASS, FAIL or INCONCLUSIVE, the session links and a climb table of every attempt.

## Structure

- `SKILL.md` - Authorization and bounds, the goal and baseline, finding the cause, one change at a time, stop rules and the verdict
- `references/`
  - `climb.md` - Snapshot and undo that never touch unrelated work, a measurement script, and the climb table
  - `revyl-artifact.md` - The result page shared by every revstack skill: the Revyl artifact, its queries and checks, the self-contained fallback, and the leak check
- `metadata.json` - Version and summary

## When to use

- "/hillclimb the search flow's time on the preview, target under 4 s"
- "Get the onboarding check passing reliably, one fix at a time"
- "Hill-climb the list screen's memory on Android without breaking the flow"
- "Make checkout faster, but keep only changes you can prove"
