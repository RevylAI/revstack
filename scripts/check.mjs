#!/usr/bin/env node
// Checks that every skill and manifest is installable and every skill folder follows the Agent Skills layout: run with `node scripts/check.mjs`.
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

const sharedReferences = readdirSync(join(root, 'docs')).filter((f) => f.endsWith('.md') && readFileSync(join(root, 'docs', f), 'utf8').includes('<!-- Shared by every revstack skill.'));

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

  const dir = join('skills', name);
  const readme = join(dir, 'README.md');
  if (!existsSync(join(root, readme))) errors.push(`${readme} is missing`);
  else {
    const r = readFileSync(join(root, readme), 'utf8');
    if (!/^## Structure$/m.test(r)) errors.push(`${readme}: needs a "## Structure" section listing the folder's files`);
    const whenToUse = r.split(/^## When to use$/m)[1];
    const prompts = whenToUse ? whenToUse.split(/^## /m)[0].match(/^- ".+"$/gm) ?? [] : [];
    if (prompts.length < 3 || prompts.length > 5) errors.push(`${readme}: "## When to use" needs 3 to 5 example prompts as - "…" bullets (found ${prompts.length})`);
  }

  const metaFile = join(dir, 'metadata.json');
  if (!existsSync(join(root, metaFile))) errors.push(`${metaFile} is missing`);
  else {
    let meta;
    try { meta = json(metaFile); } catch (e) { errors.push(`${metaFile}: not valid JSON (${e.message})`); }
    if (meta) {
      const keys = ['version', 'organization', 'date', 'abstract', 'references'];
      const extra = Object.keys(meta).filter((k) => !keys.includes(k));
      if (extra.length) errors.push(`${metaFile}: unexpected keys ${extra.join(', ')}`);
      if (!/^\d+\.\d+\.\d+$/.test(meta.version ?? '')) errors.push(`${metaFile}: version must be semver such as 1.0.0`);
      if (meta.organization !== 'Revyl') errors.push(`${metaFile}: organization must be "Revyl"`);
      if (!/^[A-Z][a-z]+ \d{4}$/.test(meta.date ?? '')) errors.push(`${metaFile}: date must look like "December 2026"`);
      if (typeof meta.abstract !== 'string' || meta.abstract.length < 80) errors.push(`${metaFile}: abstract must be one paragraph`);
      if (!Array.isArray(meta.references) || !meta.references.every((u) => typeof u === 'string' && /^https:\/\/\S+$/.test(u))) errors.push(`${metaFile}: references must be a list of public https URLs`);
    }
  }

  const markdown = [];
  const collect = (rel) => {
    for (const entry of readdirSync(join(root, rel), { withFileTypes: true })) {
      const path = join(rel, entry.name);
      if (entry.isDirectory()) collect(path);
      else if (entry.name.endsWith('.md')) markdown.push(path);
    }
  };
  collect(dir);
  for (const md of markdown) {
    const body = readFileSync(join(root, md), 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const [, target] of body.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const resolved = join(md, '..', target.split('#')[0]);
      if (!resolved.startsWith(dir + '/')) { errors.push(`${md}: link ${target} leaves the skill folder`); continue; }
      if (!existsSync(join(root, resolved))) errors.push(`${md}: link ${target} does not resolve`);
    }
  }
  for (const ref of sharedReferences) {
    const copy = join(dir, 'references', ref);
    if (!existsSync(join(root, copy))) errors.push(`${copy} is missing; run node scripts/sync-shared.mjs`);
    else if (readFileSync(join(root, copy), 'utf8') !== readFileSync(join(root, 'docs', ref), 'utf8')) errors.push(`${copy} differs from docs/${ref}; edit the source and run node scripts/sync-shared.mjs`);
  }
  if (existsSync(join(root, dir, 'references'))) {
    const linked = [...text.matchAll(/\]\((references\/[^)\s#]+)/g)].map((m) => m[1]);
    for (const ref of readdirSync(join(root, dir, 'references')).filter((f) => f.endsWith('.md'))) {
      if (!linked.includes(`references/${ref}`)) errors.push(`${file}: references/${ref} is never linked from SKILL.md`);
    }
  }
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ revstack ${agent.version}: ${skills.length} skill(s)${skills.length ? ` (${skills.join(', ')})` : ''}, ${fileCount} files, ${(byteCount / 1024).toFixed(0)} KiB; manifests and skills meet Capy's plugin rules`);
