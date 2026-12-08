// Copy the catalog-visible parts of a plugin from another repository into external/<name>/.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseFrontmatter } from './lib/frontmatter.mjs';

const CLOSING_FENCE = '\n---';
const PLUGIN_SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const CATALOG_FILES = ['content.json', 'content.zh-TW.json', 'page.en.yaml', 'page.zh-TW.yaml'];

// The front matter of a Markdown file with its closing fence, or null (with a warning) when it has none.
function readFrontMatter(path) {
  const text = readFileSync(path, 'utf8');
  if (!text.startsWith('---')) {
    console.error(`warning: skipped ${path}: no front matter`);
    return null;
  }
  const frontMatterEnd = text.indexOf(CLOSING_FENCE, 3);
  if (frontMatterEnd === -1) {
    console.error(`warning: skipped ${path}: front matter has no closing ---`);
    return null;
  }
  return `${text.slice(0, frontMatterEnd + CLOSING_FENCE.length)}\n`;
}

// marketplace.json is the allowlist: a plugin syncs only if the hub lists it, and only
// from the GitHub repository its entry names. GitHub repository names ignore case.
function requireListedPlugin(pluginName, repoRoot, callerRepo) {
  const marketplace = JSON.parse(readFileSync(join(repoRoot, '.claude-plugin/marketplace.json'), 'utf8'));
  const entry = marketplace.plugins.find((plugin) => plugin.name === pluginName);
  if (entry?.source?.source !== 'github') {
    throw new Error(`plugin "${pluginName}" is not in .claude-plugin/marketplace.json as a github source; add it there first`);
  }
  if (String(callerRepo).toLowerCase() !== entry.source.repo.toLowerCase()) {
    throw new Error(`plugin "${pluginName}" syncs only from ${entry.source.repo}, not ${callerRepo}`);
  }
}

export function syncExternal(pluginFolder, repoRoot, callerRepo) {
  const manifestPath = join(pluginFolder, '.claude-plugin/plugin.json');
  if (!existsSync(manifestPath)) throw new Error(`missing plugin manifest: ${manifestPath}`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

  if (typeof manifest.name !== 'string' || !PLUGIN_SLUG.test(manifest.name)) {
    throw new Error(`invalid plugin name in ${manifestPath}: ${JSON.stringify(manifest.name)}`);
  }
  requireListedPlugin(manifest.name, repoRoot, callerRepo);

  const externalRoot = join(repoRoot, 'external');
  const finalTarget = join(externalRoot, manifest.name);
  const target = join(externalRoot, `.${manifest.name}.tmp-${process.pid}`);
  rmSync(target, { recursive: true, force: true });
  try {
    mkdirSync(join(target, '.claude-plugin'), { recursive: true });
    cpSync(manifestPath, join(target, '.claude-plugin/plugin.json'));
    if (existsSync(join(pluginFolder, 'CHANGELOG.md'))) {
      cpSync(join(pluginFolder, 'CHANGELOG.md'), join(target, 'CHANGELOG.md'));
    }

    const skillsFolder = join(pluginFolder, 'skills');
    const skillDirs = existsSync(skillsFolder) ? readdirSync(skillsFolder, { withFileTypes: true }).filter((d) => d.isDirectory()) : [];
    for (const { name: dir } of skillDirs) {
      const skillPath = join(skillsFolder, dir, 'SKILL.md');
      if (!existsSync(skillPath)) continue;
      const frontMatter = readFrontMatter(skillPath);
      if (frontMatter === null || parseFrontmatter(frontMatter)['user-invocable'] === 'false') continue;
      mkdirSync(join(target, 'skills', dir), { recursive: true });
      writeFileSync(join(target, 'skills', dir, 'SKILL.md'), frontMatter);
    }

    const commandsFolder = join(pluginFolder, 'commands');
    const commandFiles = existsSync(commandsFolder) ? readdirSync(commandsFolder).filter((file) => file.endsWith('.md')) : [];
    for (const file of commandFiles) {
      const frontMatter = readFrontMatter(join(commandsFolder, file));
      if (frontMatter === null) continue;
      mkdirSync(join(target, 'commands'), { recursive: true });
      writeFileSync(join(target, 'commands', file), frontMatter);
    }

    for (const file of CATALOG_FILES) {
      const catalogPath = join(pluginFolder, 'catalog', file);
      if (!existsSync(catalogPath)) continue;
      mkdirSync(join(target, 'catalog'), { recursive: true });
      cpSync(catalogPath, join(target, 'catalog', file));
    }
    rmSync(finalTarget, { recursive: true, force: true });
    renameSync(target, finalTarget);
  } finally {
    rmSync(target, { recursive: true, force: true });
  }
  return manifest.version;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [pluginFolder, callerRepo] = process.argv.slice(2);
  if (!pluginFolder || !callerRepo) {
    console.error('usage: sync-external.mjs <plugin folder> <owner/repo>');
    process.exit(2);
  }
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  try {
    console.log(`synced ${pluginFolder} -> version ${syncExternal(resolve(pluginFolder), repoRoot, callerRepo)}`);
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
}
