# Chaos

Attacks one user flow end to end the way an impatient, distracted user would, on a Revyl cloud browser, iOS simulator or Android emulator driven step by step with the `revyl` CLI. Plain `/chaos` reads the current change (the branch's diff or its pull request), picks the riskiest user flow it touches and aims the attacks at what changed; `/chaos <flow>` attacks the flow you name. It writes down what must stay true (exactly once, never silently lost, recoverable, consistent, released, contained), then double-clicks, re-clicks slowly, reloads and goes back mid-operation, closes the tab or kills the app, rotates the device, revokes permissions, types bad input and opens stale links. It judges every probe from the server's state, not the screen, cleans up its own test data, and ends with one PASS, FAIL or INCONCLUSIVE verdict, the session link and a findings table rated S1 to S4.

![/chaos card: the prompt /chaos the create-test flow, its three steps, a probe list with three failures including an S2 overwrite, the two-tab conflict dialog, and a FAIL badge](images/chaos.png)

*/chaos found that creating a test from YAML with an existing name overwrites that test (S2), plus four smaller findings.*

## Structure

- `SKILL.md` - The workflow: authorization and bounds, picking the flow from the diff or the ask, invariants and tripwire, environment and sign-in, running and judging probes, cleanup and the verdict
- `references/probes.md` - Every attack with its CLI command and the invariant it tests, plus key and second-tab notes
- `references/harness.md` - Harness rules, the checks to run before calling a finding, and what the CLI can't do yet
- `references/run-script.md` - A crash-proof example run script with an `EXIT`-trap cleanup
- `references/report.md` - The severity scale and the report template
- `references/revyl-artifact.md` - The result page shared by every revstack skill: what it holds, picking and masking its images, the leak check, the push and the local fallback
- [Illustration](references/edition.webp) and [paper texture](references/paper.webp) - Original artwork for this skill’s result page

## When to use

- "/chaos"
- "/chaos the checkout flow on the preview"
- "Try to break sign-up: double-click, refresh mid-save, close the tab"
- "What happens if a user double-clicks Delete here?"
- "Chaos-test my change before I merge it"
