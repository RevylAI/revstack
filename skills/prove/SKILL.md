---
name: prove
description: Use on "/prove", "prove this change is valid", "does this build fix the bug" or "prove the fix works after rollout". Check one specific claim against a candidate build or a verified deployment using a known failing case or a direct comparison. Prefer finished Revyl device session evidence. Production uses existing evidence only. Use /proof for the broader sweep.
---

# /prove

What should be different because of this change? Pick one case that would expose a bad fix. A deployed revision tells you where to look, not whether it works.

`/prove PR 412 on the specified iOS candidate. A saved Shake step used to reopen as Tap. Reopen it and check the selected action, not just the saved row.`

`/prove the receipt fix on production from these finished sessions only. Does the total match after rounding? Use the last hour; no new sessions.`

## 1. Turn the change into a claim

Pin the diff or commit, intended behavior, environment, platform, build, exact input and trigger, expected result, what would disprove it, and any limits on sources, time, actions or cost. Read the issue and change for the original failing example. Restate it in the person's words. Ask if ambiguous. Don't expand a narrow ask into every behavior in the diff.

Prefer the same example before and after. If the old version isn't available, use a documented failing case or a precise requirement with an observable counterexample. Say what the comparison can establish: seeing the right result now doesn't establish that the previous build failed. If there's no checkable claim, stop and explain why.

`/proof` plans a wider set of checks for a change. `/verify` executes checks. Here the point is to establish whether **this change** satisfies **this claim**.

## 2. Tie the evidence to the right build

- **Candidate:** use the exact build ID and trusted build provenance, such as `versions[].metadata.commit_sha` from `revyl build list --app <app> --json` or a source snapshot tied to a preview. Match the intended change, not a branch name. A candidate needn't have rolled out.
- **Rollout claimed:** also require the named environment's release record for each affected component. Record the live revision, source and UTC time. A build listing isn't proof of deployment. Confirm the merge or change commit belongs to that revision with `git merge-base --is-ancestor <change> <revision>` in a clone containing both histories. Recheck before concluding. Mixed, missing or changed revisions leave the rollout unproven.
- **Production:** only read existing, authorized release records and finished evidence. No app requests, sign-in changes, writes, publication, fresh sessions or automatic /monitor. If a fresh live observation is needed, say that it requires a separate, explicitly authorized /monitor request.

A release, passing build or matching commit alone never proves behavior. If the app, environment, relevant services or candidate identity can't be established, don't run or substitute another build.

## 3. Try the case that could disprove it

Use the named finished device sessions first. If discovery is authorized, narrow `revyl device history --app "$APP_ID" --build "$BUILD_ID" --platform "$PLATFORM" --from "$FROM" --to "$TO" --limit 25 --json` to the approved creation window. History has no production filter. Match `sessions[].id`, `app_id`, `build_id`, platform and `created_at` to the allowed scope; check actual start and completion separately. Follow `--offset` only within the approved bounds, deduplicate by session ID and disclose incomplete coverage. Require independent routing and flow evidence; use pinned reports instead if history can’t isolate the target. Don't infer the app revision from a definition SHA. Respect files-only requests.

Read `revyl device report --session-id "$SID" --no-actions --json` privately. Use `--intent` on CLI reads. Match the exact session, terminal status, build provenance, steps, inputs and checked state. Reject missing reports, including `no_report` on exit zero. Match the exact validation by `step_description`, boolean `validation_result` and consistent `effective_status` in `steps[]`, with a masked capture or directly recorded value. Never use session status as a substitute. Preserve boolean false separately from missing. Only use a supplied legacy report when the person explicitly requests that source, with the same requirements.

Only off production, if new checks are needed and authorized, run /verify by its installed instructions for this case, Markdown only, one bounded device session at a time. A fresh baseline also needs authorization and budget. Keep device, account state, inputs and steps comparable; change only the version. Don't replace unavailable evidence with a broader run. No /verify installed, no reachable target or no permission means explain what's missing.

A matching check establishes only the requested claim. A confirmed contrary result on the intended build disproves it. Setup failures, missing checks, conflicting results and incomparable conditions leave it unresolved. Don't strengthen reused evidence. Preserve the original and candidate observations, limits, revision sources, times and step references privately under `.verify/prove/<run-id>/handoff.md` with scoped IDs in `sessions.txt`, one per line, when local files are allowed.

## 4. Show the difference the change made

“Reopening the saved step now shows Shake instead of Tap.” On the [canvas](references/revyl-artifact.md), crop the selected action in the reopened editor and link it to that candidate session. Keep the earlier failure and both build identities in the supporting evidence. Without an earlier observation, describe only what the candidate did.

If all you can verify is rollout, say “The fix is deployed, but none of these sessions reopened the step.” For production or read-only requests, return the observation and safe source links privately, without a page. Otherwise follow the shared organization-only or local page rules.
