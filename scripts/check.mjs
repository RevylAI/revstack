#!/usr/bin/env node
// Checks that every skill and manifest is installable: run with `node scripts/check.mjs`.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const errors = [];
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

const agent = json('plugin.json');
const claude = json('.claude-plugin/plugin.json');
const claudeMarket = json('.claude-plugin/marketplace.json');
const cursorMarket = json('.cursor-plugin/marketplace.json');
const mcp = json('mcp.json');

const schemaVersion = (m) => m.$schema?.match(/^https:\/\/agent-plugins\.org\/schemas\/(\d+\.\d+\.\d+)\/(plugin|mcp)\.schema\.json$/)?.[1];
if (!['1.0.0', '1.1.0'].includes(schemaVersion(agent))) errors.push('plugin.json $schema must be Agent Plugins 1.0.0 or 1.1.0');
if (schemaVersion(mcp) !== schemaVersion(agent)) errors.push(`mcp.json $schema version (${schemaVersion(mcp)}) must match plugin.json (${schemaVersion(agent)})`);

let fileCount = 0;
let byteCount = 0;
const walk = (dir) => {
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '.verify') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else { fileCount += 1; byteCount += statSync(join(root, path)).size; }
  }
};
walk('');
if (fileCount > 2000) errors.push(`the plugin has ${fileCount} files; Capy accepts at most 2,000`);
if (byteCount > 20 * 1024 * 1024) errors.push(`the plugin is ${(byteCount / 1024 / 1024).toFixed(1)} MiB; Capy accepts at most 20 MiB`);

if (agent.name !== 'revstack' || claude.name !== 'revstack') errors.push('plugin.json and .claude-plugin/plugin.json must both be named revstack');
if (agent.version !== claude.version) errors.push(`version mismatch: plugin.json ${agent.version}, .claude-plugin/plugin.json ${claude.version}`);
for (const [file, m] of [['.claude-plugin/marketplace.json', claudeMarket], ['.cursor-plugin/marketplace.json', cursorMarket]]) {
  if (!m.plugins?.some((p) => p.name === 'revstack' && p.source === './')) errors.push(`${file} must list revstack with source ./`);
}

const skills = existsSync(join(root, 'skills'))
  ? readdirSync(join(root, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  : [];
for (const name of skills) {
  if (!/^[a-z0-9-]{1,64}$/.test(name)) errors.push(`skills/${name}: folder names must be lowercase letters, digits and hyphens, at most 64 characters`);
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
console.log(`✓ revstack ${agent.version}: ${skills.length} skill(s)${skills.length ? ` (${skills.join(', ')})` : ''}, ${fileCount} files, ${(byteCount / 1024).toFixed(0)} KiB; manifests and skills meet Capy's plugin rules`);
