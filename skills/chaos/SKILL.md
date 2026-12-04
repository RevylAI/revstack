---
name: chaos
description: Use on "/chaos", "chaos-test <flow>", "try to break <flow>", "hammer the sign-up flow" or "what happens if a user double-clicks / refreshes / goes offline here". It attacks one user flow end to end the way an impatient, distracted user would, on a Revyl cloud browser, iOS simulator, Android emulator or Mac through the Verify SDK, with double and rapid actions, refresh and back mid-operation, two tabs, offline, bad input, cancel mid-run and stale links. It ends with one verdict, pass, fail or inconclusive, the session link, and a findings table with repro steps, evidence and severity.
---

# /chaos

Find out how one flow holds up when a user does everything the happy path doesn't: clicks twice, refreshes while it saves, goes back halfway, opens it in two tabs, loses the network, types nonsense, or comes back to a link that no longer exists. You drive the flow like a user, attack it on purpose, check what must stay true after each attack, and end with one verdict and a list of what broke.

/chaos runs on the Verify SDK (`@revyl/verify`), the same runtime as /verify. The `revyl-verify` skill (from the Verify plugin, or written by `npx @revyl/verify init`) is the full SDK reference; the installed package's docs are in `node_modules/@revyl/verify/docs/`.

## What invoking /chaos authorizes, and what it never does

- **One flow per run, one session at a time.** Invoking /chaos is the go-ahead for the sessions this run needs, one at a time, for at most 20 minutes of attacks (45 if the person asks for more). Sessions are billed. A probe that needs two signed-in users at once needs the person's word first.
- **User-level only.** /chaos does what one person with a browser or a phone could do. It never load-tests, floods, scans, kills servers, or injects faults into infrastructure. "Rapid" means a user's rapid: at most 5 repeats of one action.
- **Never on production data.** Attack a preview deployment, a dev or staging environment, or a build. If the only place the flow runs is production, stop and say so; /verify can check production view-only.
- **Writes only test data the ask covers.** Every record a run creates carries the run's prefix (`chaos-<run-id>-`), and the run deletes what it created before it reports. Never press anything that sends email, invites or messages to real people, spends money, or starts paid work outside the session (a test run, a device, a build) unless that is the flow under test and the person said so. Put those requests on a tripwire (step 4) so the script blocks them.
- **Never fabricate a finding or a pass.** A probe that didn't run, or whose evidence is ambiguous, is inconclusive. Report what the evidence shows, with the caveat when the harness rather than the product may explain it.
- **Secrets:** passwords, API keys, login links, `cdp()` URLs, signed recording URLs and private preview hosts never go into step text, logs, artifacts or the report. Step text is sent to Revyl and printed. Read secrets from files or environment variables inside the script and redact them from anything it writes.

## 1. Pin the flow and its invariants

Before you open a session, write down:

1. **The flow:** where it starts, the user's steps, the visible end state, and the records it writes (and how to delete them).
2. **The invariants**, what must stay true after any attack. Most flows share these:
   - **Exactly once:** one user intent creates one record, sends one request that changes state, charges once.
   - **Never silently lost:** if the app says it saved, the server has it; if it didn't save, the user is told and keeps their input.
   - **Recoverable:** after an error, the user can retry without a reload; nothing stays stuck on a spinner or a disabled button.
   - **Consistent:** after a reload, the UI and the server agree.
   - **Contained:** input renders as text, never runs; no other user's data appears; a missing or forbidden record says so instead of rendering empty.
3. **The tripwire:** the requests the run must never send, such as running tests, starting devices, sending invites or paying.

If the person named only a feature ("chaos-test workflows"), read the code to find the flow's entry point, its write requests and its client-side guards (disabled buttons, pending flags, debounce, confirm dialogs). Guards that rely on a pending flag or React state are the first things to attack.

## 2. Pick the environment and get signed in

- Pick from facts, never from a branch name, and write down exactly what ran: a commit, a deploy's sha, or a build id.
  - **Unmerged change:** a preview deployment of the branch (a public `https://` URL), or a build uploaded to Revyl.
  - **Merged to dev or staging:** that environment, after confirming it holds the commit.
  - **Production:** not a /chaos target.
- Revyl's cloud browsers and devices can't reach `localhost` or a private network. With no reachable URL or build, the run is INCONCLUSIVE; ask for one.
- **Sign in without typing a password:** start with the project's session profile, `open(target, { profile: 'signed-in' })` from `.revyl/config.yaml`, or the web target's test-only `signIn` route. A single-use sign-in link the app offers works too: read it from a file inside the script, navigate to it, delete the file. Revyl's cloud browser may not keep third-party cookies, so an app whose sign-in lives on another site can come back signed out on a preview origin; if the baseline check shows a sign-in page, that's an environment limit to report, not a product finding.
- **Fresh by default.** Attacks on sign-in, sign-out, cookies, onboarding and first runs always use a fresh session. Use a kept Mac (`openPersistent`) only when the flow needs a Mac and the plan allows it; never save a snapshot of a signed-in machine unless the person asked.

## 3. Choose 5 to 8 probes

Pick the probes that fit the flow's risk, always starting with the baseline:

| Probe | The attack | Web (Playwright over `session.cdp()`) | iOS, Android | Invariant it tests |
| --- | --- | --- | --- | --- |
| Baseline | Run the happy path once | Steps + one `validation()` | Same | The flow works at all; if not, stop: INCONCLUSIVE |
| Rapid repeat | Click or tap the submit 3 times, ~40 ms apart | `page.mouse.click(x, y)` ×3 at the button's centre, so a disabled button doesn't stop the clicks | `tap({ target }, { settle: false })` ×3 | Exactly once |
| Slow re-click | Click again 1 to 2 s later, when nothing seemed to happen | Same, with a delay | Same | Exactly once; no click falls through to what's underneath |
| Refresh mid-operation | Reload 100 to 300 ms after submitting | `submit.click({ noWaitAfter: true })`, then `page.reload()` | `launchApp()` to relaunch | Never silently lost; consistent |
| Back and forward | Go back during or right after the operation, then forward | `page.goBack()`, `page.goForward()` | `back()` on Android | Consistent; no blank or broken page |
| Two tabs | Change the same record in two tabs | `context.newPage()` (Verify follows the new tab until it closes) | Two sessions, with the person's word | Last write wins visibly, or a conflict is shown; no stale overwrite without notice |
| Offline | Lose the network, act, come back | `context.setOffline(true)`, act, `setOffline(false)` | Not available: list it as not covered | Recoverable; never silently lost |
| Bad input | Whitespace only, 300+ characters, markup, emoji, quotes, a duplicate name | `fill()` | `type({ target }, text)` | Rejected with a message, or stored and shown as text |
| Cancel mid-run | Close the dialog, press Escape or Cancel while the request runs | `page.keyboard.press('Escape')` | `pressKey` or a tap | No half-created record; the UI says what happened |
| Stale link | Open a deleted, never-existing or other account's record | `page.goto(url)` | `openUrl(url)` | Contained: a clear not-found, never an empty page or someone else's data |

Measure each invariant with ground truth, not only the screen: count the write requests in the page's network events, and read the server's state through the app's own API or a reload. Use `validation({ soft: true })` for what only the screen can show (an error message, a stuck spinner, a broken layout), so one finding doesn't stop the run.

## 4. Write and run one script

Node.js 22.18 or later: `npm install -D @revyl/verify playwright-core`, and check the sign-in with `npx @revyl/verify whoami`, which starts nothing. Save the script as `verify/chaos.mts` and run it with `timeout -s TERM 20m node verify/chaos.mts`, so the run has a hard stop; Verify closes the session when it gets the signal.

This one runs as written against a public demo app; replace the target, the probes and the invariants with your flow's:

```ts
import { open } from '@revyl/verify';
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const RUN = `chaos-${Date.now().toString(36)}`;
const OUT = `.verify/chaos/${RUN}`;
fs.mkdirSync(OUT, { recursive: true });
const START = 'https://demo.playwright.dev/todomvc/';
const results: { probe: string; verdict: 'ok' | 'finding' | 'inconclusive'; detail: unknown }[] = [];
const record = (probe: string, verdict: 'ok' | 'finding' | 'inconclusive', detail: unknown) => {
  results.push({ probe, verdict, detail });
  console.log(`[chaos] ${probe}: ${verdict} ${JSON.stringify(detail)}`);
};

const session = await open({ platform: 'web', app: { url: START }, idleTimeoutSeconds: 300 });
let shots = 0;
const shot = (label: string) => session.screenshot({ path: `${OUT}/${String(++shots).padStart(2, '0')}-${label}.png` });
try {
  const browser = await chromium.connectOverCDP((await session.cdp()).url);
  const context = browser.contexts()[0]!;
  const page = context.pages()[0]!;
  const input = page.getByPlaceholder('What needs to be done?');
  const items = page.getByTestId('todo-item');

  await input.fill(`${RUN} baseline`);
  await input.press('Enter');
  const baseline = await session.validation(`The list shows one todo named "${RUN} baseline"`, { soft: true });
  await shot('baseline');
  if (!baseline.passed) throw new Error(`Baseline failed: ${baseline.reason}`);

  await input.fill(`${RUN} rapid`);
  for (let i = 0; i < 3; i++) await input.press('Enter', { noWaitAfter: true });
  const rapid = await items.filter({ hasText: `${RUN} rapid` }).count();
  await shot('rapid-enter');
  record('triple Enter', rapid === 1 ? 'ok' : 'finding', { created: rapid });

  const before = await items.count();
  await input.fill('     ');
  await input.press('Enter');
  record('whitespace-only name', (await items.count()) === before ? 'ok' : 'finding', { before, after: await items.count() });

  let scriptRan = false;
  page.once('dialog', async (d) => { scriptRan = true; await d.dismiss(); });
  await input.fill(`${RUN} <img src=x onerror=alert(1)> ü ${'x'.repeat(300)}`);
  await input.press('Enter');
  await shot('markup-long');
  const layout = await session.validation('Every todo text stays inside the list column; nothing overflows off the page', { soft: true });
  record('markup and 300-character name', scriptRan || !layout.passed ? 'finding' : 'ok', { scriptRan, layout: layout.reason });

  await input.fill(`${RUN} refresh`);
  await input.press('Enter', { noWaitAfter: true });
  await page.reload({ waitUntil: 'domcontentloaded' });
  const survived = await items.filter({ hasText: `${RUN} refresh` }).count();
  await shot('after-reload');
  record('reload right after add', survived === 1 ? 'ok' : 'finding', { itemsAfterReload: survived });

  const second = await context.newPage();
  await second.goto(START);
  const sharedState = await second.getByTestId('todo-item').filter({ hasText: `${RUN} baseline` }).count();
  await second.getByPlaceholder('What needs to be done?').fill(`${RUN} from tab 2`);
  await second.getByPlaceholder('What needs to be done?').press('Enter');
  await second.getByTestId('todo-item').filter({ hasText: `${RUN} from tab 2` }).waitFor();
  await second.close();
  await page.reload();
  const fromTab2 = await items.filter({ hasText: `${RUN} from tab 2` }).count();
  if (sharedState === 0) record('add in a second tab', 'inconclusive', { reason: 'the second tab did not see the first tab\'s todos, so the tabs share no storage here' });
  else record('add in a second tab', fromTab2 === 1 ? 'ok' : 'finding', { visibleInFirstTabAfterReload: fromTab2 });

  await context.setOffline(true);
  await input.fill(`${RUN} offline`);
  await input.press('Enter');
  await context.setOffline(false);
  await page.reload();
  const offline = await items.filter({ hasText: `${RUN} offline` }).count();
  await shot('after-offline');
  record('add while offline', offline === 1 ? 'ok' : 'finding', { keptAfterReconnectAndReload: offline });

  await browser.close();
} catch (error) {
  record('run', 'inconclusive', { error: String((error as Error).message).slice(0, 300) });
  process.exitCode = 1;
} finally {
  fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
  await session.close();
}
```

For a flow with a server behind it, add to the same script:

- **A network log:** `page.on('request')` and `page.on('response')` for `fetch` and `xhr`, writing the method, the path without its host or query, the status and a timestamp to `${OUT}/events.jsonl`. Count write requests per probe from it.
- **The tripwire:** `context.route((url) => FORBIDDEN.test(url.pathname), (route) => route.request().method() === 'GET' ? route.continue() : route.abort('blockedbyclient'))`, logging every block. A block is a finding about the run, not the product: report it.
- **Cleanup in `finally`:** after `session.close()`, delete every record whose name starts with the run's prefix, through the app's API, and write what was deleted to `${OUT}/cleanup.json`.
- **iOS and Android:** there is no `cdp()`; drive with `instruction()`, `tap()`, `type()` and `launchApp()`, and judge with `validation({ soft: true })` and the app's API.

Read every screenshot before you judge a probe. A described click can land on a look-alike, and a probe whose screenshot doesn't show the state you expected is inconclusive until you know why.

## 5. Judge every probe

Mark each probe **ok** (every invariant held, with evidence), **finding** (an invariant broke: say which and quote the evidence), or **inconclusive** (the probe couldn't run as designed, or the harness may explain what you saw). Before you call something a finding, rule out the harness: remote clicks arrive tens to hundreds of milliseconds apart, the cloud browser's network emulation may queue requests instead of failing them, and focus events may not fire when the script switches tabs. Say which caveat applies.

Rate each finding:

| Severity | Means | Examples |
| --- | --- | --- |
| S1 critical | Data loss, a security or privacy leak, money moved twice, a user locked out | Another account's data shows; markup runs as script; a double charge |
| S2 high | Duplicate or corrupted records, a silent failure, a state only a reload or support can fix | Two records from one click; "saved" but the server has nothing; a spinner that never ends |
| S3 medium | The user loses work or is misled, but can recover | Input lost on an error; a stale screen that hides a newer change |
| S4 low | Cosmetic or confusing, with no harm | A stale label until reload; an unbounded name breaking a toast |

Reproduce every S1 and S2 finding once more, with that probe alone, before you report it, and say "reproduced 2 of 2" or "1 of 2". Don't rerun anything else: every step is billed.

The verdict:

- **FAIL:** any S1 or S2 finding.
- **PASS:** the baseline passed, most probes ran, and no finding is above S3. Findings at S3 and S4 are listed, not hidden.
- **INCONCLUSIVE:** the baseline couldn't run (sign-in, nothing reachable, a plan refusal, `STEP_FAILED`, `TIMEOUT`), or most probes were inconclusive.

## 6. Clean up, confirm the end, and report

1. Confirm the cleanup deleted every prefixed record, and confirm the session ended: `npx @revyl/verify report <session-id>` prints its status without opening anything.
2. Report:

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <one sentence>
- Flow: <the flow>, <commit, deploy sha or build>
- Session: <the session link>
- Checked: <each probe, ✓ or ✗, with the reason for a ✗>
- Not covered: <each probe you didn't run, and why>

| # | Severity | Probe | What happened | Repro | Evidence |
| --- | --- | --- | --- | --- | --- |
| F1 | S2 | Rapid repeat | Two workflows were created from one triple-click | Open Create, fill a name, click Create three times quickly | `04-rapid.png`, 2 POST /create, 2 rows |

Cleanup: <records created and deleted, or what is left and why>
```

Attach the decisive screenshots. Artifacts stay under `.verify/chaos/<run-id>/`, which is gitignored; scripts stay out of commits unless the person asks.

## More

- The `revyl-verify` skill has every SDK call, Python and Go, and every error code.
- [Playwright for the clicks, Revyl for the judgment](https://docs.revyl.com/verify/guides/playwright-cdp) covers `cdp()`: one connection at a time, one browser context, a new tab becomes the session's active tab, `browser.close()` only disconnects.
- /verify proves a change works; /chaos tries to break a flow. Run /verify first when both apply.
