# simulate

Gives one simulated user a background and a goal, not a script, on a non-production build. Drives one bounded Revyl device session by what that user can see, stops at success, genuine confusion or a boundary, and explains what this one simulated user did, not what all users do.

## Structure

- `SKILL.md` - Agreeing on the person and the goal, acting on visible cues, stop rules, cleanup and what to show
- `references/revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and summary

## When to use

- "/simulate Store iOS staging build. A first-time shopper who has never used the app. Find shoes under $100 and reach checkout without an account. Don't pay."
- "/simulate the preview of this PR as someone who only uses search. Can they find the return policy?"
- "Simulate a new user on the dev build trying to change their notification settings"
- "Would a first-time visitor figure out how to book a demo on the staging site? 15 actions max."
