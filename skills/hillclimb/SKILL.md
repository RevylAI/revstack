---
name: hillclimb
description: Use on "/hillclimb", "hill-climb <metric>", "make <flow> faster step by step", "get this check passing reliably" or "improve <metric> without breaking anything". It improves one user-visible goal from first principles, bottom up. It states the goal and a measured baseline, finds the one cause that contributes most, tries one bounded change at a time, remeasures under the same conditions on Revyl with the revyl CLI (or locally when the metric is local), keeps only changes the numbers back that hold every guardrail, reverts only its own attempts, and stops on the target, the budget or no progress. It ends with one verdict, the session links and a climb table of every attempt.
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

## 1. State the goal and measure the baseline

Write this down before any change, in the run's folder `.verify/hillclimb/<run-id>/` (`$OUT`) as `goal.md`:

- **Goal:** the user-visible outcome and its metric, with a direction and a target, such as "the create flow's validation step finishes, median of 3, under 4 s". Ask when the person gave no target; "as far as the budget goes" is a valid answer.
- **Measure:** the exact commands that produce the number, the conditions held fixed (device model and OS from `revyl device targets --json`, the same app and data, the same flow steps, the same number of repeats) and where the number is read from (a field of saved JSON, never a screen).
- **Guardrails:** what must not get worse: every validation in the flow still passes, and each other metric the change could move stays within a stated limit.
- **Budget and stop rules:** attempts, device-minutes, and "stop after 2 attempts in a row that aren't kept".

Then measure the baseline 3 times. Its spread (highest minus lowest) is the noise floor. When the spread is larger than the change you're looking for, the climb can't tell an improvement from noise: report INCONCLUSIVE with the numbers, or ask for more repeats within the budget.

| Goal | Where the number comes from |
| --- | --- |
| A flow's time | `revyl device report --session-id <id> --json` (`duration_seconds`, and each step in `steps[]`), or wall-clock around each command saved to a file |
| A check that fails or flakes | Each `revyl device validation` JSON (`step_output.validation_result`), counted over the repeats |
| CPU, memory, FPS (iOS, Android) | `revyl run perf <session-id> --id-kind session --json` once the session has stopped |
| Network calls | `revyl device requests --no-follow --json` (`status_code` per row) |
| A test that runs unattended | `revyl test run` (billed per run) and `revyl test report <task id> --json` |
| Something local | The command's own output, saved to a file |

[references/climb.md](references/climb.md) has the measurement script shape, the snapshot commands and the climb table.

## 2. Find the one cause that matters most

Break the baseline number into its parts and rank them: which step of the flow takes the time (each step in the report), which check fails and with what reason, which request repeats, which screen holds the memory. Read the code behind the biggest part. Write one hypothesis with a mechanism you can point to, such as "the list refetches after every keystroke: 6 of the 9 requests in step 4". A hypothesis without evidence from the baseline is not a cause yet: measure more before changing anything.

## 3. Try one bounded change at a time

For each attempt, up to the budget:

1. **Snapshot** the working tree before the change (`snap` in [references/climb.md](references/climb.md)): it records the whole tree, the person's own edits included, without touching the index or any file.
2. **Change one thing,** the smallest edit that tests the hypothesis, in the files that cause touches. Never batch two ideas into one attempt: if it helps, you won't know which part did.
3. **Make it reachable** the same way the baseline was: the same build steps, uploaded with `revyl build upload` and recorded with its build id, or the same dev loop or local command.
4. **Remeasure** under the baseline's conditions, the same number of times.
5. **Keep it** only when the median moved in the goal's direction by more than the noise floor and every guardrail held. Otherwise **revert it**: reverse exactly that attempt's diff (`undo` in [references/climb.md](references/climb.md)), and check the tree matches the snapshot again.
6. Add a row to the climb table: the hypothesis, the files, the three numbers, kept or reverted and why.

The next attempt starts from the current best. Once the target is reached, or the budget is about to run out, remeasure the final state once more under the same conditions: the result is what that remeasure shows, not the best single attempt.

**Stop** when the target is reached, the budget is spent, two attempts in a row weren't kept, conditions changed under you (a different device host model, a deploy mid-run, data drift), or the flow itself breaks. Say which.

## 4. Report one verdict

- **PASS:** the final remeasure reaches the target, and every guardrail held.
- **FAIL:** the measurements were comparable but the climb stopped (budget or no progress) short of the target. List what was kept and how far it moved.
- **INCONCLUSIVE:** the baseline couldn't be measured or was noisier than the target delta, the flow failed at baseline, conditions changed, or nothing Revyl could reach.

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <goal> went from <baseline> to <final> (<target>)
- Change or flow: <the goal's flow>, <commit or tree>, <build ids>, on <device and OS>
- Session: <the session links (`viewer_url`), or "none: measured on this machine">
- Checked: <each attempt, ✓ kept or ✗ reverted, with its median and the guardrails>
- Not covered: <what wasn't measured, and why>
```

Under it, the climb table, the files still changed and the stop reason. Save the block as `$OUT/verdict.md` and the run's session ids as `$OUT/sessions.txt`, one per line, so /artifact can distill it later without rerunning anything. Then hand back the result page by [references/revyl-artifact.md](references/revyl-artifact.md): it leads with the baseline and final screens when the goal is visible, otherwise with lines from CLI output (`✓ Median 6.1 s → 3.8 s (CLI output)`); the climb table goes in the `<details>`.

## More

- /perf compares two builds once; /hillclimb keeps changing one build to move a goal. /stress repeats one flow to see if it holds up; /chaos tries to break it.
- `revyl <command> --help` documents every command and flag.
