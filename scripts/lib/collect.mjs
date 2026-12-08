import { installOne, updateOne, cliOneLiner, settingsSnippet, updateAllCli } from './install.mjs';

export function commandName(pluginName, fileBase) {
  return `/${pluginName}:${fileBase}`;
}

export function isDeprecated(description) {
  return String(description ?? '').trim().startsWith('[DEPRECATED]');
}

export function firstSentence(text, max = 160) {
  const t = String(text ?? '').trim();
  const dot = t.indexOf('. ');
  let s = dot === -1 ? t : t.slice(0, dot + 1);
  if (s.length > max) s = `${s.slice(0, max - 1).trimEnd()}…`;
  return s;
}

// Where the generator reads a plugin: its own folder for a path source, or the
// snapshot that sync-external.mjs writes for a plugin in its own GitHub repository.
export function pluginFolder(entry) {
  if (typeof entry.source === 'string') return entry.source;
  if (entry.source?.source === 'github') return `external/${entry.name}`;
  throw new Error(`Plugin "${entry.name}" has an unsupported source: ${JSON.stringify(entry.source)}`);
}

// readPlugin(name, folder) -> { commands, skills, changelog, manifest, content, zhTW, page }
// is injected so the model builder stays pure and testable without the filesystem.
export function buildModel({ marketplace, categories = [], readPlugin }) {
  if (!marketplace?.plugins?.length) throw new Error('marketplace.json has no plugins');

  const name = marketplace.name;
  // The marketplace name (the @suffix) is decoupled from the GitHub repo: an explicit
  // metadata.repo wins, else fall back to owner/name (when they happen to match).
  const repo = marketplace.metadata?.repo ?? `${marketplace.owner.name}/${name}`;
  const version = marketplace.metadata?.version ?? '0.0.0';

  const plugins = marketplace.plugins.map((entry) => {
    const folder = pluginFolder(entry);
    const harvested = readPlugin(entry.name, folder) ?? {};
    const c = harvested.content;
    if (!c) throw new Error(`Plugin "${entry.name}" has no ${folder}/catalog/content.json`);
    const manifest = harvested.manifest;
    if (!manifest?.version) throw new Error(`Plugin "${entry.name}" has no version in ${folder}/.claude-plugin/plugin.json`);
    const local = typeof entry.source === 'string';
    return {
      name: entry.name,
      source: entry.source,
      local,
      sourceUrl: local
        ? `https://github.com/${repo}/tree/main/${entry.source.replace(/^\.\//, '')}`
        : `https://github.com/${entry.source.repo}`,
      version: manifest.version,
      oneLiner: manifest.description ?? entry.description ?? '',
      tagline: c.tagline ?? '',
      summary: c.summary ?? '',
      architecture: c.architecture ?? '',
      category: c.category ?? '',
      dependsOn: c.dependsOn ?? [],
      // With no `config` in the catalog content, list the userConfig of the plugin's own manifest.
      config: c.config ?? Object.entries(manifest.userConfig ?? {}).map(([optionName, option]) => ({
        name: optionName,
        default: option.default === undefined ? '—' : String(option.default),
        description: option.description ?? '',
      })),
      install: installOne(entry.name, name),
      update: updateOne(entry.name, name),
      commands: harvested.commands ?? [],
      skills: harvested.skills ?? [],
      changelog: harvested.changelog ?? '',
      zhTW: harvested.zhTW ?? {},
      page: harvested.page ?? {},
      excludeFromInstallAll: c.excludeFromInstallAll === true,
    };
  });

  const modelCategories = categories.map((cat) => ({
    id: cat.id,
    label: cat.label,
    plugins: plugins.filter((p) => p.category === cat.id).map((p) => p.name),
  }));

  const model = { marketplace: { name, repo, version }, categories: modelCategories, plugins };
  model.installAll = { cli: cliOneLiner(model), settings: settingsSnippet(model), update: updateAllCli(model) };
  return model;
}
