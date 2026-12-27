# Setup Verify

Prepares a repository for `/verify`, once for everyone who works in it. Installs the shared `/verify` into the repository, writes what it should know about each app to `.revyl/verify.md`, and keeps a verify skill you already have until you decide what happens to it. Asks once what Claude Code should do before commits: always run `/verify`, always ask before a device session (the default), or off. Starts no Revyl session unless you say yes.

## Structure

- `SKILL.md` - Scope, finding facts, writing the context file, installing and updating
- `references/existing-skill.md` - Finding a verify skill the repository already has, moving its facts, and the choice to replace, rename or keep it
- `references/context-file.md` - The layout and rules of `.revyl/verify.md`
- `references/hosts.md` - What teammates get in Claude Code, Cursor, Codex, OpenCode and Capy
- `references/revyl-artifact.md` - One observation, evidence links, privacy and the local fallback

## When to use

- "/setup-verify"
- "Install /verify for everyone who works in this repo"
- "We already have a verify skill. Move it to the shared one"
- "Teach /verify how our iOS and web apps build and sign in"
- "Update the /verify in this repo"
