#!/usr/bin/env node
// Generates CATALOG.md, per-plugin README.md, and site/data/plugins.json from
// the single source of truth (marketplace.json, each plugin's catalog/ folder,
// command/skill frontmatter, and the categories in content/plugins.content.json). Run via ./scripts/cicd.sh GEN|CHECK.
//
//   node scripts/generate-docs.mjs            # write outputs
//   node scripts/generate-docs.mjs --check    # exit 1 if any output is stale

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseFrontmatter } from './lib/frontmatter.mjs';
import { buildModel, commandName, isDeprecated, firstSentence } from './lib/collect.mjs';
import { renderCatalog } from './lib/render-catalog.mjs';
import { renderReadme } from './lib/render-readme.mjs';
import { buildSiteData } from './lib/site-data.mjs';
import { pickFreshTranslations } from './lib/zh-tw.mjs';

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

function readJSON(rel) {
  return JSON.parse(readFileSync(join(REPO_ROOT, rel), 'utf8'));
}

function readOptionalJSON(rel) {
  return existsSync(join(REPO_ROOT, rel)) ? readJSON(rel) : undefined;
}

function readOptionalText(rel) {
  return existsSync(join(REPO_ROOT, rel)) ? readFileSync(join(REPO_ROOT, rel), 'utf8') : undefined;
}

function listMarkdown(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => join(dir, f));
}

function makeReadPlugin() {
  return (pluginName, folder) => {
    const dir = join(REPO_ROOT, folder);
    if (!existsSync(dir) || !statSync(dir).isDirectory()) {
      throw new Error(`Plugin folder not found: ${folder} (for "${pluginName}")`);
    }

    const commands = listMarkdown(join(dir, 'commands'))
      .map((file) => ({
        name: commandName(pluginName, basename(file, '.md')),
        description: parseFrontmatter(readFileSync(file, 'utf8')).description ?? '',
      }))
      .filter((c) => c.description && !isDeprecated(c.description))
      .sort((a, b) => a.name.localeCompare(b.name));

    const skillsDir = join(dir, 'skills');
    const skills = (existsSync(skillsDir) ? readdirSync(skillsDir) : [])
      .map((entry) => join(skillsDir, entry, 'SKILL.md'))
      .filter((f) => existsSync(f))
      .map((file) => {
        const fm = parseFrontmatter(readFileSync(file, 'utf8'));
        return { name: fm.name ?? basename(dirname(file)), description: firstSentence(fm.description, 140) };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    const changelogPath = join(dir, 'CHANGELOG.md');
    const changelog = existsSync(changelogPath) ? readFileSync(changelogPath, 'utf8') : '';

    const manifestPath = join(dir, '.claude-plugin', 'plugin.json');
    const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null;

    const content = readOptionalJSON(join(folder, 'catalog/content.json'));
    const zhTW = readOptionalJSON(join(folder, 'catalog/content.zh-TW.json'));
    const page = Object.fromEntries(
      [['en', 'page.en.yaml'], ['zh-TW', 'page.zh-TW.yaml']]
        .map(([lang, file]) => [lang, readOptionalText(join(folder, 'catalog', file))])
        .filter(([, text]) => text !== undefined),
    );

    return { commands, skills, changelog, manifest, content, zhTW, page };
  };
}

function buildOutputs() {
  const marketplace = readJSON('.claude-plugin/marketplace.json');
  const { categories } = readJSON('content/plugins.content.json');
  const model = buildModel({ marketplace, categories, readPlugin: makeReadPlugin() });
  const zhTWByPlugin = Object.fromEntries(model.plugins.map((p) => [p.name, p.zhTW]));
  const zhTW = pickFreshTranslations(model.plugins, { plugins: zhTWByPlugin });

  const outputs = [
    { path: 'CATALOG.md', body: renderCatalog(model) },
    { path: 'site/data/plugins.json', body: `${JSON.stringify(buildSiteData(model, zhTW.byPlugin), null, 2)}\n` },
  ];
  for (const plugin of model.plugins.filter((p) => p.local)) {
    outputs.push({ path: join(plugin.source, 'README.md'), body: renderReadme(plugin, model) });
  }
  return { outputs, translationWarnings: zhTW.warnings };
}

function writeOutput({ path, body }) {
  const abs = join(REPO_ROOT, path);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, body);
}

function isStale({ path, body }) {
  const abs = join(REPO_ROOT, path);
  return !existsSync(abs) || readFileSync(abs, 'utf8') !== body;
}

function main() {
  const check = process.argv.includes('--check');
  const { outputs, translationWarnings } = buildOutputs();
  translationWarnings.forEach((warning) => console.error(`⚠ ${warning}`));

  if (check) {
    const stale = outputs.filter(isStale).map((o) => o.path);
    if (stale.length) {
      console.error('✖ Out of sync — run `./scripts/cicd.sh GEN`:');
      for (const p of stale) console.error(`  - ${p}`);
    }
    if (translationWarnings.length) {
      console.error('✖ zh-TW translations out of date — update text + translatedFrom in <plugin>/catalog/content.zh-TW.json');
    }
    if (stale.length || translationWarnings.length) process.exit(1);
    console.log(`✓ ${outputs.length} generated files in sync`);
    return;
  }

  outputs.forEach(writeOutput);
  console.log(`✓ wrote ${outputs.length} files (CATALOG.md, per-plugin READMEs, site data)`);
}

main();
