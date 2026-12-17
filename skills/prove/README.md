# prove

Checks one specific claim about a change on an identified candidate or verified rollout. Uses a prior failure or a concrete example that could disprove the change, and shows what actually happened. Production uses only existing evidence; a deployed commit alone proves nothing about behavior.

## Structure

- `SKILL.md` - Claim, counterexample, candidate or deployment, and direct evidence
- `references/`
  - `revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and summary

## When to use

- "/prove PR 412 on staging, iOS editor only. Check that the saved Shake step reopens. Use finished device sessions from the last hour only; don't start a device."
- "/prove"
- "/prove the search fix on production"
- "Does the candidate build fix the blank screen after onboarding?"
- "Is the fix from this pull request live, and does it work there?"
