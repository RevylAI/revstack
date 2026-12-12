# Harness rules

What goes wrong in the harness before anything goes wrong in the product, and how to avoid mistaking one for the other. [SKILL.md](../SKILL.md) §4 and §5 link here.

## While the probes run

- **Dev-server tools float over the app.** On a dev stack, framework dev-tools buttons, query devtools and feedback toolbars sit over corners and swallow taps. Turn them off in the stack's config, or tap by coordinates away from them.
- **Let the screen settle before a timed attack.** Wait for a dialog or sheet to finish animating before a `double-tap`; a tap on a sliding button lands nowhere. Described taps miss icon-only buttons (kebab, ×, pencil): take their coordinates from the dry run and use `tap --x --y`.
- **Controls that only appear on hover** can't be reached by a described tap or an `instruction` (there is no hover command); tap them by coordinates read off a screenshot, and guard with a `validation` that the menu opened.
- **An `uncertain` step** (such as `typed_text_unverified` or `click_unconfirmed`) may have worked: take a screenshot and check with a `validation` before redoing it, and never count it as passed or failed.
- **On Android, `navigate` to a web URL** opens Chrome's first-run screens; tap past them (Use without an account, then No thanks) before the probe.
- **Custom dropdowns move.** A styled list (a `listbox` of `option`s, not a native `<select>`) opens wherever the page has room and scrolls to the current value, so a coordinate read off one screenshot misses the next time. `select` handles only native selects. Open the list with a tap, then choose by keyboard: `key Home` or the arrows, then `key Enter`. Screenshot the highlighted option before `Enter` when a look-alike sits nearby.
- **A local stack on shared data runs its own jobs.** A dev stack pointed at a shared staging database starts its schedulers and workers too, and they act on that database, not only on your records. Read its logs for scheduled work during the run and report what ran.
- **Guard every `instruction`.** An instruction step on the wrong screen improvises: on a sign-in page it will fill the form it finds. Before each one, `validation` that the expected screen is showing and skip the probe as inconclusive if it isn't, and end the instruction with "If <the element> is not on screen, do nothing."
- **Guard taps in shared lists.** Before tapping a control in an org-wide list (an activity monitor, a builds table), `validation` that the list shows only your record, and skip the probe as inconclusive if it doesn't: a tap that lands on the next row stops someone else's work.

## Before you call something a finding

- CLI calls arrive about a second apart, a described tap can hit a look-alike, and the state you judged may not have settled yet.
- On a dev server, the framework's error overlay (Next.js, Vite) can cover the app and swallow clicks. A screenshot of a dev overlay is a harness artifact, not a finding; prefer a production build or a preview deployment.
- A probe whose invariant depends on focus or visibility (refetch on focus, save on hide) is inconclusive unless `requests` shows the refetch or save.
- A tab from `revyl device tab open` shares cookies and local storage, not session storage. A sign-in kept in session storage, as some test sign-in links do, leaves the new tab on the sign-in page. Check the new tab is signed in before a probe there; if it isn't, call that probe inconclusive and play the second editor through the app's API or CLI instead, the same record and the same stale-write invariant.
- The cloud browser has no emoji font: judge emoji from the server's stored value, not the screenshot.
- Remote typing can arrive slower or faster than a person types, so a debounce may fire on every key or never: judge search by the final rows, not by request counts.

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
