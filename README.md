# revstack

Slash skills for verifying on Revyl. Start with `/proof` to plan and check a change on Revyl cloud browsers, iOS simulators, Android emulators or Macs. `/setup-verify` prepares a repository so everyone who clones it gets `/verify`. `/prove` checks one specific claim. `/monitor` runs a fresh, explicitly authorized production check. `/artifact` uses only finished evidence.

Skills follow the [Agent Skills](https://skills.sh/) format and drive Revyl with the [`revyl` CLI](https://github.com/RevylAI/revyl-cli).

## What you get back

“Extra-large text clipped the quantity buttons.” One sentence explains the result. When a picture helps, one masked crop opens the exact finished device session. When the numbers tell the story, the words stand alone. Supporting checks and gaps stay outside the frame.

## See it run

Select a card to open the skill. The first seven show earlier Revyl sessions. The six labeled examples illustrate the newer skills, not live results.

<table>
<tr><td width="50%" valign="top"><a href="skills/proof/README.md"><img src="skills/proof/images/proof.png" alt="/proof: A plan for a pull request and the resulting proof page"></a><br><code>/proof</code> Plan the checks a change needs and bring their evidence together.</td>
<td width="50%" valign="top"><a href="skills/verify/README.md"><img src="skills/verify/images/verify.png" alt="/verify: A short ID returning one matching session"></a><br><code>/verify</code> Check the change in one device session, from short ID to search result.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/chaos/README.md"><img src="skills/chaos/images/chaos.png" alt="/chaos: A conflict after two tabs edit the same record"></a><br><code>/chaos</code> Try interruptions and conflicting edits, then see what the server saved.</td>
<td width="50%" valign="top"><a href="skills/repro/README.md"><img src="skills/repro/images/repro.png" alt="/repro: The title changes after a rename but the breadcrumb stays stale"></a><br><code>/repro</code> Recreate a stale breadcrumb and see whether a reload clears it.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/matrix/README.md"><img src="skills/matrix/images/matrix.png" alt="/matrix: Cart controls clipped at the largest text size"></a><br><code>/matrix</code> Compare the cart across devices and text sizes to spot clipped controls.</td>
<td width="50%" valign="top"><a href="skills/perf/README.md"><img src="skills/perf/images/perf.png" alt="/perf: Relaunch time compared across baseline and candidate builds"></a><br><code>/perf</code> Compare relaunch time on matched devices and confirm a slowdown.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/explore/README.md"><img src="skills/explore/images/explore.png" alt="/explore: A map of ten screens and a crash on the Account tab"></a><br><code>/explore</code> Map the paths through an app and trace a crash to the Account tab.</td>
<td width="50%" valign="top"><a href="skills/hillclimb/README.md"><img src="skills/hillclimb/images/hillclimb.png" alt="/hillclimb: Illustration: median search time falls from 6.1 to 3.8 seconds"></a><br><code>/hillclimb</code> Improve search one change at a time and remeasure against a target.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/stress/README.md"><img src="skills/stress/images/stress.png" alt="/stress: Illustration: the seventh save creates two drafts"></a><br><code>/stress</code> Repeat a save on staging to find the first duplicate write.</td>
<td width="50%" valign="top"><a href="skills/prove/README.md"><img src="skills/prove/images/prove.png" alt="/prove: Illustration: the saved action reopens as Shake instead of Tap"></a><br><code>/prove</code> Reopen a saved action on a candidate build to check the original fix.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/artifact/README.md"><img src="skills/artifact/images/artifact.png" alt="/artifact: Illustration: the undo menu shows Paste instead of Typing"></a><br><code>/artifact</code> Turn a finished session into one linked moment without rerunning it.</td>
<td width="50%" valign="top"><a href="skills/monitor/README.md"><img src="skills/monitor/images/monitor.png" alt="/monitor: Illustration: a private read-only production checkout check"></a><br><code>/monitor</code> Check a live total with explicit approval, then stop before placing an order.</td></tr>
<tr><td width="50%" valign="top"><a href="skills/simulate/README.md"><img src="skills/simulate/images/simulate.png" alt="/simulate: Illustration: a first-time shopper reaches sign-in with no guest option"></a><br><code>/simulate</code> Give a first-time shopper a goal and see where they get stuck.</td></tr>
</table>

## Available Skills

### proof

Plans a pre-merge sweep from the diff. Runs /verify and only the additional checks the change needs within the agreed device-minute budget, one session at a time. Shows the decisive moment, with redacted supporting evidence and a short pull request summary. Never starts /monitor.

**Use when:**
- You want one command that proves a change before you merge it
- A reviewer should see the evidence without rerunning anything
- You want /verify, plus /chaos, /repro or the others when the change calls for them, within a budget

**Topics covered:**
- Planning skills from the diff, reusing finished runs, and the budget (`/proof quick`, `--only`)
- Matching direct evidence to the change and preserving uncertainty
- Collecting screenshots, clips, logs and requests with the CLI, and redaction
- The proof page and the pull request summary, posted only when asked

### verify

Checks a change end to end in a bounded Revyl device session, or on a cloud Mac when the platform requires it. The agent reads the diff, drives the flow with the CLI, then tries to break the change with a few edge cases that fit it, and shows the state that answers the main check. A session that merely ran proves nothing.

**Use when:**
- You want to check a change end to end before or after merging
- A pull request needs proof that it works in a cloud browser, simulator, emulator or Mac
- You need evidence backed by checks, not by a session that merely ran

**Topics covered:**
- Reading the diff and picking the platform
- Putting the change where Revyl can reach it (preview URL, uploaded build, cloud Mac)
- Writing 1 to 4 checks and reading their validation fields
- Picking 2 to 4 edge cases from the diff (one before a commit), trying them in the same session, and saying what each showed
- Remembering a failed check on this machine and retesting it first on the next run
- Confirming the environment runs the change, and what to do on a fail or inconclusive

### setup-verify

Prepares a repository for /verify, once for everyone who works in it. Installs the shared /verify into the repository, writes what it should know about each app to `.revyl/verify.md`, and keeps a verify skill you already have until you decide what happens to it. Starts no session unless you say yes.

**Use when:**
- Everyone who clones the repository should get /verify
- /verify keeps rediscovering how your apps build, sign in or what counts as a pass
- The repository already has its own verify skill

**Topics covered:**
- Finding an existing verify skill in any host's folders, moving its facts, and the choice to replace, rename or keep it
- `.revyl/verify.md`, with one section per app in a monorepo
- What teammates get on clone in Claude Code, Cursor, Codex, OpenCode and Capy, and how to update it

### chaos

Tries interruptions such as a double-click or reload during a save in a bounded Revyl device session. Shows what broke and checks server records before claiming a duplicate write or data loss.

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

Turns a report into an observable claim, follows the reported steps on the matching Revyl device or Mac, then tries up to three variations. Shows what happened, how often and what cleared the problem.

**Use when:**
- An issue, a Slack message or a device session describes a bug you need to see
- You need the minimal steps and evidence before fixing something
- You want to know whether a reported bug still happens on the latest build

**Topics covered:**
- Reading a report into a checkable claim, and pulling evidence from finished sessions and issues
- Confirming the environment runs the code the report is about
- Recordings, logs, requests and screenshots per platform
- What each of the 3 variations changes, and a crash-proof run script

### matrix

Runs the same mobile flow in a fresh device session for each of up to eight configurations. Compares each with the baseline and shows which setting changed the result, such as extra-large text clipping a button.

**Use when:**
- A layout or flow must hold on several devices or OS versions
- You want to check dark mode, large text or landscape before release

**Topics covered:**
- Every axis, its values and its `revyl device start` flag
- Planning cells that change one axis from the baseline, then a dry run and a smoke session
- The script that runs one cell, and judging every cell
- Comparing the same step across device sessions

### perf

Measures the same mobile flow on matched devices. Compares relaunch time, CPU, memory, FPS and network calls against a baseline or budget. Shows the measured difference and checks a regression again before calling it.

**Use when:**
- You suspect a build got slower or heavier
- A release needs a performance check against the previous build

**Topics covered:**
- Pinning the candidate, the baseline, the device and the flow
- Every metric, its source and its default threshold
- The script that measures one build and stops its session
- Comparing measurements and confirming regressions

### explore

Maps a build in one bounded Revyl exploration. Traces crashes, dead ends and suspicious states to the explorer’s device session, confirms a crash once and shows where the path stopped.

**Use when:**
- You want a map of an app you don't know yet
- You want crashes and dead ends found without writing tests

**Topics covered:**
- Starting, polling and cancelling one bounded exploration
- Reading what the explorer found, with signed links stripped
- Telling a crash, a dead end, an unreachable screen and a suspicious state apart, and confirming a crash
- Linking the decisive state to its explorer session

### monitor

Checks one visible result on the exact live production app in a fresh Revyl device session. Requires explicit approval of the journey, target and session and time limits. One check by default, or a few paced repeats. Stops before any write, releases the device and returns the observation privately. No scheduling or publication.

For example, check that the total appears on a read-only checkout preview. Stop before placing an order. If opening checkout would change state, don't open it.

### prove

Checks one specific claim about a change on an identified candidate or verified rollout. Uses a prior failure or a concrete example that could disprove the change, and shows what actually happened. Production uses only existing evidence; a deployed commit alone proves nothing about behavior.

Use /verify for the execution itself and /proof for a wider review of the diff. For a fresh production observation, request /monitor separately.

### simulate

Gives one simulated user a background and a goal, not a script, on a non-production build. Drives one bounded Revyl device session by what that user can see, stops at success, genuine confusion or a boundary, and explains what this one simulated user did, not what all users do.

**Use when:**
- You want to see whether someone new to a screen can reach a goal without being told the steps
- A flow works when scripted, but you suspect a first-time user would take a wrong turn

**Topics covered:**
- Turning an app, environment, background, goal, constraints and budget into one agreed run
- Acting on visible cues one step at a time, and backtracking the way a person would
- Stopping at success, genuine confusion or a boundary, and cleaning up the session
- Explaining one observed journey without claims about all users

### hillclimb

Improves one user-visible goal on a non-production target or locally. Measures the baseline, changes one cause at a time, keeps only improvements beyond noise that preserve the guardrails, and shows the final remeasurement against the target.

**Use when:**
- A flow is too slow, a check flakes, or a screen holds too much memory, and you want proven fixes
- You want each change measured before it's kept

**Topics covered:**
- Goal, target, guardrails, budget and noise floor
- Snapshot and undo that never discard unrelated work
- Final remeasurement and stop rules

### stress

Repeats the same flow in one bounded non-production device session, never in parallel. Checks each pass for broken behavior, duplicate writes, errors, slowdown and memory growth. Shows the first break or how many passes actually held.

**Use when:**
- You want to know whether a flow drifts, duplicates or leaks when it runs again and again
- A save, list or upload works once and you suspect it doesn't the tenth time

**Topics covered:**
- Invariants checked after every pass, with default thresholds
- A bounded loop script with cleanup in an `EXIT` trap
- Stop conditions and per-pass evidence

### artifact

Turns finished device sessions, saved evidence and earlier revstack run folders into one clear observation with a linked crop when useful. Never runs a flow. Reuses a matching page or produces a local file or organization-only artifact without strengthening the evidence.

**Use when:**
- A run finished without a page, or several runs should share one page
- A reviewer needs the evidence in one place without rerunning anything

**Topics covered:**
- Reading finished device reports and saved run folders
- Preserving source limitations
- Session report links, screenshots and the local fallback

## Installation

```bash
npx skills add revylai/revstack
```

To install a single skill:

```bash
npx skills add revylai/revstack --skill chaos
```

To set up a repository for your whole team, run this from its root, then ask your agent for `/setup-verify`:

```bash
npx skills add revylai/revstack --skill setup-verify
```

The repository is also a plugin for Claude Code, Cursor and Capy:

- **Claude Code:** `/plugin marketplace add RevylAI/revstack`, then `/plugin install revstack@revstack`.
- **Cursor:** in **Customize**, add a plugin **From GitHub Repository** with `https://github.com/RevylAI/revstack`.
- **Capy:** under Settings → MCP & plugins, choose Add → **From GitHub repository** with `https://github.com/RevylAI/revstack`, then click **Sync** after each update.

The skills run the `revyl` CLI. Install it (`curl -fsSL https://revyl.com/install.sh | sh`, `brew install RevylAI/tap/revyl` or `uv tool install revyl`) and sign in with `revyl auth login`, or set `REVYL_API_KEY` to a key from Revyl (Settings → API keys). `revyl auth status` checks the sign-in. Sessions are billed to that key's organization.

## Usage

Skills are available once installed. The agent uses them when a task matches, or when you call one by name.

### Narrow the focus in plain language

Name the exact target and what counts as success. Add the time window, source, limits or exclusions that matter. These are requests to the agent, not new `revyl` CLI flags. If the scope is ambiguous the agent asks; if a signal is missing it reports the gap rather than checking something else.

```text
/hillclimb Store on Android staging. Only time Search tap to first result. Target median under 2 seconds. No backend edits.
/stress Notes iOS staging, save a draft 8 times. Focus on duplicate writes and stop on the first duplicate.
/prove PR 412 on staging. Check only that the iOS editor reopens the saved Shake step. Finished sessions from the last hour only.
/simulate Store iOS staging. A first-time shopper finds shoes under $100 and reaches checkout without an account. Don't pay. 20 actions max.
/artifact local from .verify/stress/drafts. Show only the duplicate row on pass 7.
/monitor Store web production. Open the read-only checkout preview at the URL I provided. Confirm the total is visible and stop before Place order. I authorize one session, five minutes total.
```

**Examples:**
```
/setup-verify
```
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

Every skill follows [docs/CONVENTIONS.md](docs/CONVENTIONS.md): the `revyl` CLI is the only runtime, the environment is picked from facts (production is view-only), sessions are bounded and always stopped, artifacts are publishable as written, and each observation is tied to its evidence. Run `node scripts/check.mjs` before opening a pull request. [CODEOWNERS](.github/CODEOWNERS) names who reviews each skill; the Verify team owns `/verify`.

## License

MIT
