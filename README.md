# revstack

Revyl's slash skills for coding agents. Each skill turns one question about your product into a run on real Revyl cloud browsers, iOS simulators, Android emulators or Macs, and ends with one verdict and the session link.

| Skill | Ask it | It ends with |
| --- | --- | --- |
| `/verify` | "verify my change", "prove the PR works" | PASS, FAIL or INCONCLUSIVE for the change, with what was checked |
| `/chaos` | "chaos-test the sign-up flow", "try to break checkout" | A verdict for the flow plus a findings table: what broke, how to reproduce it, how bad it is |

More skills join as they earn their place. Every skill runs on the [Verify SDK](https://github.com/RevylAI/verify) (`@revyl/verify`), which opens, signs in, keeps warm and closes every session, so you never manage a device, a Mac or a snapshot yourself.

## Install

One repository installs everywhere; nothing gets copied into your project.

- **Claude Code:** `/plugin marketplace add RevylAI/revstack`, then `/plugin install revstack@revstack`.
- **Cursor:** in **Customize**, add a plugin **From GitHub Repository** with `https://github.com/RevylAI/revstack`.
- **Capy:** under Settings → MCP & plugins, choose Add → **From GitHub repository** with `https://github.com/RevylAI/revstack`, then click **Sync** after each update.
- **Any other agent that reads skills:** copy `skills/<name>/` into the folder your agent reads skills from, such as `.agents/skills/` or `.claude/skills/`. Each skill folder stands alone.

The skills run `npx @revyl/verify`, so the project needs Node.js 22.18 or later and a Revyl sign-in: `npx @revyl/verify login`, or `REVYL_API_KEY` set to a key from Revyl (Settings → API keys). Sessions are billed to that key's organization.

## How every skill behaves

[CONVENTIONS.md](CONVENTIONS.md) is the contract: the Verify SDK is the only runtime, the environment is picked from facts (production is view-only), sessions and snapshots are handled for you and always closed, artifacts go under `.verify/`, and every run ends with one PASS, FAIL or INCONCLUSIVE verdict and the session link.

## Contributing

Add a skill as `skills/<name>/SKILL.md`, follow [CONVENTIONS.md](CONVENTIONS.md), and run `node scripts/check.mjs`. [CODEOWNERS](.github/CODEOWNERS) names who reviews each skill; the Verify team owns `/verify`.
