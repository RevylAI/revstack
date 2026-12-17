# stress

Repeats the same flow in one bounded non-production device session, never in parallel. Checks each pass for broken behavior, duplicate writes, errors, slowdown and memory growth. Shows the first break or how many passes actually held.

## Structure

- `SKILL.md` - Scope, execution, evidence and what to show
- `references/`
  - `loop-script.md` - A bounded loop script with an `EXIT`-trap cleanup, and how to read each pass
  - `revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and summary

## When to use

- "/stress Notes on iOS staging. Save a draft 8 times, one new draft per pass. Focus on duplicate writes. Stop on the first duplicate. Don't send anything."
- "/stress the save-draft flow on staging"
- "Run sign-up 20 times in a row on the preview and tell me if anything drifts"
- "Does adding to the cart hold up when it repeats on the dev build?"
- "Stress the Android checkout flow on staging, 15 passes"
