# Plugin Development Rules

Conventions for every plugin of the `21-cc-plugins` marketplace. Each plugin lives
in its own repository under 21-BreakinCode and keeps a copy of these rules at
`.claude/rules/plugin-rules.md`. This hub repository holds no plugin code: §3 is
the rule that applies here, and §1, §2, §4, and §5 apply in each plugin repository.

## 1. Reference bundled files via `${CLAUDE_PLUGIN_ROOT}` (CRITICAL)

A plugin's commands, agents, and skills MUST locate their own bundled files
(`lib/`, `templates/`, `skills/`, …) through the `${CLAUDE_PLUGIN_ROOT}`
environment variable — never by searching the plugins directory.

```
# Commands / agents / skills (.md bash blocks)
WRONG:   source "$(find ~/.claude/plugins -path '*/myplugin/lib/foo.sh' -print -quit)"
CORRECT: source "${CLAUDE_PLUGIN_ROOT}/lib/foo.sh"
```

When one lib sources a **sibling lib**, resolve relative to the file itself —
`${CLAUDE_PLUGIN_ROOT}` is only guaranteed in command/agent/skill execution, not
inside an already-sourced shell file:

```
# Inside lib/*.sh
WRONG:   source "$(find ~/.claude/plugins -path '*/myplugin/lib/common.sh' -print -quit)"
CORRECT: source "$(dirname "${BASH_SOURCE[0]:-$0}")/common.sh"
```

The `:-$0` fallback matters for a lib that a command or skill sources. Claude
Code's Bash tool runs the user's login shell, often zsh, which has no
`BASH_SOURCE`. When zsh sources a file, `$0` holds that file's path. Inside a
function, zsh sets `$0` to the function name, so resolve the lib dir once at top
level (for example `AR_PLUGIN_DIR` in `common.sh`) and use that variable in
functions. A script that is only executed with `bash script.sh` does not need
the fallback.

Rationale: `find ~/.claude/plugins` is fragile — it breaks when the install path
changes, when the plugin is symlinked, and (worst) when it points at a *different*
plugin that may not be installed. `${CLAUDE_PLUGIN_ROOT}` is the documented,
portable path Claude Code injects for plugin execution.

## 2. Never reach across plugin boundaries (CRITICAL)

A plugin MUST NOT source another plugin's libs, dispatch another plugin's agents,
or depend on another plugin's skills. Claude Code has **no plugin dependency
mechanism**, so a cross-plugin reference is silently fragile — it works only while
the other plugin happens to be installed at the expected path.

If two plugins need the same logic: merge them into one plugin, or duplicate the
small piece intentionally. Never bridge plugins with a `find` lookup.

## 3. Generated docs have a single source of truth

`CATALOG.md` and `site/data/plugins.json` are GENERATED. Never edit them by hand.
`site/*.html` are hand-authored redirect shells. Each plugin repository keeps a
hand-maintained `README.md`.

- Edit the source of truth: `.claude-plugin/marketplace.json` (the plugin list),
  `content/plugins.content.json` (categories only), and each plugin's own
  `catalog/content.json` (tagline, summary, category, config) and
  `catalog/content.zh-TW.json`.
- Regenerate with `./scripts/cicd.sh GEN`; the pre-commit hook runs it too.
- Every plugin in `marketplace.json` needs a `catalog/content.json`, or GEN throws.
  For a plugin in its own repository, GEN reads the snapshot in `external/<name>/`.
- Set `"excludeFromInstallAll": true` in a plugin's catalog content to leave it
  out of the "Install everything" and "Update everything" commands.
- Commands and skills are harvested automatically from each plugin folder — do
  NOT list them in the catalog content. Commands whose description is
  marked `[DEPRECATED]` are excluded from the catalog automatically.
- If you change a `tagline` or `summary` in `catalog/content.json`, update its
  `text` and `translatedFrom` in `catalog/content.zh-TW.json` (keep each `text` on
  one line). Otherwise `./scripts/cicd.sh CHECK` fails and the site shows English
  for that field.

## 4. Version every shipped change

When a plugin's behavior changes, bump its version in
`<plugin>/.claude-plugin/plugin.json`. That is the only place for the version: an
entry in `.claude-plugin/marketplace.json` has no `version`. Claude Code reads
`plugin.json` first, and `claude plugin validate` reports a second, different
version as an error. Marketplaces compare versions to offer `plugin update`, so
an un-bumped change never reaches installed users.

## 5. Update the changelog on every version bump

Every plugin has a `<plugin>/CHANGELOG.md`. When a version is bumped, add a new
entry **at the top** (newest first) following this format:

```markdown
## X.Y.Z — YYYY-MM-DD

- **type:** description
```

Types: `feat`, `fix`, `refactor`, `chore`, `test`, `docs`, `perf`.

Rules:
- One bullet per logical change; derive from commit messages since the last version.
- Date is the day the version is bumped, not the commit date of individual changes.
- The changelog is hand-written (not generated) — it is NOT in the deny list.
- A version bump without a changelog entry is incomplete work.

## Pre-commit checklist for a plugin change

- [ ] No `find ~/.claude/plugins` in any command/agent/skill/lib
- [ ] No reference to another plugin's files, agents, or skills
- [ ] `${CLAUDE_PLUGIN_ROOT}` for bundled files; `$(dirname "${BASH_SOURCE[0]:-$0}")` for lib→sibling
- [ ] Version bumped in the plugin's `plugin.json` only (if behavior changed)
- [ ] `CHANGELOG.md` updated with new version entry (if version bumped)
- [ ] `./scripts/cicd.sh VERIFY` passes (tests + generated docs in sync)
