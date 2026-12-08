import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { syncExternal } from './sync-external.mjs';

function setup() {
  const base = mkdtempSync(join(tmpdir(), 'sync-external-'));
  const repoRoot = join(base, 'repo');
  const plugin = join(base, 'plugin');
  mkdirSync(join(repoRoot, '.claude-plugin'), { recursive: true });
  writeFileSync(join(repoRoot, '.claude-plugin/marketplace.json'), JSON.stringify({
    plugins: [{ name: 'demo', source: { source: 'github', repo: 'Org/demo' } }],
  }));
  mkdirSync(join(plugin, '.claude-plugin'), { recursive: true });
  writeFileSync(join(plugin, '.claude-plugin/plugin.json'), JSON.stringify({ name: 'demo', version: '1.2.3' }));
  writeFileSync(join(plugin, 'CHANGELOG.md'), '## 1.2.3 - 2026-01-01\n\n- **feat:** x\n');
  mkdirSync(join(plugin, 'skills/go'), { recursive: true });
  writeFileSync(join(plugin, 'skills/go/SKILL.md'), '---\nname: go\ndescription: Go now\n---\n\nSECRET BODY\n');
  mkdirSync(join(plugin, 'skills/help'), { recursive: true });
  writeFileSync(join(plugin, 'skills/help/SKILL.md'), '---\nname: help\ndescription: Helper\nuser-invocable: false\n---\n\nbody\n');
  return { repoRoot, plugin };
}

test('sync copies the manifest, the changelog, and user skills only', () => {
  const { repoRoot, plugin } = setup();
  const version = syncExternal(plugin, repoRoot, 'Org/demo');
  assert.equal(version, '1.2.3');
  assert.ok(existsSync(join(repoRoot, 'external/demo/.claude-plugin/plugin.json')));
  assert.ok(existsSync(join(repoRoot, 'external/demo/CHANGELOG.md')));
  assert.ok(existsSync(join(repoRoot, 'external/demo/skills/go/SKILL.md')));
  assert.ok(!existsSync(join(repoRoot, 'external/demo/skills/help')));
});

test('sync keeps only the front matter of a skill', () => {
  const { repoRoot, plugin } = setup();
  syncExternal(plugin, repoRoot, 'Org/demo');
  const copied = readFileSync(join(repoRoot, 'external/demo/skills/go/SKILL.md'), 'utf8');
  assert.ok(copied.trimEnd().endsWith('\n---'));
  assert.ok(!copied.includes('SECRET BODY'));
});

test('sync removes files the plugin no longer has', () => {
  const { repoRoot, plugin } = setup();
  mkdirSync(join(repoRoot, 'external/demo/skills/old'), { recursive: true });
  writeFileSync(join(repoRoot, 'external/demo/skills/old/SKILL.md'), '---\nname: old\n---\n');
  syncExternal(plugin, repoRoot, 'Org/demo');
  assert.ok(!existsSync(join(repoRoot, 'external/demo/skills/old/SKILL.md')));
});

test('sync without a manifest fails', () => {
  const { repoRoot } = setup();
  const empty = mkdtempSync(join(tmpdir(), 'sync-empty-'));
  assert.throws(() => syncExternal(empty, repoRoot, 'Org/demo'), /plugin\.json/);
});

test('sync rejects an unsafe plugin name and deletes nothing', () => {
  for (const name of ['..', '../x', '', '.', undefined]) {
    const { repoRoot, plugin } = setup();
    mkdirSync(join(repoRoot, 'keep'));
    writeFileSync(join(repoRoot, 'keep/f'), 'x');
    mkdirSync(join(repoRoot, 'external/other'), { recursive: true });
    writeFileSync(join(repoRoot, 'external/other/f'), 'x');
    writeFileSync(join(plugin, '.claude-plugin/plugin.json'), JSON.stringify({ name, version: '1.0.0' }));
    assert.throws(() => syncExternal(plugin, repoRoot, 'Org/demo'), /invalid plugin name/, String(name));
    assert.ok(existsSync(join(repoRoot, 'keep/f')));
    assert.ok(existsSync(join(repoRoot, 'external/other/f')));
  }
});

test('sync skips a skill with no front matter', () => {
  const { repoRoot, plugin } = setup();
  mkdirSync(join(plugin, 'skills/bare'));
  writeFileSync(join(plugin, 'skills/bare/SKILL.md'), 'Intro\n\n---\n\nBODY TEXT\n');
  syncExternal(plugin, repoRoot, 'Org/demo');
  assert.ok(!existsSync(join(repoRoot, 'external/demo/skills/bare')));
});

test('sync leaves no temp folder behind', () => {
  const { repoRoot, plugin } = setup();
  syncExternal(plugin, repoRoot, 'Org/demo');
  assert.deepEqual(readdirSync(join(repoRoot, 'external')), ['demo']);
});

test('sync removes its temp folder when the copy fails', () => {
  const { repoRoot, plugin } = setup();
  rmSync(join(plugin, 'CHANGELOG.md'));
  mkdirSync(join(plugin, 'CHANGELOG.md'));
  assert.throws(() => syncExternal(plugin, repoRoot, 'Org/demo'));
  const leftovers = readdirSync(join(repoRoot, 'external')).filter((name) => name.includes('.tmp-'));
  assert.deepEqual(leftovers, []);
});

test('sync warns about a skill with no front matter', () => {
  const { repoRoot, plugin } = setup();
  writeFileSync(join(plugin, 'skills/go/SKILL.md'), 'no front matter\n');
  const original = console.error;
  const warnings = [];
  console.error = (message) => warnings.push(message);
  try {
    syncExternal(plugin, repoRoot, 'Org/demo');
  } finally {
    console.error = original;
  }
  assert.ok(warnings.some((message) => message.includes('no front matter')));
});

test('sync keeps only the front matter of each command', () => {
  const { repoRoot, plugin } = setup();
  mkdirSync(join(plugin, 'commands'));
  writeFileSync(join(plugin, 'commands/run.md'), '---\ndescription: Run it\n---\n\nCOMMAND BODY\n');
  syncExternal(plugin, repoRoot, 'Org/demo');
  const copied = readFileSync(join(repoRoot, 'external/demo/commands/run.md'), 'utf8');
  assert.equal(copied, '---\ndescription: Run it\n---\n');
});

test('sync copies the catalog files that exist', () => {
  const { repoRoot, plugin } = setup();
  mkdirSync(join(plugin, 'catalog'));
  writeFileSync(join(plugin, 'catalog/content.json'), '{"tagline":"t"}\n');
  writeFileSync(join(plugin, 'catalog/page.en.yaml'), '__HOOK__: h\n');
  syncExternal(plugin, repoRoot, 'Org/demo');
  assert.equal(readFileSync(join(repoRoot, 'external/demo/catalog/content.json'), 'utf8'), '{"tagline":"t"}\n');
  assert.equal(readFileSync(join(repoRoot, 'external/demo/catalog/page.en.yaml'), 'utf8'), '__HOOK__: h\n');
  assert.ok(!existsSync(join(repoRoot, 'external/demo/catalog/page.zh-TW.yaml')));
  assert.ok(!existsSync(join(repoRoot, 'external/demo/catalog/content.zh-TW.json')));
});

test('sync skips a command with no front matter and warns', () => {
  const { repoRoot, plugin } = setup();
  mkdirSync(join(plugin, 'commands'));
  writeFileSync(join(plugin, 'commands/bare.md'), 'no front matter\n');
  const original = console.error;
  const warnings = [];
  console.error = (message) => warnings.push(message);
  try {
    syncExternal(plugin, repoRoot, 'Org/demo');
  } finally {
    console.error = original;
  }
  assert.ok(!existsSync(join(repoRoot, 'external/demo/commands/bare.md')));
  assert.ok(warnings.some((message) => message.includes('bare.md') && message.includes('no front matter')));
});

test('sync accepts the listed repo in any letter case, as GitHub does', () => {
  const { repoRoot, plugin } = setup();
  assert.equal(syncExternal(plugin, repoRoot, 'org/DEMO'), '1.2.3');
});

test('sync refuses a plugin that marketplace.json does not list, and writes nothing', () => {
  const { repoRoot, plugin } = setup();
  writeFileSync(join(plugin, '.claude-plugin/plugin.json'), JSON.stringify({ name: 'stranger', version: '1.0.0' }));
  assert.throws(() => syncExternal(plugin, repoRoot, 'Org/stranger'), /"stranger" is not in \.claude-plugin\/marketplace\.json/);
  assert.ok(!existsSync(join(repoRoot, 'external')));
});

test('sync refuses a listed plugin sent from a repository other than its own', () => {
  const { repoRoot, plugin } = setup();
  assert.throws(() => syncExternal(plugin, repoRoot, 'Mallory/demo'), /"demo" syncs only from Org\/demo, not Mallory\/demo/);
  assert.ok(!existsSync(join(repoRoot, 'external')));
});
