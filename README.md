# revstack

Slash skills for verifying on Revyl. Each one turns a question about your product into a run on Revyl cloud browsers, iOS simulators, Android emulators or Macs, and ends with one verdict and the session link. Start with `/proof`: it plans which of the others your change needs, runs them, and hands back one proof page.

Skills follow the [Agent Skills](https://skills.sh/) format and drive Revyl with the [`revyl` CLI](https://github.com/RevylAI/revyl-cli).

## See it run

Every image is from a real run on Revyl.

<table>
<tr><td width="50%" valign="top"><a href="skills/proof/README.md"><img src="skills/proof/images/proof.png" alt="A /proof page published as a Revyl artifact: the verdict, the checks and session media from the run"></a><br><b>/proof</b>: background tabs now come to the front in Revyl web sessions, PASS, with every check, session screenshot and clip bound to its session report.</td><td width="50%" valign="top"><a href="skills/verify/README.md"><img src="skills/verify/images/verify.png" alt="A Revyl session page in Safari on a cloud Mac, with a tooltip explaining why a computer run failed"></a><br><b>/verify</b>: hovering a failed computer run now says why Revyl ended it. PASS.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/chaos/README.md"><img src="skills/chaos/images/chaos.png" alt="A version-conflict dialog in a test editor after the same test was edited in two tabs"></a><br><b>/chaos</b>: editing one test in two tabs raises the conflict dialog, but its diff covers only the steps, and Keep Mine put back the test's old name (S3, 2 of 2).</td><td width="50%" valign="top"><a href="skills/repro/README.md"><img src="skills/repro/images/repro.png" alt="A workflow page whose title shows the new name while the breadcrumb still shows the old one"></a><br><b>/repro</b>: after a workflow is renamed, the title updates but the breadcrumb keeps the old name until a reload. REPRODUCED, 2 of 2.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/matrix/README.md"><img src="skills/matrix/images/matrix.png" alt="A grid of one shop and cart flow on an iOS simulator at baseline, dark, extra-large text and landscape"></a><br><b>/matrix</b>: at the largest text size the cart's quantity buttons are clipped and the tab labels truncated. FAIL, 2 of 2.</td><td width="50%" valign="top"><a href="skills/perf/README.md"><img src="skills/perf/images/perf.png" alt="A /perf artifact with a FAIL verdict, six metric tiles and a relaunch-time chart for baseline and candidate runs"></a><br><b>/perf</b>: relaunch got 31% slower on the candidate build (2,259 to 2,955 ms median) while CPU, memory and FPS stayed within thresholds. FAIL.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/explore/README.md"><img src="skills/explore/images/explore.png" alt="An Android home screen with the dialog &quot;bug-bazaar keeps stopping&quot;"></a><br><b>/explore</b>: tapping the Account tab crashes the app, confirmed in a second short session. FAIL, 2 of 2.</td></tr>
</table>

## Available Skills

### proof

The top-level "prove my change" command. It reads the diff, plans which of the skills below the change needs, states the plan and a device-minute budget before anything billed, runs each skill by its own instructions, and publishes one proof page as a Revyl artifact in your organization (or a self-contained HTML file when your CLI can't) with an overall verdict, each skill's checks, and a short summary for the pull request.

**Use when:**
- You want one command that proves a change before you merge it
- A reviewer should see the evidence without rerunning anything
- You want /verify, plus /chaos, /repro or the others when the change calls for them, within a budget

**Topics covered:**
- Planning skills from the diff, reusing finished runs, and the budget (`/proof quick`, `--only`)
- The overall verdict: FAIL if any skill fails on the change, PASS only if every planned skill passes
- Collecting screenshots, clips, logs and requests with the CLI, and redaction
- The proof page and the pull request summary, posted only when asked

### verify

Proves the current change works the way a user would see it, on one bounded Revyl session, and ends with PASS, FAIL or INCONCLUSIVE plus the session link and what was checked.

**Use when:**
- You want to check a change end to end before or after merging
- A pull request needs proof that it works in a cloud browser, simulator, emulator or Mac
- You need a verdict backed by checks, not by a session that merely ran

**Topics covered:**
- Reading the diff and picking the platform
- Putting the change where Revyl can reach it (preview URL, uploaded build, cloud Mac)
- Writing 1 to 4 checks and reading their verdict fields
- Confirming the environment runs the change, and what to do on a fail or inconclusive

### chaos

Attacks the user flow your current change touches, or one you name, the way an impatient, distracted user would, and reports what broke, with a verdict, the session link and a findings table rated S1 to S4 mapped to the changed files.

**Use when:**
- You want to know what your change does on a double click, a reload mid-save, or a closed tab before you merge it
- A flow writes records, starts paid work or holds a server resource
- You want exactly-once and never-lost checked against the server, not the screen

**Topics covered:**
- Picking the riskiest flow from the diff, or taking the one you name
- Invariants, a tripwire and a budget for paid work
- 5 to 8 attack themes with their CLI commands
- Harness rules, dry runs and smoke sessions before billed runs
- Severity, the report, and cleanup of prefixed test data

### repro

Reproduces a bug report on a Revyl cloud browser, iOS simulator, Android emulator or cloud Mac, tries at most 3 one-change variations, and returns REPRODUCED, NOT REPRODUCED or INCONCLUSIVE with the minimal steps, how often they trigger the bug, a recording, and the logs and requests from around the failure.

**Use when:**
- An issue, a Slack message or a failed Revyl run describes a bug you need to see
- You need the minimal steps and evidence before fixing something
- You want to know whether a reported bug still happens on the latest build

**Topics covered:**
- Reading a report into a checkable claim, and pulling evidence from failed runs, sessions and issues
- Confirming the environment runs the code the report is about
- Recordings, logs, requests and screenshots per platform
- What each of the 3 variations changes, and a crash-proof run script

### matrix

Runs one iOS or Android flow across up to 8 cells around one baseline (device and OS pairs, appearance, text size, orientation, accessibility, locale), checks layout and readability in each against the baseline, and returns one verdict and a grid of per-cell results with screenshots.

**Use when:**
- A layout or flow must hold on several devices or OS versions
- You want to check dark mode, large text or landscape before release

**Topics covered:**
- Every axis, its values and its `revyl device start` flag
- Planning cells that change one axis from the baseline, then a dry run and a smoke session
- The script that runs one cell, and judging every cell
- The verdict block and the per-cell grid

### perf

Compares a build's relaunch time, CPU, memory, FPS and network calls with a baseline build on the same exact device, and fails only on a regression that crosses both a relative and an absolute floor and reproduces on a rerun. It ends with one verdict and a table of numbers with deltas.

**Use when:**
- You suspect a build got slower or heavier
- A release needs a performance check against the previous build

**Topics covered:**
- Pinning the candidate, the baseline, the device and the flow
- Every metric, its source and its default threshold
- The script that measures one build and stops its session
- Comparing, judging regressions, and the comparison table

### explore

Maps an app build with one bounded Revyl exploration, reads the screens, transitions and flows it found from the Atlas, and sorts them into crashes, dead ends, unreachable screens and suspicious states, each with a screenshot. It confirms a crash once in a short session and ends with one verdict.

**Use when:**
- You want a map of an app you don't know yet
- You want crashes and dead ends found without writing tests

**Topics covered:**
- Starting, polling and cancelling one bounded exploration
- Reading what the explorer found, with signed links stripped
- Telling a crash, a dead end, an unreachable screen and a suspicious state apart, and confirming a crash
- The verdict block and the findings table

## Installation

```bash
npx skills add revylai/revstack
```

To install a single skill:

```bash
npx skills add revylai/revstack --skill chaos
```

The repository is also a plugin for Claude Code, Cursor and Capy:

- **Claude Code:** `/plugin marketplace add RevylAI/revstack`, then `/plugin install revstack@revstack`.
- **Cursor:** in **Customize**, add a plugin **From GitHub Repository** with `https://github.com/RevylAI/revstack`.
- **Capy:** under Settings → MCP & plugins, choose Add → **From GitHub repository** with `https://github.com/RevylAI/revstack`, then click **Sync** after each update.

The skills run the `revyl` CLI. Install it (`curl -fsSL https://revyl.com/install.sh | sh`, `brew install RevylAI/tap/revyl` or `uv tool install revyl`) and sign in with `revyl auth login`, or set `REVYL_API_KEY` to a key from Revyl (Settings → API keys). `revyl auth status` checks the sign-in. Sessions are billed to that key's organization.

## Usage

Skills are available once installed. The agent uses them when a task matches, or when you call one by name.

**Examples:**
```
/proof
```
```
/verify
```
```
/chaos
```
```
Prove this PR works on Android
```

## Skill Structure

Each skill contains:
- `SKILL.md` - Instructions for the agent
- `references/` - Supporting documentation
- `metadata.json` - Version and metadata
- `README.md` - Human-readable overview

Every skill follows [docs/CONVENTIONS.md](docs/CONVENTIONS.md): the `revyl` CLI is the only runtime, the environment is picked from facts (production is view-only), sessions are bounded and always stopped, artifacts are publishable as written, and every run ends with one PASS, FAIL or INCONCLUSIVE verdict and the session link. Run `node scripts/check.mjs` before opening a pull request. [CODEOWNERS](.github/CODEOWNERS) names who reviews each skill; the Verify team owns `/verify`.

## License

MIT
