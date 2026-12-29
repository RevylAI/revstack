# .revyl/verify.md

Plain Markdown that people edit by hand. `/verify` reads it at the start of a run. Nothing parses it, so the headings are a convention: keep them so that both `/verify` and a reader find things.

```markdown
# Verifying this repository

Read by /verify. App IDs, build settings and session profiles live in .revyl/config.yaml.

## Every app

- Off-limits: production, except to look; real customer accounts; sending email.
- Test data: prefix records with verify- and delete them afterwards.
- Before commits: always ask

## Store (web)

- Paths: apps/web/, packages/ui/
- Platform: web
- Environment: the pull request's preview, which uses staging data.
- Get the change running: every pull request gets a preview deployment; its URL is in the "Preview" check on the pull request.
- Sign in: session profile `store-buyer`
- Key flows:
  1. Search for "mug", open the first result, add it to the cart. Pass: the cart shows 1 item and a total.
  2. Remove that item from the cart. Pass: the cart says it is empty.
  3. Open Orders. Pass: the list shows at least one past order.
- Edge cases:
  - Add the same mug twice. Pass: one line with quantity 2.
  - Reload the cart. Pass: the items are still there.
- Off-limits: Place order.

## Store (iOS)

- Paths: apps/mobile/, packages/ui/
- Platform: ios
- Environment: staging.
- Get the change running: `npm run build:sim` in apps/mobile, then upload the .app to the app in build profile `ios-dev`.
- Sign in: none needed for browsing. Checkout: Not known yet.
- Key flows:
  1. Open the app, tap Browse, open a product. Pass: the product's name, price and photo show.
- Off-limits: push notification settings.
```

## Rules

- **One section per app**, with `Paths` so `/verify` can match a diff to it. A path may appear in several apps. A shared package goes under every app that uses it. A repository with one app needs one section, and its `Paths` can be "the whole repository". Without a .revyl/config.yaml, leave out the sentence that points to it; when it's in an app's folder, write that path and that `revyl` runs from that folder.
- **Every app** holds what no single app owns. An off-limits line that doesn't name an app goes there; a sign-in that doesn't name one is a question to ask. "Before commits" is `always run`, `always ask` or `off`, the team's answer from `/setup-verify` ([hosts.md](hosts.md)). Leave it out if nobody has answered; `/verify` then asks.
- **How to find it, not where it was today.** "The Preview check on the pull request" stays true; one deployment's URL or build id doesn't.
- **Names, not values,** for anything in `.revyl/config.yaml`. If the two disagree, the config is right.
- **One to three key flows per app,** most important first, each with its own pass condition. `/verify` picks the ones a change can affect, so a longer list only makes runs slower to plan.
- **Edge cases are optional,** zero to three per app: what has broken before or easily could, each with its pass condition. After its main checks, `/verify` tries the ones that fit the change and picks others from the diff: 2 to 4 in all, or one before a commit.
- **A pass condition is visible:** "the cart shows 1 item", not "the cart works".
- **Never here:** passwords, account emails, keys, cookies, sign-in links, signed URLs, customer data, or permission to spend, use production or change accounts. The one exception is `Before commits: always run`, which lets `/verify` start one session per commit without asking. Off-limits lines only narrow what `/verify` may do.
- **Named but not working yet,** such as a profile whose script is missing: write the name and "not working yet", and drop those words once it works.
- **"Not known yet"** is a fine value. `/verify` works it out or asks.
- Keep it to about a page. Delete what stops being true.
