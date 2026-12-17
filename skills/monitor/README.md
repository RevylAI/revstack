# monitor

Checks one visible result on the exact live production app in a fresh Revyl device session. Requires explicit approval of the journey, target and session and time limits. One check by default, or a few paced repeats. Stops before any write, releases the device and returns the observation privately. No scheduling or publication.

## Structure

- `SKILL.md` - Explicit authorization, safe live steps, hard limits, cleanup and private observations
- `references/revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and summary

## When to use

- "/monitor Store web production. Open the read-only checkout preview at the URL I provided. Confirm the total is visible and stop before Place order. I authorize one session, five minutes total."
- "/monitor the specified production iOS catalog build. I approve two five-minute sessions ten minutes apart, 15 minutes total. Check the public Search field and stop on a mismatch."
- "Check the public pricing page at this exact production URL. I authorize one view-only web session for five minutes. Is the monthly price visible?"
