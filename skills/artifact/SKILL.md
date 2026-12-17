---
name: artifact
description: Use on "/artifact", "/artifact <session id or run folder>", "turn this session into a Revyl page" or "distill the last /stress and /prove runs". Reuse finished Revyl device sessions and saved evidence. Never start or rerun anything. Show one decisive observation, locally or inside the person’s Revyl organization.
---

# /artifact

Show one moment from finished runs. Keep the supporting record outside the canvas.

Pass `--json` and `--intent "<what this step is for>"` on every `revyl` call.

## What invoking /artifact authorizes, and what it never does

- **Reads only, then one page.** It reads finished runs with the CLI and the files they saved. It never starts a device or computer session, never executes a flow, and never cancels or changes a run.
- **Publishes inside the person's organization, and nowhere else.** Invoking /artifact is the go-ahead to publish one page as a Revyl artifact, which only members of the organization the CLI is signed in to can open. `/artifact local`, or "don't publish", writes the local HTML file only. It never makes a session public (`revyl session share` without `--private`, `revyl session publish`), never creates share links, and never posts the page anywhere.
- **One page, not one more.** For a single source with a published page, reuse its link only if it matches the requested focus and output mode. Otherwise offer a local focused view; never overwrite or republish that source. Several sources get one combined result; their own pages stay as they are.
- **Don't overstate the source.** A single good step can't rescue an unresolved run.

## Name the focus in plain language

`/artifact local from .verify/stress/drafts, only the duplicate on pass 7. Show the second row, not the setup screens.`

Pin the named sources, time window, surface, step or pass, observation and output mode before reading. Don't search other runs when a source is missing. Select the one matching moment, retain the original outcome and material caveats in the handoff, and label excluded coverage. Never promote a run because its selected step passed. If the requested moment isn't supported, report INCONCLUSIVE for that focus; don't substitute a nearby screenshot or rerun anything. Ask if the selection is ambiguous.

## 1. Gather the sources

Use only the named sources. When none were named, use matching finished sessions from this conversation. Respect saved-files-only restrictions. Ask before widening the selection.

- Prefer the finished device session. Read `revyl device report --session-id "$SID" --no-actions --json` privately, checking the returned ID, terminal status and matching step. If the saved capture is missing and the scope permits, see [sources](references/sources.md) for the action and screenshot. A running session or `no_report` isn't usable. Never stop it.
- For a run folder use `handoff.md`, `sessions.txt`, saved results and masked screenshots. Older `verdict.md` files, original reports and conversation summaries still work. Read any existing `artifact/manifest.json` before deciding whether a matching page can be reused.
- Only when explicitly requested, read the supplied export of a finished test or workflow as secondary evidence. Don't look up related runs. Missing sources stay missing.

## 2. Stay within the evidence

Keep the source's conclusion and scope. Without one, use only the observed checks: a confirmed false assertion is contrary evidence; success needs at least one direct validation, all required checks present and passing, and no contradictory evidence. An action, screenshot or completed session alone can't settle the claim. Say when you inferred an outcome.

Across sources, a confirmed failure on the question stands. Otherwise every relevant source must establish the claim; gaps or conflicts leave it unresolved. A reproduced bug contradicts a fix. Not reproducing it supports a fix only if that case was actually checked on the right build.

## 3. Show the requested moment

“The menu offered Undo Paste instead of Undo Typing.” Crop the actual menu item and link it to the exact session in the [shared canvas](references/revyl-artifact.md) under `.verify/artifact/<run-id>/`. If the evidence is a number rather than a visible change, use just the sentence. If the step is missing, explain that instead of substituting a nearby image.

Give the reader the page or local file and say who can open it. Keep the original checks, builds, pass numbers, limits and distinct verified report links in the reviewed handoff. Don't turn an inconclusive repeat into a product failure.
