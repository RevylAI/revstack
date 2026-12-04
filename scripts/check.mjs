#!/usr/bin/env node
// Checks that every skill and manifest is installable: run with `node scripts/check.mjs`.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const errors = [];
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

const agent = json('plugin.json');
const claude = json('.claude-plugin/plugin.json');
const claudeMarket = json('.claude-plugin/marketplace.json');
const cursorMarket = json('.cursor-plugin/marketplace.json');
json('mcp.json');

if (agent.name !== 'revstack' || claude.name !== 'revstack') errors.push('plugin.json and .claude-plugin/plugin.json must both be named revstack');
if (agent.version !== claude.version) errors.push(`version mismatch: plugin.json ${agent.version}, .claude-plugin/plugin.json ${claude.version}`);
for (const [file, m] of [['.claude-plugin/marketplace.json', claudeMarket], ['.cursor-plugin/marketplace.json', cursorMarket]]) {
  if (!m.plugins?.some((p) => p.name === 'revstack' && p.source === './')) errors.push(`${file} must list revstack with source ./`);
}

const skills = existsSync(join(root, 'skills'))
  ? readdirSync(join(root, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  : [];
for (const name of skills) {
  const file = join('skills', name, 'SKILL.md');
  if (!existsSync(join(root, file))) { errors.push(`${file} is missing`); continue; }
  const text = readFileSync(join(root, file), 'utf8');
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) { errors.push(`${file} has no frontmatter`); continue; }
  const field = (k) => fm[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1]?.trim();
  if (field('name') !== name) errors.push(`${file}: frontmatter name must be "${name}"`);
  const description = field('description') ?? '';
  if (description.length < 40) errors.push(`${file}: description must say when to use the skill`);
  if (description.length > 1024) errors.push(`${file}: description is over 1024 characters`);
  if (!/^["']/.test(description) && /: | #/.test(description)) errors.push(`${file}: description has ": " or " #", which ends a plain YAML value; quote it or reword (Cursor drops the skill)`);
  if (/\b(sk|ghp|gho|rvl)_[A-Za-z0-9]{16,}/.test(text)) errors.push(`${file}: looks like it contains a credential`);
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ revstack ${agent.version}: ${skills.length} skill(s) ${skills.length ? `(${skills.join(', ')})` : ''} and every manifest check out`);
