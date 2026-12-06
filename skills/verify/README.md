# Verify

Proves the current change works the way a user would see it. The agent reads the diff, picks the platform (a Revyl cloud browser, iOS simulator, Android emulator or cloud Mac), writes 1 to 4 checks, drives one bounded session step by step with the `revyl` CLI, and ends with one PASS, FAIL or INCONCLUSIVE verdict, the session link and what was checked. Only a check decides the verdict, and every session it starts is stopped.

![A Revyl session page in Safari on a cloud Mac, with a tooltip explaining why a computer run failed](images/verify.png)

*A real /verify run on a cloud Mac in Safari: hovering a failed computer run now says why Revyl ended it. PASS.*

## Structure

- `SKILL.md` - Working out what changed, setup, putting the change where Revyl can reach it, running the checks, the verdict, and what to do on a fail or inconclusive

## When to use

- "/verify"
- "Verify my change in a cloud browser"
- "Prove this PR works end to end"
- "Check that the new search page works on Android"
- "Verify that https://example.com loads and shows the pricing table"
