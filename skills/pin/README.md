# pin

Keeps a flow that passed once checked from then on. The agent writes the flow as a Revyl test in YAML, proves the build holds the change, saves it as a new test with the `revyl` CLI (never overwriting one with the same name), runs it once to prove it is green, reads a frame of each check, and on request adds it to a Revyl workflow and hands back the GitHub Actions job that re-runs it on every pull request. It ends with PINNED, NOT PINNED or INCONCLUSIVE, the test id, the green run's link and the CI hook.

## Structure

- `SKILL.md` - The rules and the end-to-end workflow, from evidence to a pinned test
- `references/`
  - `yaml.md` - A complete test, the block types and the rules that keep a test honest
  - `green-run.md` - Reading a frame per check, and what to do with a red run
  - `ci.md` - The GitHub Actions job that runs the workflow on every pull request
- `metadata.json` - Version and summary

## Requirements

- The `revyl` CLI, signed in with `revyl auth login` or `REVYL_API_KEY`
- A Revyl project in the repository (`.revyl/config.yaml`)
- `jq`, and `ffmpeg` to read frames from the run's video

## When to use

- "Pin this flow so it stays green"
- "Turn that /verify into a test"
- "Add the guest checkout flow to CI"
- "Make a Revyl test for opening settings and launching Chrome, and run it once"
