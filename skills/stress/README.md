# stress

Checks whether one flow holds up when it runs again and again. The person names the flow and a non-production environment; the agent runs that flow a bounded number of times in a row (10 by default, at most 25) on one Revyl cloud browser, iOS simulator or Android emulator session with the `revyl` CLI, and after every pass checks that it still works, wrote exactly once, raised no server errors, and didn't get slower or hold on to memory. Where /chaos varies the interruption, /stress keeps the flow fixed and varies only how many times it has run. It never targets production, never runs passes in parallel and never generates load. It deletes its own prefixed test data and ends with PASS, FAIL or INCONCLUSIVE, the session link and a table of every pass.

## Structure

- `SKILL.md` - Authorization and bounds, the flow, environment and invariants, running and stopping the passes, and the verdict
- `references/`
  - `loop-script.md` - A bounded loop script with an `EXIT`-trap cleanup, and how to read each pass
  - `revyl-artifact.md` - The result page shared by every revstack skill: the Revyl artifact, its queries and checks, the self-contained fallback, and the leak check
- `metadata.json` - Version and summary

## When to use

- "/stress the save-draft flow on staging"
- "Run sign-up 20 times in a row on the preview and tell me if anything drifts"
- "Does adding to the cart hold up when it repeats on the dev build?"
- "Stress the Android checkout flow on staging, 15 passes"
