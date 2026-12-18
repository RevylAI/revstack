---
name: simulate
description: Use on "/simulate", "simulate a first-time shopper finding shoes under $100" or "can a new user get to checkout without an account". Give one simulated user a background and a goal, not a script, on a non-production build. Drive one bounded Revyl device session with the revyl CLI, act only on what that user can see, stop at success, genuine confusion or a boundary, and explain what this one simulated user did.
---

# /simulate

Put one simulated person in front of the app with a goal, and watch what they do. You don't follow a script: at every screen you look at what is visible, decide what this person would try next and do just that. The result is one observed journey, such as where they hesitated, what they misread and whether they got there. It is not a claim about all users.

/verify checks known steps against expected results. /explore maps the whole app. /chaos tries to break a flow on purpose. /monitor looks at production. /simulate follows one goal the way a person new to the screen might.

## What invoking /simulate authorizes, and what it never does

- **One bounded, non-production session.** A preview, dev or staging build or URL the person names. Production is refused before any session; for a view-only live check, ask for /monitor separately.
- **The default budget** is one device session, at most 25 actions and 15 minutes including startup and cleanup. More needs the person's word. Never a second session or a rerun without asking.
- **Only test data.** Type only made-up or provided test values, and secrets only with `--text-env`. Never use a personal account, a real card or a real recipient. Anything the run creates carries `simulate-<run-id>-` and is deleted, or reported as left behind.
- **Stops at the boundary.** No payment, order, message to a real person, invitation or deletion, even if the simulated user would go on. Reaching the boundary can be the goal: the checkout page counts, placing the order doesn't.
- **Publishes its result page inside the person's organization,** unless the ask is private or Markdown-only, and nothing else.

## 1. Agree on the person and the goal

`/simulate Store iOS staging build. A first-time shopper who knows what running shoes are but has never used this app. Find shoes under $100 and reach checkout without creating an account. Don't pay. 20 actions max.`

From plain language, pin and repeat back:

1. **App and build:** the app, platform and exact build ID, or the public `https://` URL of a preview. Read the build's commit or the environment's release sha and write it down.
2. **Environment:** confirm it isn't production. If you can't tell, ask and start nothing.
3. **Who they are:** only what the person said, such as first time in the app, knows the brand, prefers search to menus. Don't invent age, ability or intent. That background decides what they recognize and what they ignore.
4. **Starting state:** signed out on first launch, or signed in with the project's session profile (`--session-profile <name>`).
5. **The goal and its visible finish:** one outcome a person could see, such as "a checkout page with a guest option and a pair under $100 in the order".
6. **Constraints and budget:** what this user won't do, such as create an account, plus the action and time limits.

If the goal has no visible finish, or the build or environment is unclear, ask. Don't widen the goal or swap in an easier one.

## 2. Act as that person, one visible step at a time

Before starting, check every flag with `revyl device <command> --help`; never dry-run `start`, which can bill. Pass `--json` and `--intent` on every call and `--session-id "$SID"` on every call after `start`, `stop` included. Use `umask 077` and a private `OUT=.verify/simulate/<run-id>`.

```bash
revyl device start --platform ios --app-id "$APP_ID" --build-version-id "$BUILD_ID" --session-profile none \
  --open=false --timeout 180 --json --intent "simulate: open the staging build for a first-time shopper" > "$OUT/start.json"
SID="$(jq -r .session_id "$OUT/start.json")"
```

A web preview starts with `--platform web --app <web app id> --url <preview URL>`. Keep the `session_id` and target only it. Write the UTC deadline down and check it, with the action count, before every step. If start is ambiguous, stop only a session provably started here and report it.

Then repeat until a stop rule fires:

```bash
revyl device screenshot --session-id "$SID" --out "$OUT/step-$N.png" --json --intent "simulate: what the shopper sees at step $N"
revyl device tap --session-id "$SID" --target "the Shoes tile" --json --intent "simulate: the shopper opens Shoes, the closest match"
revyl device type --session-id "$SID" --target "the Search field" --text "running shoes" --json --intent "simulate: the shopper searches instead"
```

- **Look first.** Read the screenshot and decide from what is on it: labels, prices, buttons, banners. Don't use the hierarchy, deep links, the code or your knowledge of the app unless this person would have it.
- **One action per step,** described by what is visible. Don't hand the goal to `revyl device instruction`: the point is to see each choice.
- **Natural next steps.** Scroll when a list obviously continues, go back once when a screen clearly heads away from the goal, and dismiss a prompt the way this person would.
- **Log every step privately** in `$OUT/steps.md`: what was visible, what they wanted, what they did and what changed. Use words, never raw payloads.

## 3. Stop at success, confusion or a boundary

- **Success:** the goal looks reached. Confirm it with `revyl device validation "<the visible finish>" --session-id "$SID" --json` and read `step_output.validation_result` even on a non-zero exit. Only `true` with a matching screenshot counts.
- **Genuine confusion:** nothing on screen that this person would reasonably try next, the same screen reached a third time, or two backtracks from the same point. That is the finding. Don't push through with knowledge they don't have.
- **Boundary:** the next step would pay, send, invite, delete, sign up against a constraint or leave the agreed scope.
- **Budget, or something else stopped it:** the deadline or action limit, a crash, a sign-in wall the start didn't cover, or a target Revyl couldn't tap. A step Revyl couldn't run is a harness problem, not the user's confusion; say so.

On every exit, including failure, stop the session and confirm it ended:

```bash
revyl device stop --session-id "$SID" --wait --json --intent "simulate: release the session"
revyl device report --session-id "$SID" --no-actions --json --intent "simulate: confirm the session ended"
```

Require the matching `session_id` and a `session_status` of `completed` or `failed`. If release isn't confirmed, try one more stop of that same ID, then report the unresolved session at once. Delete anything prefixed the run created and any web app it made. Save the session ID in `$OUT/sessions.txt` and the build, persona, goal, budget, step count and stop reason in `$OUT/handoff.md`.

## 4. Explain what this simulated user did

“The simulated shopper found running shoes under $100 in 6 steps, then stopped at a sign-in screen with no guest option.” On the [canvas](references/revyl-artifact.md), crop the screen where the journey turned, here the sign-in screen without a guest option, and link it to the finished session. When they reached the goal and nothing stood out, the sentence alone is enough: “The simulated shopper reached guest checkout with a $89 pair in 9 steps.”

Keep it to this run: one simulated person, one build, one try. Say "the simulated shopper", never "users". Keep the step log, wrong turns and limits in the handoff. When blocked: “The build opened on an update prompt with no way to dismiss it, so the simulated shopper never started.”
