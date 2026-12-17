---
name: hillclimb
description: Use on "/hillclimb", "hill-climb <metric>", "make <flow> faster step by step", "get this check passing reliably" or "improve <metric> without breaking anything". It improves one user-visible goal from first principles, bottom up. It states the goal and a measured baseline, finds the one cause that contributes most, tries one bounded change at a time, remeasures under the same conditions on Revyl with the revyl CLI (or locally when the metric is local), keeps only changes the numbers back that hold every guardrail, reverts only its own attempts, and stops on the target, the budget or no progress. Show the final measured change against the target.
---

# /hillclimb

Move one goal a person can see (a flow's time, a check's pass rate, a screen's memory, a request count) in the right direction, one proven step at a time. Work bottom up from what was measured, never from what usually helps: measure, break the number into its parts, change the one part that matters most, measure again, keep it only when the evidence says so.

Pass `--json` and `--intent "<what this step is for>"` on every `revyl` call, and `--session-id <id>` on every call after `start`. On a non-zero exit, `device` and `app` commands may print the reason only on stderr, so read both.

## What invoking /hillclimb authorizes, and what it never does

- **Edits to this working tree for the goal, and the sessions in the stated budget.** By default at most 5 attempts, each measured 3 times, one session at a time, 45 device-minutes in all. A bigger budget needs the person's word. A metric measured on this machine (a command's output, a build's size, a local timing) bills nothing.
- **Never discards unrelated work.** It never runs `git reset --hard`, `git checkout -- <path>`, `git restore`, `git clean` or `git stash`, and never rewrites history. It reverts an attempt by reversing that attempt's own diff and nothing else. Retained changes stay uncommitted unless the person asks for a commit.
- **Never deploys or pushes.** When an attempt needs a preview or a build to be measured on Revyl, it uploads a build it made here (`revyl build upload`), uses a dev loop the person already runs, or asks once for the push or deploy that makes a preview. Without one, the goal is measured locally or the run is INCONCLUSIVE.
- **Never on production.** Measure against a preview, dev or staging target. Records the flow writes carry the run's prefix (`hillclimb-<run-id>-`) and are deleted before the report.
- **Never fabricates a number or an improvement.** A number comes from a file the run saved. A change that wasn't measured is reverted, not kept.

## Name the focus in plain language

`/hillclimb Store on Android staging. Only improve the time from tapping Search to the first result. Target a median under 2 seconds, keep the same results and don't edit the backend.`

Restate the exact surface, start and end events, metric, units, target, allowed edits, exclusions and budget in the goal. These constrain every measurement and attempt. Don't time the whole flow instead, swap metrics or edit an excluded component. Ask before changing anything if the boundaries are ambiguous. If the metric can't be isolated, a required guardrail can't be checked or the only fix is outside scope, stop INCONCLUSIVE.

## 1. State the goal and measure the baseline

Write this down before any change, in the run's folder `.verify/hillclimb/<run-id>/` (`$OUT`) as `goal.md`:

- **Goal:** the user-visible outcome and its metric, with a direction and a target, such as "the create flow's validation step finishes, median of 3, under 4 s". Ask when the person gave no target; "as far as the budget goes" is a valid answer.
- **Measure:** the exact commands that produce the number, the conditions held fixed (device model and OS from `revyl device targets --json`, the same app and data, the same flow steps, the same number of repeats) and where the number is read from (a field of saved JSON, never a screen).
- **Guardrails:** what must not get worse: every validation in the flow still passes, and each other metric the change could move stays within a stated limit.
- **Budget and stop rules:** attempts, device-minutes, and "stop after 2 attempts in a row that aren't kept".

Then measure the baseline 3 times. Its spread (highest minus lowest) is the noise floor. When the spread is larger than the change you're looking for, the climb can't tell an improvement from noise: report INCONCLUSIVE with the numbers, or ask for more repeats within the budget.

| Goal | Where the number comes from |
| --- | --- |
| A flow's time | `revyl device report --session-id <id> --json` (`duration_seconds` for the whole session only, or verified step timestamps for the requested interval), or wall-clock around each command saved to a file |
| A check that fails or flakes | Each `revyl device validation` JSON (`step_output.validation_result`), counted over the repeats |
| CPU, memory, FPS (iOS, Android) | `revyl run perf <session-id> --id-kind session --json` once the session has stopped |
| Network calls | `revyl device requests --no-follow --json` (`status_code` per row) |
| Something local | The command's own output, saved to a file |

[references/climb.md](references/climb.md) has the measurement script shape, the snapshot commands and a private measurement record.

## 2. Find the one cause that matters most

Break the baseline number into its parts and rank them: which step of the flow takes the time (each step in the report), which check fails and with what reason, which request repeats, which screen holds the memory. Read the code behind the biggest part. Write one hypothesis with a mechanism you can point to, such as "the list refetches after every keystroke: 6 of the 9 requests in step 4". A hypothesis without evidence from the baseline is not a cause yet: measure more before changing anything.

## 3. Try one bounded change at a time

For each attempt, up to the budget:

1. **Snapshot** the working tree before the change (`snap` in [references/climb.md](references/climb.md)): it records the whole tree, the person's own edits included, without touching the index or any file.
2. **Change one thing,** the smallest in-scope edit that tests the hypothesis. Never batch two ideas into one attempt: if it helps, you won't know which part did.
3. **Make it reachable** the same way the baseline was: the same build steps, uploaded with `revyl build upload` and recorded with its build id, or the same dev loop or local command.
4. **Remeasure** under the baseline's conditions, the same number of times.
5. **Keep it** only when the median moved in the goal's direction by more than the noise floor and every guardrail held. Otherwise **revert it**: reverse exactly that attempt's diff (`undo` in [references/climb.md](references/climb.md)), and check the tree matches the snapshot again.
6. Record the hypothesis, files, repeat values and why you kept or reverted the change.

The next attempt starts from the current best. Once the target is reached, or the budget is about to run out, repeat the full measurement set on the final state under the same conditions: the result is what that remeasure shows, not the best single attempt.

**Stop** when the target is reached, the budget is spent, two attempts in a row weren't kept, conditions changed under you (a different device host model, a deploy mid-run, data drift), or the flow itself breaks. Say which.

Only claim the target when the final measurement meets it and every guardrail holds. Comparable numbers short of the goal mean it was missed; a broken baseline, changed conditions, missing guardrail or improvement within noise can't establish a win. Keep the original and final measurements, build or tree, device, guardrails, changed files and stop reason in `$OUT/handoff.md`. Save session IDs one per line in `$OUT/sessions.txt` for /artifact. Confirm each owned session ended.

## 4. Show what changed

“Search results appeared in 3.8 s, down from 6.1 s and under the 4 s target.” Use the final median, not the fastest attempt. Timing is the evidence here: keep the [canvas](references/revyl-artifact.md) text-only and link the baseline and final sessions in the handoff.

For a visible improvement, show one crop of the result linked to its session. If it didn't repeat, say so: “Search took 4.9 s on the final check, still above the 4 s target.” If the baseline was too noisy, explain that instead of claiming a gain.
