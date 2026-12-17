# Explore

Maps a build in one bounded Revyl exploration. Traces crashes, dead ends and suspicious states to the explorer’s device session, confirms a crash once and shows where the path stopped.

## Structure

- `SKILL.md` - Scope, execution, evidence and what to show
- `references/`
  - `run-script.md` - Starting, polling and cancelling one exploration
  - `reading-results.md` - The commands and JSON fields that describe what the explorer found, and the filter that strips signed links
  - `classify.md` - How to tell a crash, a dead end, an unreachable screen and a suspicious state apart, and how to confirm a crash
  - `report.md` - Evidence behind the observation
  - `revyl-artifact.md` - One observation, evidence links, privacy and the local fallback
- `metadata.json` - Version and abstract

## When to use

- "Explore my app and tell me what's broken"
- "Map every screen in this build"
- "Find dead ends and crashes in the new release"
- "Is anything unreachable in the settings area?"
