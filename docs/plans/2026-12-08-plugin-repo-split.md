# Plugin Repository Split Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move autoresearch, code-reviewer, and obsidian-kit into their own public repositories. cc-plugins stays the one marketplace (`21-cc-plugins`), and the portfolio gets a landing page per plugin.

**Architecture:** Every plugin owns its text in `catalog/`. A reusable hub workflow snapshots each plugin into `cc-plugins/external/<name>/`. The hub generator reads only those snapshots and writes `site/data/plugins.json`, which now carries the raw landing-page YAML. The portfolio renders `/wstack/` and the new `/{lang}/<plugin>/` pages from one shared component.

**Tech Stack:** Node 20 (`node --test`), bash, GitHub Actions, `git filter-repo`, Astro 5 with the `yaml` package.

**Spec:** `docs/specs/2026-12-08-plugin-repo-split-design.md`

## Global Constraints

- Marketplace name: `21-cc-plugins`. Hub repository: `21-BreakinCode/cc-plugins` (unchanged).
- New repositories: `21-BreakinCode/autoresearch`, `21-BreakinCode/code-reviewer`, `21-BreakinCode/obsidian-kit`. All public.
- A hub entry has a `github` source and no `version`. The version lives only in `plugin.json`.
- `site/data/plugins.json` stays at that path on cc-plugins main. Existing fields keep their shape. New field: `page?: { en?: string, "zh-TW"?: string }` (raw YAML).
- wStack: `excludeFromInstallAll: true`. Its page copy stays in the portfolio.
- Plugin rule §2: no file in one plugin repository refers to another plugin repository.
- Each outward-facing step waits for the user's approval: creating a repository, pushing to a shared branch, adding a secret, opening or merging a PR. Merge with `gh pr merge <n> --merge`.
- cc-plugins work happens in a `wt new` worktree, pushed to main with no PR. wStack and portfolio changes go through PRs.
- All text follows `rules/communication.md`.

## Review Focus

1. A plugin with commands but no skills (autoresearch commands, code-reviewer commands) still lists its commands after the switch to snapshots. Test in Task 1.
2. A plugin with no `catalog/page.*.yaml` gets no `page` key, and the portfolio builds no landing page for it. Tests in Task 2 and Task 7.
3. A landing page YAML that misses a required key fails the portfolio build with the plugin name and the key in the message. Test in Task 7.
4. A zh-TW text whose `translatedFrom` no longer matches the English still warns, now read from the snapshot. Test in Task 2.
5. Two plugin repositories release at the same time. The second sync rebases and still pushes. Checked in Task 5 with two manual `workflow_dispatch` runs.

---

### Task 1: Sync copies commands and catalog files

**Files:**
- Modify: `scripts/sync-external.mjs`
- Test: `scripts/sync-external.test.mjs`

**Interfaces:**
- Produces: `syncExternal(pluginFolder, repoRoot) -> version`, now also writing `external/<name>/commands/<file>.md` (front matter only) and `external/<name>/catalog/{content.json,content.zh-TW.json,page.en.yaml,page.zh-TW.yaml}` when present.

- [ ] **Step 1: Write the failing tests**
  - `sync keeps only the front matter of each command`: fixture `commands/run.md` with a body. Assert the snapshot file equals the front matter plus a newline.
  - `sync copies the catalog files that exist`: fixture with `catalog/content.json` and `catalog/page.en.yaml` only. Assert both exist in the snapshot, and `catalog/page.zh-TW.yaml` does not.
  - `sync skips a command with no front matter and warns`: same shape as the skill test at line 93.
- [ ] **Step 2: Run** `node --test scripts/sync-external.test.mjs`. Expected: the 3 new tests FAIL, 9 old tests pass.
- [ ] **Step 3: Implement.** Reuse the front-matter cut of the skill loop for commands. Do not filter deprecated commands here: `generate-docs.mjs` does that.
- [ ] **Step 4: Run** `./scripts/cicd.sh TEST`. Expected: all pass.
- [ ] **Step 5: Commit** `feat: sync commands and catalog files of an external plugin`.

### Task 2: Generator reads every plugin from its folder and catalog

**Files:**
- Modify: `scripts/lib/collect.mjs`, `scripts/lib/install.mjs`, `scripts/lib/site-data.mjs`, `scripts/lib/zh-tw.mjs`, `scripts/generate-docs.mjs`
- Create: `autoresearch/catalog/content.json`, `autoresearch/catalog/content.zh-TW.json`, the same 2 files for `code-reviewer/` and `obsidian-kit/`, and `external/wstack/catalog/content.json`, `external/wstack/catalog/content.zh-TW.json`
- Modify: `content/plugins.content.json` (keep `categories` only), delete `content/plugins.content.zh-TW.json`
- Test: `scripts/generate-docs.test.mjs`

**Interfaces:**
- Consumes: the snapshot layout from Task 1.
- Produces: `pluginFolder(entry) -> string`. It returns `entry.source` for a string source, and `external/<entry.name>` for a `github` source. `buildModel({ marketplace, categories, readPlugin })` where `readPlugin(name, folder)` returns `{ commands, skills, changelog, manifest, content, zhTW, page }`. Every model plugin has `repo`, `version` from `manifest.version`, and `page`. `buildSiteData` emits `page` only when it has at least one language.

- [ ] **Step 1: Move the text.** Copy each `plugins.<name>` value of both content files into that plugin's `catalog/` files without changing a byte of text. wStack's `external` key is dropped, and `excludeFromInstallAll: true` is added.
- [ ] **Step 2: Rewrite the tests that use the old content map**, and add these:
  - `buildModel reads text from each plugin's catalog content`
  - `buildModel takes the version from plugin.json`, with a marketplace entry that has no `version`
  - `buildModel throws when a plugin has no catalog/content.json`, and the message names the plugin
  - `sourceUrl is the plugin's own GitHub repo for a github source`
  - `every plugin installs from the hub marketplace`
  - `buildSiteData adds page only for a plugin with page YAML`, with `{ en: 'k: v\n' }` passed through unchanged
  - `pickFreshTranslations reads zh-TW from each plugin`, keeping the stale and missing warnings
- [ ] **Step 3: Run** `./scripts/cicd.sh TEST`. Expected: the new tests FAIL.
- [ ] **Step 4: Implement.** Delete `installExternal` and the external branch in `buildModel`. One code path builds every plugin. The marketplace keeps `metadata.repo` for the hub link.
- [ ] **Step 5: Run** `./scripts/cicd.sh GEN && ./scripts/cicd.sh VERIFY`. Expected: pass. Then `git diff site/data/plugins.json`. Expected: the text fields are unchanged, and the wStack install line is now `claude plugin install wstack@21-breakincode` (the rename comes in Task 3).
- [ ] **Step 6: Commit** `refactor: read plugin text from each plugin's catalog folder`.

### Task 3: Rename the marketplace, add the reusable sync workflow, change rule §4

**Files:**
- Modify: `.claude-plugin/marketplace.json` (`name: "21-cc-plugins"`, drop every `version`), `.claude/rules/plugin-rules.md` §3 and §4 and the checklist, `scripts/generate-docs.test.mjs:73-78`
- Create: `.github/workflows/sync-plugin.yml`

**Interfaces:**
- Produces: `sync-plugin.yml` with `on: workflow_call`, input `plugin-path` (default `plugin`), secret `CC_PLUGINS_TOKEN`. Steps match `wstack/.github/workflows/sync-catalog.yml`: require the token, check out cc-plugins into `cc-plugins/`, Node 20, `SYNC`, `GEN`, `VERIFY`, commit `chore: sync <name> <version>`, `git pull --rebase origin main`, `VERIFY`, push. Concurrency group `catalog-sync-<repo>`.

- [ ] **Step 1: Update the rename test** to expect `21-cc-plugins`. Run `./scripts/cicd.sh TEST`. Expected: FAIL.
- [ ] **Step 2: Rename and drop versions.** Run `./scripts/cicd.sh GEN && ./scripts/cicd.sh VERIFY`. Expected: pass. Run `claude plugin validate .`. Expected: no version mismatch report.
- [ ] **Step 3: Write `sync-plugin.yml`.** Run `actionlint .github/workflows/sync-plugin.yml` if it is installed. Otherwise, note in the ledger that the workflow is checked only in Task 5.
- [ ] **Step 4: Rule §4** now says: the version lives only in `<plugin>/.claude-plugin/plugin.json`. A hub entry has no `version`. §3 names `catalog/content.json` in the plugin as the text source.
- [ ] **Step 5: Commit** `feat: rename the marketplace to 21-cc-plugins and add a reusable plugin sync`.

### Task 4: Create the three plugin repositories (approval gate)

**Files, in each new repository:**
- From `git filter-repo --subdirectory-filter <plugin>` on a fresh clone of the Task 3 branch head.
- Create: `.github/workflows/sync.yml` (calls `21-BreakinCode/cc-plugins/.github/workflows/sync-plugin.yml@main` on a push to main touching `.claude-plugin/plugin.json`, `CHANGELOG.md`, `catalog/**`, `commands/**`, `skills/**`, plus `workflow_dispatch`)
- Create: `.github/workflows/test.yml` (autoresearch: `bash tests/run-tests.sh`; code-reviewer: each `tests/test_*.sh`; obsidian-kit: the Python tests under `tests/`, with the command copied from how cc-plugins runs them today)
- Create: `.claude/rules/plugin-rules.md` (a copy of the hub rules)
- Keep: the last generated `README.md`, now hand-maintained

- [ ] **Step 1: Run each test suite in the new clone.** Expected: the same pass counts as in cc-plugins (autoresearch 66/66).
- [ ] **Step 2: Ask the user** to approve `gh repo create 21-BreakinCode/<plugin> --public` and the first push, one picker per repository.
- [ ] **Step 3: The user adds `CC_PLUGINS_TOKEN`** to each repository. One fine-grained token with contents write on cc-plugins works for all three. I give the exact `gh secret set` command.
- [ ] **Step 4: Ledger** the 3 repository URLs and their head SHAs.

### Task 5: Switch the hub to GitHub sources (approval gate, breaks old installs)

**Files:**
- Modify: `.claude-plugin/marketplace.json` (each of the 4 entries: `"source": { "source": "github", "repo": "21-BreakinCode/<name>" }`, wStack included)
- Delete: `autoresearch/`, `code-reviewer/`, `obsidian-kit/`
- Create: `external/autoresearch/`, `external/code-reviewer/`, `external/obsidian-kit/` with `./scripts/cicd.sh SYNC <clone>`
- Modify: `scripts/generate-docs.mjs` (stop writing `<plugin>/README.md`), `.githooks/pre-commit`, `CLAUDE.md` (Docs are generated section), `.claude/settings.json` (README deny path)
- Test: `scripts/generate-docs.test.mjs`

- [ ] **Step 1: Test** `generator writes no per-plugin README`. Run TEST. Expected: FAIL. Implement. Expected: pass.
- [ ] **Step 2: Run** `./scripts/cicd.sh GEN && ./scripts/cicd.sh VERIFY` and diff `site/data/plugins.json` against main. Expected: only `install`, `update`, `installAll`, `sourceUrl`, and `marketplace.name` change.
- [ ] **Step 3: Local install check.** `claude plugin marketplace add <worktree path>` under a throwaway name, then `claude plugin install autoresearch@21-cc-plugins`. Expected: it installs from GitHub with version 2.4.0. Remove the throwaway marketplace after.
- [ ] **Step 4: Ask the user** to approve the push to cc-plugins main. The message states that every user must run `claude plugin marketplace remove 21-breakincode`, then add `21-BreakinCode/cc-plugins` and reinstall.
- [ ] **Step 5: After the push,** run `workflow_dispatch` of `sync.yml` in autoresearch and code-reviewer at the same time. Expected: both runs push, and the second one rebases (Review Focus 5).

### Task 6: wStack uses the shared sync and owns its catalog text (PR)

**Files, in the wStack repository:**
- Create: `catalog/content.json`, `catalog/content.zh-TW.json` (moved from `cc-plugins/external/wstack/catalog/`)
- Modify: `.github/workflows/sync-catalog.yml` becomes a caller of `sync-plugin.yml`, with `catalog/**` added to the paths

- [ ] **Step 1:** `wt new chore/shared-catalog-sync` in wstack. Make the change.
- [ ] **Step 2: Ask the user** to approve the PR, then to approve `gh pr merge <n> --merge`.
- [ ] **Step 3:** Expected after merge: the sync run commits to cc-plugins, and `./scripts/cicd.sh VERIFY` passes on hub main.

### Task 7: Portfolio shared landing component and plugin route (PR)

**Files, in the portfolio repository:**
- Create: `src/components/PluginLanding.astro` (the body of `wstack.astro`, taking `copy` and `plugin` props; the contact and access sections render only when `copy.__CONTACTS__` exists, and otherwise a public install block and source link show)
- Create: `src/utils/pluginPage.ts` with `parsePluginPage(plugin: Plugin, lang: Lang) -> PageCopy | undefined`. It uses the `page[lang]` YAML, falling back to `page.en`. It throws `plugins.json: <name> page.<lang> is missing <KEY>` for a missing required key.
- Create: `src/pages/[lang]/[plugin].astro` (`getStaticPaths` over plugins with `page`, except `wstack`)
- Modify: `src/pages/[lang]/wstack.astro` (a thin wrapper over `PluginLanding`), `src/utils/pluginCatalog.ts` (`page?` field), `src/pages/[lang]/plugins/[name].astro` (a link to the landing page when `plugin.page` exists)

- [ ] **Step 1: Self-check script** `scripts/check-plugin-page.mjs`. With a YAML path argument, it checks that file. With no argument, it runs node asserts: a full YAML parses, a YAML without `__HOOK__` throws with the plugin name and the key, and a plugin without `page` returns undefined.
- [ ] **Step 2: Run** `node scripts/check-plugin-page.mjs`. Expected: FAIL before `pluginPage.ts` exists, pass after.
- [ ] **Step 3: Run** `pnpm build`. Expected: pass, `dist/en/wstack/index.html` and `dist/zh-TW/wstack/index.html` exist, and a text diff against main's build shows no change in `/wstack/`.
- [ ] **Step 4: Ask the user** to approve the PR, then the merge.

### Task 8: Landing page copy for the three plugins (PR per repository)

**Files:** `catalog/page.en.yaml`, `catalog/page.zh-TW.yaml` in each of the 3 repositories.

- [ ] **Step 1: Draft the English copy** from each plugin's CHANGELOG, commands, and the summary, with the section keys of `wstack.yaml`. zh-TW follows `obsidian-kit:simple-mandarin`.
- [ ] **Step 2: The user reviews** the 3 drafts in one page before anything is pushed.
- [ ] **Step 3: Run** `node <portfolio>/scripts/check-plugin-page.mjs <file>` on each YAML. Expected: pass.
- [ ] **Step 4: Ask the user** to approve each push. Expected after the sync and the Cloudflare rebuild: `https://21-breakincode.com/en/autoresearch/` serves, and the same for the other 2 plugins and zh-TW.
