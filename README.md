# 21-cc-plugins

Knowledge management and workflow automation plugins for Claude Code. This repository is the hub of the `21-cc-plugins` marketplace. Each plugin lives in its own repository.

**[Browse plugins & one-shot install →](https://21-breakincode.com/en/plugins/)** · **[CATALOG.md](./CATALOG.md)**

## Install

Add the marketplace:

```bash
/plugin marketplace add 21-BreakinCode/cc-plugins
```

> The GitHub repo is `cc-plugins`. The marketplace it publishes is named **`21-cc-plugins`**. That name is the `@suffix` you install with.

Then install any plugin:

```bash
/plugin install <plugin-name>@21-cc-plugins
```

To install **all** plugins in one shot, copy the CLI one-liner (or the `settings.json`
snippet) from the [site](https://21-breakincode.com/en/plugins/) or
[CATALOG.md](./CATALOG.md).

### Moving from the old `21-breakincode` marketplace

The marketplace was renamed from `21-breakincode` to `21-cc-plugins`. Claude Code cannot
move an install to a new marketplace name, so remove the old one and install again:

```bash
/plugin marketplace remove 21-breakincode
/plugin marketplace add 21-BreakinCode/cc-plugins
/plugin install <plugin-name>@21-cc-plugins
```

## Updating

Third-party marketplaces don't auto-update by default. Refresh the catalog, then update
each plugin you've installed:

```bash
/plugin marketplace update 21-cc-plugins      # pull the latest catalog from GitHub
/plugin update <plugin-name>@21-cc-plugins    # upgrade one plugin to its latest version
/reload-plugins                               # apply the changes without restarting
```

There's no bulk "update all" command. Update each plugin individually, or turn on
auto-update for the marketplace in the `/plugin` → **Marketplaces** tab.

## Plugins

| Plugin | Repository |
| --- | --- |
| autoresearch | [21-BreakinCode/autoresearch](https://github.com/21-BreakinCode/autoresearch) |
| clean-code-naming | [21-BreakinCode/clean-code-naming](https://github.com/21-BreakinCode/clean-code-naming) |
| code-reviewer | [21-BreakinCode/code-reviewer](https://github.com/21-BreakinCode/code-reviewer) |
| obsidian-kit | [21-BreakinCode/obsidian-kit](https://github.com/21-BreakinCode/obsidian-kit) |
| wstack | private, invite only |

The full list, with taglines, commands, configuration, and install commands, lives in
**[CATALOG.md](./CATALOG.md)** (generated) and on the
**[live site](https://21-breakincode.com/en/plugins/)**.

## How a release reaches the catalog

```
plugin repo: push to main ──► .github/workflows/sync.yml
                                   │ calls
                                   ▼
cc-plugins: sync-plugin.yml ──► external/<name>/ snapshot ──► GEN ──► push main
                                                                       │
                     site/data/plugins.json changed ──► rebuild-portfolio.yml
```

Each plugin repository keeps its catalog text in `catalog/content.json` and
`catalog/content.zh-TW.json`, and its landing page copy in `catalog/page.<lang>.yaml`.

`.claude-plugin/marketplace.json` is the allowlist. A sync fails unless the plugin is
listed there and the run comes from the GitHub repository its entry names. To add a
plugin, add its entry to `marketplace.json` first.

## Repository structure

```
cc-plugins/
├── .claude-plugin/marketplace.json   # Marketplace manifest: one GitHub source per plugin
├── content/plugins.content.json      # Plugin categories
├── external/<name>/                  # Snapshot of each plugin (manifest, changelog, catalog, front matter)
├── scripts/                          # cicd.sh + generate-docs.mjs + sync-external.mjs (+ tests)
├── site/                             # GitHub Pages site (generated data in site/data/)
├── CATALOG.md                        # Generated plugin catalog
└── docs/                             # Design specs and plans
```

## Generated docs

`CATALOG.md` and `site/data/plugins.json` are **generated** from
`.claude-plugin/marketplace.json`, the categories, and the snapshots in `external/`. Do
not edit them by hand. Everything routes through one script:

```bash
./scripts/cicd.sh GEN       # regenerate CATALOG.md and site data
./scripts/cicd.sh VERIFY    # unit tests + drift check (exactly what CI runs)
./scripts/cicd.sh SYNC <plugin folder> <owner/repo>   # snapshot a plugin into external/<name>/
./scripts/cicd.sh HOOKS     # one-time: auto-regenerate + stage on every commit
```

CI runs `./scripts/cicd.sh VERIFY` on every PR (`.github/workflows/docs-check.yml`) and
deploys the site to GitHub Pages on push to `main` (`.github/workflows/deploy-pages.yml`).

## License

MIT
