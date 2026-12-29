# Verify

Checks a change end to end in a bounded Revyl device session, or on a cloud Mac when the platform requires it. The agent reads the diff, drives the flow with the CLI, then tries to break the change with a few edge cases that fit it, and shows the state that answers the main check. A session that merely ran proves nothing. Remembers a failed check in the worktree's Git folder and retests it first next time. Reads `.revyl/verify.md` when the repository has one; `/setup-verify` writes it.

## Structure

- `SKILL.md` - Scope, execution, evidence and what to show
- `references/known-failures.md` - Where failed checks are remembered, what an entry holds and when it's cleared
- `references/revyl-artifact.md` - One observation, evidence links, privacy and the local fallback

## When to use

- "/verify"
- "Verify my change in a cloud browser"
- "Prove this PR works end to end, and try to break it"
- "Check that the new search page works on Android"
- "Verify that https://example.com loads and shows the pricing table"
