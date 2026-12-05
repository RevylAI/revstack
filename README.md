# revstack

Revyl's slash skills for coding agents. Each skill turns one question about your product into a run on real Revyl cloud browsers, iOS simulators, Android emulators or Macs, and ends with one verdict and the session link.

| Skill | Ask it | It ends with |
| --- | --- | --- |
| `/verify` | "verify my change", "prove the PR works" | PASS, FAIL or INCONCLUSIVE for the change, with what was checked |
| `/chaos` | "chaos-test the sign-up flow", "try to break checkout" | A verdict for the flow plus a findings table: what broke, how to reproduce it, how bad it is |

More skills join as they earn their place. Every skill drives Revyl with the `revyl` CLI, one command per step, and opens, signs in and stops every session itself, so you never manage a device, a Mac or a snapshot yourself.

## Install

One repository installs everywhere; nothing gets copied into your project.

- **Claude Code:** `/plugin marketplace add RevylAI/revstack`, then `/plugin install revstack@revstack`.
- **Cursor:** in **Customize**, add a plugin **From GitHub Repository** with `https://github.com/RevylAI/revstack`.
- **Capy:** under Settings → MCP & plugins, choose Add → **From GitHub repository** with `https://github.com/RevylAI/revstack`, then click **Sync** after each update.
- **Any other agent that reads skills:** copy `skills/<name>/` into the folder your agent reads skills from, such as `.agents/skills/` or `.claude/skills/`. Each skill folder stands alone.

The skills run the `revyl` CLI, so install it (`curl -fsSL https://revyl.com/install.sh | sh`, `brew install RevylAI/tap/revyl` or `uv tool install revyl`) and sign in with `revyl auth login`, or set `REVYL_API_KEY` to a key from Revyl (Settings → API keys). `revyl auth status` checks the sign-in. Sessions are billed to that key's organization.

## How every skill behaves

[CONVENTIONS.md](CONVENTIONS.md) is the contract: the `revyl` CLI is the only runtime, the environment is picked from facts (production is view-only), sessions and snapshots are handled for you and always closed, artifacts go under `.verify/`, and every run ends with one PASS, FAIL or INCONCLUSIVE verdict and the session link.

## Contributing

Add a skill as `skills/<name>/SKILL.md`, follow [CONVENTIONS.md](CONVENTIONS.md), and run `node scripts/check.mjs`. [CODEOWNERS](.github/CODEOWNERS) names who reviews each skill; the Verify team owns `/verify`.
