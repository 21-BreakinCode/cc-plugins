# Split the plugins into their own repositories

Date: 2026-12-08

## Intent

autoresearch, code-reviewer, and obsidian-kit move out of the cc-plugins monorepo.
Each plugin gets its own public repository under the 21-BreakinCode account. The
wStack repository already works this way.

cc-plugins stays as the hub. It holds the one marketplace that users add, and it
generates `site/data/plugins.json`. The portfolio at 21-breakincode.com reads that
file at build time.

Each plugin repository owns all text about its plugin. That includes the catalog
text (tagline, summary, zh-TW) and the copy of a dedicated landing page on the
portfolio, at the same depth as `/wstack/` today.

## Goals

- Users add one marketplace, `21-BreakinCode/cc-plugins`, and install every plugin
  from it, wStack included.
- A release in a plugin repository reaches the hub and the portfolio with no
  manual step.
- The text about a plugin has one source: the plugin repository.
- autoresearch, code-reviewer, and obsidian-kit each get a landing page at
  `/{lang}/<plugin>/`, built like `/wstack/`.

## Non-goals

- The `/wstack/` page copy stays in the portfolio, at
  `src/content/common/{en,zh-TW}/wstack.yaml`. It can move later.
- The GitHub repository `21-BreakinCode/cc-plugins` keeps its name. Only the
  marketplace name changes.
- No change to plugin behavior. No plugin version bump for the move itself.

## Anti-goals

- A plugin repository depends on a file in another plugin repository. Plugin rule
  §2 stays in force.
- The portfolio fetches from more than one URL. `plugins.json` on cc-plugins main
  stays the one public contract.
- A broken or missing page copy ships an empty landing page. The portfolio build
  must fail instead.

## Constraints

FACT, from https://code.claude.com/docs/en/plugin-marketplaces and
https://code.claude.com/docs/en/plugins/host-marketplace (read 2026-12-08):

- A marketplace entry takes `"source": { "source": "github", "repo": "<owner>/<repo>" }`.
- Claude Code reads a plugin's version from `plugin.json` first, then from the
  marketplace entry. Setting it in both is an error that `claude plugin validate`
  reports. So hub entries with a GitHub source carry no `version`.
- The `renames` map migrates plugin names only. A marketplace name change has no
  migration: every user removes `21-breakincode`, adds the marketplace again, and
  reinstalls. The user accepted this cost.

FACT, from the current code:

- `scripts/sync-external.mjs` copies only `plugin.json`, `CHANGELOG.md`, and the
  front matter of user-invocable skills into `external/<name>/`. It does not copy
  `commands/`. autoresearch and code-reviewer list commands, so the sync must copy
  command front matter too.
- `scripts/lib/collect.mjs` builds bundled plugins from `marketplace.json` and
  external plugins from `content/plugins.content.json` entries with an `external`
  key. Text comes from `content/plugins.content.json` and
  `content/plugins.content.zh-TW.json`.
- wStack syncs with `wstack/.github/workflows/sync-catalog.yml`. It checks out
  cc-plugins with the `CC_PLUGINS_TOKEN` secret, runs SYNC, GEN, VERIFY, and pushes
  to main with one rebase retry.
- The cc-plugins hub has no `package.json` and no YAML parser. The portfolio
  already parses YAML (`loadCommonContent`).
- `portfolio/src/pages/[lang]/wstack.astro` (265 lines) renders the landing page
  from `wstack.yaml` plus the wStack entry of `plugins.json`.

## Approaches

1. Hub marketplace with GitHub sources (picked). cc-plugins lists every plugin
   with a `github` source. One `marketplace add`, and one place for the catalog.
2. One marketplace per repository, like wStack today. Users add four
   marketplaces. Rejected: more steps for users, and the catalog has no single
   install list.
3. Both. Every repository has its own `marketplace.json`, and the hub lists all
   of them. Rejected: two manifests per plugin to keep in step.

## Design

### Plugin repository layout

```
<plugin>/
├── .claude-plugin/plugin.json      name, description, version (the only version)
├── catalog/
│   ├── content.json                tagline, summary, category, dependsOn, config
│   ├── content.zh-TW.json          { tagline: {text, translatedFrom}, summary: {...} }
│   ├── page.en.yaml                landing page copy
│   └── page.zh-TW.yaml
├── CHANGELOG.md
├── commands/ skills/ agents/ lib/ templates/ tests/ ...
└── .github/workflows/sync.yml      calls the hub's reusable workflow
```

`catalog/content.json` holds one plugin's entry, in the shape of today's
`content/plugins.content.json` `plugins.<name>` value. `content.zh-TW.json` holds
the shape of today's `plugins.content.zh-TW.json` `plugins.<name>` value.

`page.<lang>.yaml` uses the keys of `wstack.yaml`, without the wStack-only keys for
the private contact and access sections. The landing template shows the GitHub
source link and the install commands instead.

### History

Each new repository starts from `git filter-repo --subdirectory-filter <plugin>`
on a fresh clone of cc-plugins. The plugin keeps its commit history.

### Sync

The hub gets `.github/workflows/sync-plugin.yml`, triggered by `workflow_call`.
It takes the plugin repository checkout and does what wStack's
`sync-catalog.yml` does today. Each plugin repository calls it from a short
`sync.yml` on a push to main that touches `.claude-plugin/plugin.json`,
`CHANGELOG.md`, `catalog/**`, `commands/**`, or `skills/**`.

`scripts/sync-external.mjs` also copies:

- the front matter of each `commands/*.md`
- `catalog/content.json`, `catalog/content.zh-TW.json`, `catalog/page.en.yaml`,
  and `catalog/page.zh-TW.yaml` when present

### Hub generator

- `marketplace.json`: `name` becomes `21-cc-plugins`. Each plugin entry has a
  `github` source and no `version`. wStack is listed there too.
- `content/plugins.content.json` keeps only `categories`. The plugin entries and
  `content/plugins.content.zh-TW.json` go away.
- `collect.mjs` reads every plugin from `external/<name>/`: manifest, changelog,
  commands, skills, and `catalog/content*.json`. The bundled and external code
  paths merge into one.
- `plugins.json` adds `page: { en: "<raw YAML>", "zh-TW": "<raw YAML>" }` for a
  plugin with page copy. The hub does not parse it.
- `sourceUrl` becomes `https://github.com/<repo>` for every plugin.
- The generated per-plugin `README.md` moves out of the hub. Each plugin
  repository keeps its last generated README as a hand-written file. My call: a
  hub workflow that writes into four repositories needs a token with write access
  to each, and the catalog page already shows the same text.
- `install.mjs`: every plugin installs from `21-cc-plugins`, so `installExternal`
  goes away. The wStack repository is private, so its `catalog/content.json` sets
  `excludeFromInstallAll: true`. Otherwise "Install everything" fails for every
  user without access.
- Plugin rule §4 changes: the version lives only in `plugin.json`.

### Portfolio

- `pluginCatalog.ts` adds the optional `page` field to `Plugin`.
- The body of `wstack.astro` becomes a shared component that takes the page copy
  and the plugin entry. `wstack.astro` passes `wstack.yaml`, so `/wstack/` looks
  the same.
- A new route renders `/{lang}/<plugin>/` for each plugin that has `page`. It
  parses the YAML for the page language and fails the build if a required key is
  missing.
- `/{lang}/plugins/<name>/` stays and links to the landing page when one exists.

## Order of work

1. Hub: new generator paths, reusable sync workflow, marketplace rename, rule §4.
   Move wStack's text into the wStack repository.
2. Split the three repositories and write their `catalog/` files.
3. Switch the hub entries to GitHub sources and delete the three plugin folders.
4. Portfolio: shared landing component and the new route.

## Left to the builder

- The exact YAML keys required on a landing page, derived from `wstack.yaml`.
- The copy of the three landing pages. The user reviews it before it ships.
- Each repository's test runner and CI, moved from the cc-plugins tests.

## Outward-facing steps that need the user's approval

- Creating each public repository and pushing to it.
- Adding the `CC_PLUGINS_TOKEN` secret to each repository.
- The marketplace rename push, because it breaks existing installs.
