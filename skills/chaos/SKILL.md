---
name: chaos
description: Use on "/chaos", "chaos-test <flow>", "try to break <flow>", "hammer the sign-up flow" or "what happens if a user double-clicks / refreshes / closes the app here". It attacks one user flow end to end the way an impatient, distracted user would, on a Revyl cloud browser, iOS simulator or Android emulator driven step by step with the revyl CLI, with double and slow re-clicks, reloads and back mid-operation, closing the tab or killing the app mid-operation, rotation, permissions and notifications mid-flow, bad input and stale links. It ends with one verdict, pass, fail or inconclusive, the session link, and a findings table with repro steps, evidence and severity.
---

# /chaos

Find out how one flow holds up when a user does everything the happy path doesn't: clicks twice, reloads while it saves, closes the tab halfway, kills the app, rotates the phone, denies a permission, types nonsense, or comes back to a link that no longer exists. You drive the flow like a user with the `revyl` CLI, one command per step, attack it on purpose, check what must stay true after each attack, and end with one verdict and a list of what broke.

Pass `--json` and `--intent "<what this step is for>"` on every `revyl` call. On a non-zero exit, `device` and `app` commands may print the reason only on stderr, so read both. `revyl device --help` lists every command.

## What invoking /chaos authorizes, and what it never does

- **One flow per run, one session at a time.** Invoking /chaos is the go-ahead for the sessions this run needs, one at a time, for at most 20 minutes of attacks (45 if the person asks for more). Sessions are billed. A probe that needs two sessions at once needs the person's word first.
- **User-level only.** /chaos does what one person with a browser or a phone could do. It never load-tests, floods, scans, kills servers, or injects faults into infrastructure. "Rapid" means a user's rapid: at most 5 repeats of one action.
- **Never on production data.** Attack a preview deployment, a dev or staging environment, or a build. If the only place the flow runs is production, stop and say so; /verify can check production view-only.
- **Writes only test data the ask covers.** Every record a run creates carries the run's prefix (`chaos-<run-id>-`), and the run deletes what it created before it reports. Give records suffixes no other record contains (`-dbl`, `-del`, never `-base` beside `-base2`): searches and described taps match substrings.
- **Paid work has a budget.** Never press anything that sends email, invites or messages to real people, spends money, or starts paid work (a test run, a workflow run, a device, a build) unless that is the flow under test and the person said how many. Then that number is the budget: the first N starts are allowed, and the run stops at the next one.
- **Paid work never outlives the run.** Record every session id and every run id the moment you get it. When the run ends, for any reason, stop or cancel each one that isn't in a terminal state, and read it back to confirm.
- **Never fabricate a finding or a pass.** A probe that didn't run, or whose evidence is ambiguous, is inconclusive. Report what the evidence shows, with the caveat when the harness rather than the product may explain it.
- **Secrets:** passwords, API keys, sign-in links and private preview hosts never go into step text, arguments you'd publish, logs, artifacts or the report. Step text is sent to Revyl and printed. Type a secret with `type --text-env <VARIABLE NAME>`. CLI output, start errors included, can print the target host as a bare hostname, not only as a URL, so filter the hostname out of everything you keep. Revyl's Sessions list names a session after its web app, so mask that list in screenshots when the target is private.

## 1. Pin the flow, its invariants and its tripwire

Before you start a session, write down:

1. **The flow:** where it starts, the user's steps, the visible end state, the records it writes and how to delete them.
2. **The invariants**, what must stay true after any attack. Most flows share these:
   - **Exactly once:** one user intent creates one record, sends one request that changes state, starts one run, charges once.
   - **Never silently lost:** if the app says it saved, the server has it; if it didn't, the user is told and keeps their input.
   - **Recoverable:** after an error, the user can retry without a reload; nothing stays stuck on a spinner or a disabled button.
   - **Consistent:** after a reload, the UI and the server agree.
   - **Released:** when the user leaves mid-operation (closes the tab, kills the app), whatever the server held for them (a device, a lock, a run) is released, and the app says so, within a stated time.
   - **Contained:** input renders as text, never runs; no other user's data appears; a missing or forbidden record says so instead of rendering empty. Check cross-account access only through the signed-in user's own requests: a CI or staff API key may carry admin rights that bypass the organization's scoping.
3. **The tripwire:** the actions the run must never take and the routes it must never call (running tests, starting devices, sending invites, paying), and the budget for any it may.

If the person named only a feature ("chaos-test workflows"), read the code to find the flow's entry point, its write requests and its client-side guards (disabled buttons, pending flags, debounce, confirm dialogs). Guards that rely on a pending flag are the first things to attack.

## 2. Pick the environment and start signed in

- Pick from facts, never from a branch name, and write down exactly what ran: a commit, a deploy's sha, or a build id.
  - **Unmerged change:** a preview deployment of the branch (a public `https://` URL), or a build uploaded with `revyl build upload`.
  - **Merged to dev or staging:** that environment, after confirming it holds the commit. Components deploy separately (frontend, backend, workers), so confirm the one the change or flow lives in runs the commit: read its release sha and run `git merge-base --is-ancestor <commit> <release sha>` in a deepened clone. A refusal such as `screen_ax_unsupported` means the host doesn't have it yet: INCONCLUSIVE, not a finding or a FAIL. Not an ancestor, or no release sha you can find: INCONCLUSIVE; don't start a session.
  - **Production:** not a /chaos target.
- A browser session can't open `localhost` (`--url` refuses it). On iOS and Android, `revyl device tunnel <port>` routes the app's connections to a server on this machine; on the web it doesn't, so use a public preview.
- **Web sessions need a web app** (`--app <web app id>`, or `build.profiles.<name>.web.app_id` in `.revyl/config.yaml`); `start` fails without one. For a private or preview origin, create one with the run's prefix, `revyl app create --name chaos-<run-id>-web --platform web --json`, start with `--app <its id> --url <the page>`, and delete it in cleanup (`revyl app delete <id> --force`), so the host and its URL builds don't outlive the run in the organization.
- **The sign-in must outlast the run.** A test sign-in that expires mid-run sends every later probe to the sign-in page, which looks like a string of findings. Check how long the sign-in lasts, and judge any probe that lands on a sign-in page as inconclusive, not as a finding.
- **Start signed in without typing a password into a step:** `--session-profile <name>` from the project's `.revyl/config.yaml`, `--cookies-file <storage state>` on web, or a single-use sign-in link the app offers, opened with `navigate`. Never put a reusable secret in a URL.
- **Warm the first page** (load it once yourself) before the session opens it, and if `start` fails, try once more before calling the run inconclusive.
- **Fresh by default.** Attacks on sign-in, sign-out, cookies, onboarding and first runs always use a fresh session.

```bash
revyl device start --platform web --app <app id> --url https://<preview>/ --open=false --timeout 300 --json --intent "chaos: start the run's session"
```

Keep the `session_id` and the session link (`viewer_url`) from its output. Pass `--session-id <id>` on every later call so nothing acts on another agent's session.

`--timeout` counts idle seconds between action or check steps; `screenshot` doesn't reset it. When a probe waits minutes on server state (a run, a build), send `revyl device wait --duration-ms 500` at least every `--timeout`/2 seconds, or start with a longer `--timeout`. On web, `wait --duration-ms` caps at 5000, and a larger value fails with an opaque 422: for longer waits, `sleep` in the script and send the 500 ms keep-alive.

## 3. Choose 5 to 8 attack themes

Pick the themes that fit the flow's risk, always starting with the baseline. A theme may carry several checks in the same session (create: double click, duplicate name, bad input):

| Probe | The attack | With the CLI | Invariant it tests |
| --- | --- | --- | --- |
| Baseline | Run the happy path once | Steps, then `validation` | The flow works at all; if not, stop: INCONCLUSIVE |
| Double click | Two clicks on the submit, as fast as a hand does | `double-tap --target "<the submit button>"` | Exactly once |
| Slow re-click | Click again 1 to 2 s later, when nothing seemed to happen | `tap --x <x> --y <y>` at the point the last tap reported | Exactly once; no click falls through to what's underneath once a dialog closes |
| Reload mid-operation | Reload right after submitting | Web: `navigate --url <the current page>`. iOS, Android: `kill-app`, then `launch` | Never silently lost; consistent |
| Close the tab or kill the app mid-operation | Leave for good while the request runs | Web: `stop --session-id <id>` right after the submit. iOS, Android: `kill-app` right after | Released, within a stated time; no half-created record |
| Back mid-operation | Go back during or right after the operation | Android: `back`. iOS: `swipe` from the left edge | Consistent; no blank or broken screen |
| Rotate, theme, text size mid-form | Change the device under a half-filled form | `set-orientation`, `set-appearance`, `set-font-size`, `a11y` (iOS, Android) | Never silently lost; input kept |
| Permission or notification mid-flow | Revoke a permission or deliver a push while the flow runs | `permissions`, `push` (iOS, Android) | Recoverable; the app explains what it needs |
| Bad input | Whitespace only, 300+ characters, markup, emoji, quotes, a duplicate name | `type --target … --text "<input>"` | Rejected with a message, or stored and shown as text |
| Cancel mid-run | Close the dialog, press Escape or Cancel while the request runs | `key Escape`, or `tap` Cancel | No half-created record; the UI says what happened |
| Interrupt a CLI command | Ctrl-C mid-upload or mid-run | `timeout -s INT <seconds> <command>` in the foreground; a background job started by a script ignores SIGINT, so `kill -INT $!` does nothing | Never silently lost; a rerun resumes or says exactly what to do |
| Stale link | Open a deleted, never-existing or other account's record | `navigate --url <link>` | Contained: a clear not-found, never an empty page or someone else's data |

`key` takes named keys (Enter, Escape, Tab, Backspace, Delete, Space, arrows, Home, End, PageUp, PageDown) or a modified ASCII letter or digit (`Alt+Shift+O`). F-keys and bare punctuation are refused ("invalid key").

Each CLI call is a round trip of about a second, so two separate `tap` calls are a slow re-click, never a double click; use `double-tap` for that.

A tab the page opens with `window.open` shares the sign-in and becomes the active tab, and the CLI has no way back to the first tab. Opening or closing a tab *while* a CLI command runs fails the whole session (`stale_target` / `protocol_error`). Open it from a page hook that fires at least 400 ms after the triggering command returns, run the tab-B probes last, and never call `window.close`. A stale first tab returning to the front stays under "Not covered".

## 4. Run the probes and read ground truth

**Dry-run the plan for free first.** Walk every probe once in a local browser against the same target (headless Chrome, or `playwright-cli` where it's installed), touching only the run's own test data, before you open a billed session. Don't dry-run with the CLI itself: a value it accepts locally can still provision a billed session before the worker refuses it. It finds the harness bugs that would otherwise burn sessions: sign-in redirects that aren't allowed, controls that only appear on hover, sheets still animating when you click, and labels a described tap won't find.

**Then smoke-test new command shapes.** A local dry run can't catch CLI or runtime limits. Before the first billed run, spend one 2-minute CLI session on every command shape the plan uses that you haven't used before (`key` values, long waits, tab hooks).

Run each probe as a few commands, then judge it from evidence, not from the screen alone:

- **Judge from the server, not the screen.** The screen and the browser can both be wrong: a save the browser reports as aborted may have committed, and a second DELETE from a double click may show only in the request log while the screen looks fine. Every exactly-once and never-lost verdict quotes the server's records or `requests`, not a screenshot. Toasts vanish before the next CLI screenshot, about 1–2 s later: judge a toast in the dry run, or take the screenshot as the very next command, and say so when the CLI run didn't catch it.
- **Count by ids, not by time.** Read the server's state through the app's API, or its request log when you run the server. `revyl device requests --no-follow --json` shows that requests happened, with status and origin, but on the web it has no method and can reduce paths to `/:segment/:segment`, so it can't tell a create from a list refresh. Client and server clocks disagree, so match records and runs by their ids and the run's prefix, never by a time window.
- **State settles in stages.** A status turns terminal, then a device is released, then a recording is attached. Poll the exact field you're judging, every few seconds up to a stated bound (30 s is a good default), before you call something a finding.
- **The tripwire is a check, not a filter.** The CLI can't block a request. Match the specific routes that start paid work, not every POST: some POSTs only read (resolve, search, validate). After every step that could reach a forbidden route, read `requests`; if one fired, or a paid start went past the budget, stop the session, cancel the run (`revyl test cancel`, `revyl workflow cancel`), and report it. For a run budget, read the run ids from the server's history for the record under test before and after every Run, and cancel any id beyond the allowed count before the next step: `[ "$(runs | wc -l)" -gt "$ALLOWED" ] && cancel_extras`.
- **Dev-server tools float over the app.** On a dev stack, framework dev-tools buttons, query devtools and feedback toolbars sit over corners and swallow taps. Turn them off in the stack's config, or tap by coordinates away from them.
- **Let the screen settle before a timed attack.** Wait for a dialog or sheet to finish animating before a `double-tap`; a tap on a sliding button lands nowhere. Described taps miss icon-only buttons (kebab, ×, pencil): take their coordinates from the dry run and use `tap --x --y`.
- **Controls that only appear on hover** can't be reached by a described tap or an `instruction` (there is no hover command); tap them by coordinates read off a screenshot, and guard with a `validation` that the menu opened.
- **An `uncertain` step** (such as `typed_text_unverified` or `click_unconfirmed`) may have worked: take a screenshot and check with a `validation` before redoing it, and never count it as passed or failed.
- **On Android, `navigate` to a web URL** opens Chrome's first-run screens; tap past them (Use without an account, then No thanks) before the probe.
- **Guard every `instruction`.** An instruction step on the wrong screen improvises: on a sign-in page it will fill the form it finds. Before each one, `validation` that the expected screen is showing and skip the probe as inconclusive if it isn't, and end the instruction with "If <the element> is not on screen, do nothing."
- **Guard taps in shared lists.** Before tapping a control in an org-wide list (an activity monitor, a builds table), `validation` that the list shows only your record, and skip the probe as inconclusive if it doesn't: a tap that lands on the next row stops someone else's work.
- **Screen checks** use `revyl device validation "<what must be visible>"`, which prints `{success, step_output: {validation_result, status, status_reason, reasoning}}` and exits non-zero unless it passed. `validation_result` `true` held, `false` is a finding to judge (quote `status_reason`; when it's empty, `reasoning`, or after a corrective action the `reasoning` of the last entry in `step_output.reflections`); a non-zero exit with no `validation_result` (`step_failed`, `validation_result_missing`) is inconclusive. With `--json`, the verdict is `.step_output.validation_result` (true or false). A failed validation exits 1 and prints its JSON again with the error, so capture stdout on its own and never run the script under `set -e`. A failed check is not the end of the run: carry on with the next probe.
- **Evidence:** `revyl device screenshot --out .verify/chaos/<run-id>/<NN>-<probe>.png` at each decisive moment; `record` on iOS and Android for timing bugs; `logs` and `perf` when the app misbehaves; `revyl device report --session-id <id> --json` afterwards for every step and its reasoning.

Read every screenshot before you judge a probe. A described tap can land on a look-alike, and a probe whose screenshot doesn't show the state you expected is inconclusive until you know why.

A run script keeps all this honest. Expect the harness to fail before the product does, so make it crash-proof: cleanup lives in an `EXIT` trap that tolerates its own errors, runs on `TERM` and `INT` too, and never depends on the probes finishing. Don't use `set -e`; a failed command is evidence to judge, not a reason to skip cleanup. Keep it in `.verify/chaos/<run-id>/`, not in the repository:

```bash
set -u
RUN="chaos-$(date +%s)"; OUT=".verify/chaos/$RUN"; mkdir -p "$OUT"
SID=""; WEB_APP_ID=""
finish() {
  [ -n "$SID" ] && revyl device stop --session-id "$SID" --wait --json --intent "chaos: stop the run's session on exit" > "$OUT/stop.json" 2>&1
  # cancel every run id this script recorded, then delete every record named "$RUN-*" through the app's API
  [ -n "$WEB_APP_ID" ] && revyl app delete "$WEB_APP_ID" --force --json --intent "chaos: delete the run's web app" > "$OUT/app-delete.json" 2>&1
  true
}
trap finish EXIT
trap 'exit 143' TERM INT

WEB_APP_ID="$(revyl app create --name "$RUN-web" --platform web --json --intent "chaos: a web app for this run only" | jq -r .id)"

revyl device start --platform web --app "$WEB_APP_ID" --url https://demo.playwright.dev/todomvc/ --open=false --timeout 300 --json --intent "chaos: start" > "$OUT/start.json"
SID="$(jq -r .session_id "$OUT/start.json")"
d() { revyl device "$@" --session-id "$SID" --json --intent "chaos: $1"; }

d type --target "the What needs to be done? input" --text "$RUN baseline" > /dev/null
d key ENTER > /dev/null
d validation "The list shows one todo named $RUN baseline" > "$OUT/baseline.json"

d type --target "the What needs to be done? input" --text "$RUN double" > /dev/null
d key ENTER > /dev/null
d key ENTER > /dev/null
d validation "The list shows exactly one todo named $RUN double" > "$OUT/double-enter.json"
d screenshot --out "$OUT/02-double-enter.png" > /dev/null

d type --target "the What needs to be done? input" --text "$RUN reload" > /dev/null
d key ENTER > /dev/null
d navigate --url https://demo.playwright.dev/todomvc/ > /dev/null
d validation "The list still shows a todo named $RUN reload" > "$OUT/reload.json"
d screenshot --out "$OUT/03-after-reload.png" > /dev/null
```

Check `stopped: true` in `stop`'s output, and repeat the stop once if it isn't. Run it with `timeout -s TERM 20m bash .verify/chaos/run.sh`, so the run has a hard stop and the `EXIT` trap still stops the session. The session's `--timeout` (idle seconds) is the backstop if even that fails.

## 5. Judge every probe

Mark each probe **ok** (every invariant held, with evidence), **finding** (an invariant broke: say which and quote the evidence), or **inconclusive** (the probe couldn't run as designed, or the harness may explain what you saw). Before you call something a finding, rule out the harness:

- CLI calls arrive about a second apart, a described tap can hit a look-alike, and the state you judged may not have settled yet.
- On a dev server, the framework's error overlay (Next.js, Vite) can cover the app and swallow clicks. A screenshot of a dev overlay is a harness artifact, not a finding; prefer a production build or a preview deployment.
- A probe whose invariant depends on focus or visibility (refetch on focus, save on hide) is inconclusive unless `requests` shows the refetch or save.
- The cloud browser has no emoji font: judge emoji from the server's stored value, not the screenshot.
- Remote typing can arrive slower or faster than a person types, so a debounce may fire on every key or never: judge search by the final rows, not by request counts.

Rate each finding:

| Severity | Means | Examples |
| --- | --- | --- |
| S1 critical | Data loss, a security or privacy leak, money moved twice, a user locked out | Another account's data shows; markup runs as script; a double charge |
| S2 high | Duplicate or corrupted records, a silent failure, paid work that isn't released, a state only a reload or support can fix | Two records from one double click; a device still held after the app was killed; "saved" but the server has nothing |
| S3 medium | The user loses work or is misled, but can recover | Input lost after a rotation; a stale screen that hides a newer change |
| S4 low | Cosmetic or confusing, with no harm | A stale label until reload; an unbounded name breaking a notification |

Reproduce every S1 and S2 finding once more, with that probe alone, in a fresh session, before you report it. That session may also redo probes whose first run was inconclusive because of the harness, and the report says so. Likewise a run the harness cut short (a lost session, a script bug) may be rerun once for the probes that didn't run; keep both session links. Before that rerun, dry-run the fixed script locally against the same pages. Never plan to adopt paid work started by an attempt that is exiting: its `EXIT` trap will cancel it. Report it and say "reproduced 2 of 2" or "1 of 2". Don't rerun anything else: every step is billed.

The verdict:

- **FAIL:** any S1 or S2 finding.
- **PASS:** the baseline passed, most probes ran, and no finding is above S3. Findings at S3 and S4 are listed, not hidden.
- **INCONCLUSIVE:** the baseline couldn't run (the environment doesn't run the change yet, such as `screen_ax_unsupported`; sign-in; nothing reachable; a session that wouldn't start twice; a plan refusal), or most probes were inconclusive.

## 6. Clean up, confirm the end, and report

1. Confirm the cleanup deleted every prefixed record and the run's web app, every run you started is terminal, and the session ended: `revyl device report --session-id <id> --json` reads it without opening anything.
2. Report:

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <one sentence>
- Flow: <the flow>, <commit, deploy sha or build>
- Session: <the session link>
- Checked: <each probe, ✓ or ✗, with the reason for a ✗>
- Not covered: <each probe you didn't run, and why>

| # | Severity | Probe | What happened | Repro | Evidence |
| --- | --- | --- | --- | --- | --- |
| F1 | S2 | Double click | Two workflows were created from one double click | Open Create, fill a name, double-click Create | `04-double-click.png`; 2 rows named chaos-…-dbl |

Cleanup: <records, runs and sessions created, and their end state>
```

Attach the decisive screenshots. Artifacts stay under `.verify/chaos/<run-id>/`, which is gitignored.

## What the CLI can't do yet

List these under "Not covered" when a flow needs them; don't reach for another tool to fake them:

- Offline, slow or flaky network on any platform. When you do get to test offline elsewhere, remember that many apps pause their own requests while offline (TanStack Query does by default) and send them on reconnect: that's the app, not the network emulation.
- Returning to the first tab after the page opened a second one, and focus or visibility changes between tabs.
- **Known limit:** a tab the page opens or closes while a CLI command runs ends the whole session (`stale_target` / `protocol_error`). Avoid probes that trigger one mid-command until the runtime handles it.
- Reload, forward and back on the web as commands of their own (navigate to the same URL stands in for reload; `back` is documented for Android, and on a web session it went back once and returned a 504 `execution_uncertain` once).
- Hover, and an expired or corrupted sign-in (editing the app's stored token), on the web.
- Which request a web page sent: `requests` has no method and may show only generic route patterns, so exactly-once is judged from the server.
- Blocking a request before it leaves (the tripwire can only notice it afterwards).
- A double click on the web faster than `double-tap`, or three or more clicks in one burst.
- Choosing a file in a page's file picker (`<input type=file>`) on the web. Attack an upload flow through the product's own CLI or API instead, and list the picker probes (refresh mid-upload, cancel while it inspects, wrong type) under Not covered.

## More

- `revyl device <command> --help` documents every command and flag.
- /verify proves a change works; /chaos tries to break a flow. Run /verify first when both apply.
- For an attack suite that must run unattended in CI, the Verify SDK (`@revyl/verify`) runs the same steps from a script.
