# prove

The post-rollout check. Given a merged change and the environment it rolled out to, the agent first confirms that environment really runs a revision containing the change, reading the deployed revision read-only and checking it with `git merge-base --is-ancestor`, and only then checks the change's claim against that deployed build. On staging, dev or a preview the claim is checked by /verify's own instructions; on production nothing but reads happen: finished Revyl runs on that build and plain GET requests to public pages, never a device session. It reports INCONCLUSIVE when the rollout or the evidence is missing, and ends with one verdict, the deployed revision and the links behind it. Before merge, /proof is the command to use.

## Structure

- `SKILL.md` - Authorization and the read-only rules, pinning the change and its claim, confirming the deployed revision, checking the claim per environment, and the verdict
- `references/`
  - `revyl-artifact.md` - The result page shared by every revstack skill: the Revyl artifact, its queries and checks, the self-contained fallback, and the leak check
- `metadata.json` - Version and summary

## When to use

- "/prove"
- "/prove the search fix on production"
- "Did the onboarding change actually ship to staging?"
- "Is the fix from this pull request live, and does it work there?"
