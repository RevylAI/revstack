# Explore

Maps an app build and finds where it breaks without anyone writing a test. The agent starts one bounded Revyl exploration with the `revyl` CLI, holds it to its time limit, reads the screens, transitions and flows the explorer found from the Atlas, and sorts them into crashes, dead ends, unreachable screens and suspicious states, each with a screenshot. It confirms a crash once in a short session and ends with one verdict.

![/explore card: the prompt /explore the Android build, its three steps, a map of 10 screens with the Account tab crash in red, the crash dialog, and a FAIL badge](images/explore.png)

*/explore mapped 10 screens and found that tapping Account crashes the Android app, 2 of 2.*

## Structure

- `SKILL.md` - Authorization and bounds, pinning the build and the change, running, reading and classifying, and the verdict
- `references/`
  - `run-script.md` - Starting, polling and cancelling one exploration
  - `reading-results.md` - The commands and JSON fields that describe what the explorer found, and the filter that strips signed links
  - `classify.md` - How to tell a crash, a dead end, an unreachable screen and a suspicious state apart, and how to confirm a crash
  - `report.md` - The verdict block and the findings table
  - `revyl-artifact.md` - The result page shared by every revstack skill: what it holds, picking and masking its images, the leak check, the push and the local fallback
  - [Illustration](references/edition.webp) and [paper texture](references/paper.webp) - Original artwork for this skill’s result page
- `metadata.json` - Version and abstract

## When to use

- "Explore my app and tell me what's broken"
- "Map every screen in this build"
- "Find dead ends and crashes in the new release"
- "Is anything unreachable in the settings area?"
