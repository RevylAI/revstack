# artifact

Turns runs that already happened into one concise Revyl result. Given revstack run folders, Revyl session ids, test or workflow runs, or verdicts from earlier in the conversation, the agent reads them with the `revyl` CLI, keeps each verdict as it was, picks the screenshots that prove it, merges the limitations, and builds one page with the overall verdict and the authenticated report link of every session. It publishes the page as a Revyl artifact inside the person's organization, or writes a self-contained local HTML file, and never reruns a test, starts a session or makes anything public.

## Structure

- `SKILL.md` - Authorization, gathering sources, the overall verdict, what the page adds, and the hand-back
- `references/`
  - `sources.md` - Which fields to read from sessions, test and workflow runs and revstack run folders, and fetching a validation's screenshot
  - `revyl-artifact.md` - The result page shared by every revstack skill: the Revyl artifact, its queries and checks, the self-contained fallback, and the leak check
- `metadata.json` - Version and summary

## When to use

- "/artifact"
- "/artifact .verify/stress/20261214T101500Z"
- "Turn the last /prove and /stress runs into one Revyl page"
- "Make a result page from this session, but keep it local"
