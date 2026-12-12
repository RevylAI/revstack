# Verify

Proves the current change works the way a user would see it. The agent reads the diff, picks the platform (a Revyl cloud browser, iOS simulator, Android emulator or cloud Mac), writes 1 to 4 checks, drives one bounded session step by step with the `revyl` CLI, and ends with one PASS, FAIL or INCONCLUSIVE verdict, the session link and what was checked. Only a check decides the verdict, and every session it starts is stopped.

![/verify card: the prompt /verify, its three steps, four passing checks for finding a session by its ID, and the masked Sessions search screenshot with a PASS badge](images/verify.png)

*/verify proved Sessions search finds a session by its short or full ID: 4 checks, PASS.*

## Structure

- `SKILL.md` - Working out what changed, setup, putting the change where Revyl can reach it, running the checks, the verdict, and what to do on a fail or inconclusive
- `references/revyl-artifact.md` - The result page shared by every revstack skill: what it holds, picking and masking its images, the leak check, the push and the local fallback
- [Illustration](references/edition.webp) and [paper texture](references/paper.webp) - Original artwork for this skill’s result page

## When to use

- "/verify"
- "Verify my change in a cloud browser"
- "Prove this PR works end to end"
- "Check that the new search page works on Android"
- "Verify that https://example.com loads and shows the pricing table"
