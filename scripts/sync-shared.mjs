#!/usr/bin/env node
// Copies every shared reference in docs/ (a file that opens its body with the shared marker) into each skill's references/, since a skill may be installed without the others: run with `node scripts/sync-shared.mjs`.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const isShared = (text) => text.includes('<!-- Shared by every revstack skill.');
const shared = readdirSync(join(root, 'docs')).filter((f) => f.endsWith('.md') && isShared(readFileSync(join(root, 'docs', f), 'utf8')));
const skills = readdirSync(join(root, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
for (const name of shared) {
  const source = readFileSync(join(root, 'docs', name), 'utf8');
  for (const skill of skills) {
    mkdirSync(join(root, 'skills', skill, 'references'), { recursive: true });
    writeFileSync(join(root, 'skills', skill, 'references', name), source);
  }
}
console.log(`✓ copied ${shared.join(', ')} into ${skills.length} skill(s)`);
