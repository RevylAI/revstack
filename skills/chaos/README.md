# Chaos

Tries interruptions such as a double-click or reload during a save in a bounded Revyl device session. Shows what broke and checks server records before claiming a duplicate write or data loss.

## Structure

- `SKILL.md` - Scope, execution, evidence and what to show
- `references/probes.md` - Every attack with its CLI command and the invariant it tests, plus key and second-tab notes
- `references/harness.md` - Harness rules, the checks to run before calling a finding, and what the CLI can't do yet
- `references/run-script.md` - A crash-proof example run script with an `EXIT`-trap cleanup
- `references/report.md` - Severity and supporting evidence
- `references/revyl-artifact.md` - One observation, evidence links, privacy and the local fallback

## When to use

- "/chaos"
- "/chaos the checkout flow on the preview"
- "Try to break sign-up: double-click, refresh mid-save, close the tab"
- "What happens if a user double-clicks Delete here?"
- "Chaos-test my change before I merge it"
