---
name: monitor
description: Use on "/monitor", "check checkout in production now" or "watch the live search page twice". Run one explicitly authorized, view-only production journey in a fresh Revyl device session, or a few paced checks with an agreed end. Confirm one visible result, stop before any write and release the session. No background monitoring or automatic publication.
---

# /monitor

Check what a person can see in production **now**. Open one live surface, verify one concrete expectation, then leave. This is a spot check, not an uptime guarantee, a rollout check or a load exercise.

## 1. Agree on the exact production check

`/monitor Store web production. I authorize one Revyl session, five minutes total. Open the public read-only checkout preview at the URL I supplied, confirm the order total is visible, and stop before Place order. No sign-in or cart changes.`

`/monitor Search on the specified live iOS build. I authorize two production sessions ten minutes apart, five minutes each, 15 minutes total. Open the public catalog and check that the Search field is visible. Stop on the first mismatch.`

Require explicit permission for this production journey and its billed session and time budget. Restate the organization, app ID, platform, exact live URL or build ID, allowed steps, account state, visible assertion, forbidden boundary, count, cadence and deadline. If any of those are unclear, ask before starting. Never start via another skill. A bare /monitor, another skill's plan or access to a key isn't consent.

Verify the target from trusted release and routing evidence. For mobile, match the exact version ID to the app and live release, and verify it points only to production. For web, verify the existing web app, HTTPS origin and exact safe path. No credentials or signed links in URLs. A branch, name, CLI backend, newest upload or successful start doesn't establish production. Don't create an app, upload a build or substitute a preview. If the target can't be proven, stop.

## 2. Draw the line before the first write

Only a safe view that needs no state change. Use public pages or an explicitly approved, isolated read-only identity with no customer data. If it needs unreviewed setup or credentials in steps, stop. Check launch, redirects and every allowed navigation for side effects first. Don't sign in interactively, use personal accounts, change records, build a cart, reserve stock, submit forms, place orders, send messages, start other paid work or trigger destructive actions. If opening checkout itself creates a draft, don't open it. Ask for a safe entry point. Never try a risky step and promise to undo it.

One check by default. Propose one session with a five-minute hard end including startup and cleanup; get the budget approved. Only on explicit request, at most three checks in this turn, one fresh session each, starts at least five minutes apart and at most 30 minutes overall. Set fixed start times and a UTC end. Don't keep devices between checks. No overlap, catch-up, automatic retry, schedule or background process. If this host can't honor the bounds, don't start.

## 3. Open, observe and release

Check installed help without starting anything. Use an isolated working directory, `umask 077` and a fresh private `$OUT` under `.verify/monitor/` for each check. Arm cleanup before starting, with an outer deadline and bounded commands that reserve time for release and confirmation. `--timeout` limits **idle** time only. Parse JSON privately, keep stderr separate and never log raw payloads. Choose **one** start, with validated values and no inherited profile or launch variables:

```bash
revyl device start --platform web --app "$APP_ID" --url "$LIVE_URL" --session-profile none \
  --no-inherited-launch-vars --open=false --timeout 120 --json --intent "monitor: open approved public view"
```

For iOS or Android instead:

```bash
revyl device start --platform "$PLATFORM" --app-id "$APP_ID" --build-version-id "$BUILD_ID" --session-profile none \
  --no-inherited-launch-vars --open=false --timeout 120 --json --intent "monitor: open the live mobile build"
```

Capture the returned `session_id` immediately as `SID`. Target only this ID, never the directory default. If startup is ambiguous, reconcile only a session provably owned by this attempt; report unresolved allocation immediately and stop. Never guess or stop all sessions.

Confirm the expected app, release, page and account before continuing. Prefer a direct entry; if needed use only the agreed read-only navigation, checking each destination. No open-ended instructions or taps near a write. Inspect the actual screen and run the exact assertion once. For the checkout example:

```bash
revyl device screenshot --session-id "$SID" --out "$OUT/checkout.png" --json --intent "monitor: capture the review state"
revyl device validation "The checkout review shows an order total with an amount" --session-id "$SID" --json --intent "monitor: check the visible total"
```

Read `step_output.validation_result` even on nonzero exit. True needs matching visible evidence; false on the correct screen with a corroborating capture is a mismatch. Preserve false separately from missing. A login wall, wrong build, failed launch, timeout, ambiguous screen, unexpected action or absent result leaves the assertion unanswered. Stop on a mismatch, uncertainty, target drift, cancellation, unsafe transition or budget limit. Don't switch to historical evidence or retry to get a better answer.

On every exit, including failure, interruption and timeout, stop the owned session in a cleanup handler, then check the finished report:

```bash
revyl device stop --session-id "$SID" --wait --json --intent "monitor: release the owned session"
revyl device report --session-id "$SID" --no-actions --json --intent "monitor: confirm release and check"
```

Match `session_id`, terminal `session_status` (`completed` or `failed`) and the exact validation in `steps[]`. Require the matching `step_description`, boolean `validation_result` and consistent `effective_status` for the check. A missing report, `no_report` on exit zero, an interrupted journey or conflicting evidence can’t confirm success. If release is unconfirmed, attempt one bounded stop of that same ID within the cleanup reserve, surface any unresolved session immediately and start nothing else.

## 4. Show the live observation privately

“At 14:05 UTC, checkout showed the items but no order total.” Link only the verified organization-only `report_url` matching your session, never the live viewer or a signed URL. For repeats give the actual count, times and any early stop. If blocked: “Sign-in opened before checkout, so I couldn’t check the total.” Never extrapolate from a single view.

Review and mask any retained evidence, and delete the raw capture. Don't post, publish or create alerts. A separately requested [canvas](references/revyl-artifact.md) would show that sentence with one crop of the totals area linked to its session, never the whole checkout or customer details.
