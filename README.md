# revstack

Revyl's slash skills for AI coding agents: each one turns a question about your product into a run on real Revyl cloud browsers, iOS simulators, Android emulators or Macs, and ends with one verdict and the session link.

Skills follow the [Agent Skills](https://skills.sh/) format and drive Revyl with the [`revyl` CLI](https://github.com/RevylAI/revyl-cli).

## Available Skills

### verify

Proves the current change works the way a user would see it, on one bounded Revyl session, and ends with PASS, FAIL or INCONCLUSIVE plus the session link and what was checked.

**Use when:**
- You want to check a change end to end before or after merging
- A pull request needs proof that it works on a real browser, simulator, emulator or Mac
- You need a verdict backed by checks, not by a session that merely ran

**Topics covered:**
- Reading the diff and picking the platform
- Putting the change where Revyl can reach it (preview URL, uploaded build, cloud Mac)
- Writing 1 to 4 checks and reading their verdict fields
- Confirming the environment runs the change, and what to do on a fail or inconclusive

### chaos

Attacks one user flow the way an impatient, distracted user would and reports what broke, with a verdict, the session link and a findings table rated S1 to S4.

**Use when:**
- You want to know what happens on a double click, a reload mid-save, or a closed tab
- A flow writes records, starts paid work or holds a server resource
- You want exactly-once and never-lost checked against the server, not the screen

**Topics covered:**
- Invariants, a tripwire and a budget for paid work
- 5 to 8 attack themes with their CLI commands
- Harness rules, dry runs and smoke sessions before billed runs
- Severity, the report, and cleanup of prefixed test data

### repro

Reproduces a bug report on a Revyl session and returns REPRODUCED, NOT REPRODUCED or INCONCLUSIVE with the minimal steps, a recording, and the logs and requests from around the failure. *(In review: [#3](https://github.com/RevylAI/revstack/pull/3).)*

**Use when:**
- An issue, a Slack message or a failed Revyl run describes a bug you need to see
- You need the minimal steps and evidence before fixing something

**Topics covered:**
- Turning a report into a checkable claim and filling gaps from run summaries and logs
- Matching the reporter's build, device, OS and sign-in
- Recording evidence and trying at most 3 one-change variations

### pin

Turns a passing /verify, or a flow described in words, into a new saved Revyl test, proves it green once, and on request adds it to a workflow and hands back the CI step. *(In review: [#4](https://github.com/RevylAI/revstack/pull/4).)*

**Use when:**
- A flow you just verified should be checked on every pull request
- You want a saved test without ever overwriting an existing one

**Topics covered:**
- Checking the name is free and confirming the test is new
- Proving green from the run summary and video frames
- Adding the test to a workflow and the GitHub Actions hook

### matrix

Runs one iOS or Android flow across a bounded matrix of devices, OS versions, appearance, text size, orientation and accessibility settings, and returns a grid of per-cell verdicts and screenshots. *(In review: [#5](https://github.com/RevylAI/revstack/pull/5).)*

**Use when:**
- A layout or flow must hold on several devices or OS versions
- You want to check dark mode, large text or landscape before release

**Topics covered:**
- Choosing exact device and OS pairs and settings at start
- Replaying the flow per cell with layout and readability checks
- One verdict across the grid

### perf

Compares a build's launch, CPU, memory, FPS and network with a baseline build on one exact device, and fails only on regressions that cross both a relative and an absolute floor and reproduce. *(In review: [#6](https://github.com/RevylAI/revstack/pull/6).)*

**Use when:**
- You suspect a build got slower or heavier
- A release needs a performance check against the previous build

**Topics covered:**
- Timing relaunches against a control
- Streaming and reading finalized performance data
- Thresholds, reproduction and the verdict

### explore

Maps an app with one bounded Revyl exploration, reads the result from the Atlas, and reports screens, flows, crashes, dead ends and unreachable screens with screenshots. *(In review: [#7](https://github.com/RevylAI/revstack/pull/7).)*

**Use when:**
- You want a map of an app you don't know yet
- You want crashes and dead ends found without writing tests

**Topics covered:**
- Starting, polling and bounding one exploration run
- Reading the run's map and classifying what it found
- Confirming a crash once in a short session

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
/verify
```
```
Chaos-test the checkout flow on the preview deployment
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
