## 4.0.1 — 2026-12-24

- **fix:** `simple-mandarin` rules 3 and 4 say 「句子要短」 and no longer set a hard cap of 20 or 25 characters. The numbers stay in the rule catalog and in the self-check of the SessionStart text, as the point to consider a split. A hard cap made Chinese text choppy on models that follow it closely.

## 4.0.0 — 2026-12-23

- **BREAKING:** `create-excali` and `update-excali` are now one skill, `excali`.
- **BREAKING:** `obsidian-bases`, `obsidian-markdown`, and `obsidian-cli` are gone. They were copies of the official Obsidian skills. The README says how to install the official plugin and get its updates. The three Bases traps from our own use stay, in `bases-pitfalls`.
- **BREAKING:** `migrate-notes` is gone. It was a one-time migration. `format-note` sets the note-type of a single note.
- **BREAKING:** `session-wrap-up`, `session-recommend`, and `session-pick-up` run only when you type them.
- **refactor:** one SessionStart hook replaces five hooks. The format reminder, the drawing lint hook, and the Chinese reply check are gone, so no hook runs after an edit or a reply. The SessionStart hook now also works in a subfolder of a vault.
- **feat:** `draw.py` builds, lints, and renders a drawing in one command.
- **fix:** `build.py --overwrite` moves the old drawing to the trash only after the layout script has run. Before, a script with an error left no drawing at that path.
- **fix:** the scripts find the vault root by `.obsidian-kit.json` first. Before, a nested `.obsidian` folder hid the settings file.
- **fix:** `check_note.py` names a file or folder that does not exist, in place of a traceback.
- **fix:** the note and tag scripts run on Python 3.9, the version that macOS ships. CI tests it.
- **chore:** Python cache files are no longer in git.

## 3.1.2 — 2026-12-22

- **fix:** the card template of `session-pick-up` matches the note format that `check_note.py` checks. It has the `note-type` frontmatter, a bold one-sentence claim, and the `> [!example] From this session` callout. The `Target:` line shows the folder from `typeFolders`, not a fixed `Permanent/` folder.
- **fix:** the length limit of a card is 50 body lines everywhere. The checker used 45, the diagram guide said about 40, and the card format said 50. The frontmatter does not count.
- **fix:** `session-pick-up` takes tags from the `## Allowed` table of the taxonomy file (`taxonomyPath`). If no tag fits, it proposes one and asks before it saves the card. Besides `.obsidian-kit.json`, it reads the contents of no other vault file.
- **fix:** if `.obsidian-kit.json` is missing, the error names the keys that the file needs.
- **fix:** the `excali-lint` hook gives the full path of the scoring rubric, and `excali-principles.md` points at `references/excali-kit.md`.
- **docs:** `simple-mandarin` says that replies in Traditional Chinese follow the reply rules of the skill.
- **docs:** the plugin rules and the test instructions use paths from the repository root. The plugin rules drop the "(CRITICAL)" labels.

## 3.1.1 — 2026-12-21

- **docs:** `obsidian-bases` adds a "Views and the CLI" part to Troubleshooting with three Obsidian 1.14 pitfalls. If you open a `.base` file directly, a view that filters on `this.file` shows 0 results, so a view without `this` goes first. A kanban view renders only the columns in the viewport, so DOM counts are too low. `obsidian base:query` can hang for minutes and leave a live process.

## 3.1.0 — 2026-12-05

- **feat:** sync `obsidian-bases` and `obsidian-markdown` with upstream obsidianmd/obsidian-skills 1.2.3. Bases adds the kanban view, `groupOrder`, sorting rules, and inline `base` code blocks. In the top-level `properties:` block, a note property needs the `note.` prefix, or Obsidian ignores `displayName`. Markdown adds escaped alias pipes in tables and quoted wikilinks in YAML. It also adds the rule that aliases do not resolve links, the digit rule for tags, and colored highlights.
- **feat:** vendor the upstream `obsidian-cli` skill, model-invoked only.
- **fix:** if a tag starts with a digit but holds a letter, such as `2026-goals`, `audit-tags` no longer marks it as false. A tag of digits and punctuation only, such as `1984` or `124/126`, stays false.
- **docs:** `NOTICE` points at obsidianmd/obsidian-skills 1.2.3.

## 3.0.1 — 2026-11-29

- **fix:** `check_note.py` accepts a non-empty frontmatter `tags` property (list, inline list, or scalar) as the tag requirement. An inline tag on body line 1 stays valid. The failure text is now "no tags: need frontmatter tags or an inline tag line 1". `note-formats.md` documents both forms.
- **fix:** the SessionStart primer tells Claude to wait for Obsidian to re-index after outside writes before `obsidian move`/`rename`, and to grep for nested `[[...[[` or the old link name afterward. Obsidian wrote links at stale offsets after outside writes.

## 3.0.0 — 2026-11-22

- **BREAKING:** the handover commands moved to the wStack plugin. obsidian-kit no longer ships them, their hook, or their scripts. Install wStack 0.2.0 or later and use the new commands.
- **refactor:** `vault.py` no longer holds the handover helpers. The `handoverArchiveRoot` key in `.obsidian-kit.json` has no effect. `OBSIDIAN_KIT_OFFER_HANDOVER` has no effect.

| Removed from obsidian-kit | Use in wStack 0.2.0 |
| --- | --- |
| `/obsidian-kit:handover-init-org` | `/wstack:init-org` |
| `/obsidian-kit:handover-init-service` | `/wstack:init-service` |
| `/obsidian-kit:handover-new` | `/wstack:create-handover` |
| `/obsidian-kit:handover-wrap-up` | `/wstack:wrap-up-handovers` |

## 2.3.1 — 2026-11-21

- **fix:** `handover-init-service` adds `handover` to `.gitignore`, not `handover/`. A pattern that ends in `/` matches only a real directory, so git did not ignore the `./handover` symlink. The present check now accepts only `handover` or `/handover`. If a `.gitignore` holds only `handover/`, the command keeps that line and appends `handover`.

## 2.3.0 — 2026-10-27

- **feat:** `kit.arrow`, `kit.flow`, and fork and merge arrows are now Excalidraw elbow arrows: an orthogonal path with one jog, bound in orbit mode, muted, 1.5 px, roughness 1. `straight: true` keeps a straight arrow. `kit.path` stays straight. `kit.pointer` stays curved. Arrow labels sit beside the longest run.
- **feat:** `kit.table` builds a left/right comparison table: muted rules under the header and each row, no vertical lines, optional group titles. `excali-kit.md` and principle 5 document it.
- **fix:** the `kit.highlight` band uses roughness 1, not 2.

## 2.2.0 — 2026-10-26

- **feat:** Excalidraw drawings use the Cascadia font (`fontFamily` 3) for all text. `style_kit.js` sets Cascadia for new text. `lint.py` warns `non-Cascadia font` on any other font, so `update-excali` converts old drawings too.

## 2.1.1 — 2026-10-02

- **fix:** `handover-wrap-up` passes the vault-relative file path to `obsidian move to=`. The CLI reads any `to=` value with a dot as a file path. An absolute vault path such as `/Users/first.last/...` contains a dot, so the CLI read the archive folder as a file name. `plan_archive` now returns the vault-relative path as `move_to`.

## 2.1.0 — 2026-09-27

- **refactor:** stop linting Markdown files. The PostToolUse `.md` lint is removed, with `SIMPLE_MANDARIN_LINT_EXCLUDE`. The Stop check on Mandarin chat replies stays, renamed from `mandarin-lint.py` to `mandarin-reply-check.py`. The Mandarin rules still load at session start inside a vault.

## 2.0.0 — 2026-09-26

- **feat:** absorb `session-learner` as `session-wrap-up`, `session-pick-up`, and `session-recommend`. `session-pick-up` now writes cards into the vault after one approval.
- **feat:** absorb `hh` as `handover-new`, `handover-wrap-up`, `handover-init-org`, and `handover-init-service`.
- **feat:** absorb `simple-mandarin`. Its rules and lint now run only inside a vault.
- **fix:** handover discovery uses the Obsidian tag index and the current taxonomy. The old grep for the retired `handover` tag matched nothing.
- **fix:** archiving moves the file and never renames it, so wikilinks keep resolving. The living and historical reference classifier is gone.
- **refactor:** one vault resolver. `HH_LIFEOS_ROOT`, `HH_ARCHIVE_ROOT`, and `CLAUDE_SIMPLE_MANDARIN` are deleted. `OBSIDIAN_KIT_MANDARIN` and `OBSIDIAN_KIT_OFFER_HANDOVER` replace the two behavior toggles.

## 1.1.0 — 2026-09-26

- **feat:** absorb the three session reflection skills as `session-wrap-up`, `session-pick-up`, and `session-recommend`.
- **feat:** `session-pick-up` gains a Phase 3 write step. It can save cards into the vault through `format-note`, gated by one `AskUserQuestion` approval.

## 1.0.3 — 2026-09-26

- **fix:** format-note accepts a bold claim inside a quote or callout (`> **claim**`, `> [!danger] **claim**`).
- **fix:** format-note no longer asks a map directly in a type folder to be renamed, matching migrate-notes 1.0.1.
- **feat:** `Sources:` is optional for concept and takeaway notes. `Related:` stays required.
- **feat:** a literature note can name its source with `> Link: <url>`, `> Source: <name>`, or a `Sources:` line. A literature note beside a `00__map__` note needs none, because the map names the series source.

## 1.0.2 — 2026-09-26

- **fix:** audit-tags ends a tag at the next `#`. A false tag glued to another one (`PR #1/#3`, `#1-#10`) is wrapped in backticks. 1.0.1 skipped 19 such tags in LifeOS.

## 1.0.1 — 2026-09-26

- **fix:** one tag must be a prefix covering at least half of the other for audit-tags to suggest a duplicate. The abbreviation rule is gone, because on real tags it only produced false merges (ci→containers, sre→serverless, clickhouse→cli).
- **fix:** migrate-notes keeps the name of a map note that sits directly in a type folder such as Permanent/. It no longer renames the note after that folder.

## 1.0.0 — 2026-09-26

- **feat:** rename note-visualizer to obsidian-kit. The visualize skill becomes format-note.
- **feat:** add create-excali and update-excali, moved from the LifeOS vault skill excalidraw-refine.
- **feat:** add migrate-notes and audit-tags.
- **feat:** absorb obsidian-markdown and obsidian-bases from kepano/obsidian-skills (MIT).
- **feat:** add a SessionStart primer for the obsidian CLI and defuddle.

## 0.2.1 - 2026-09-24

- **fix:** the PostToolUse reminder returns `additionalContext`, so it reaches Claude. It used `systemMessage`, which only the user sees, so the reminder never steered the model.
- **fix:** the reminder fires only for Markdown files under a `Zettelkasten/` folder. Before, it fired on every Markdown edit in every project, including READMEs and CHANGELOGs.

## 0.2.0 - 2026-09-20

- **feat:** add a `PostToolUse` hook (`hooks/hooks.json` + `hooks/remind-visualize.py`) that reminds Claude to apply the visualize principle on any markdown edit, in any project. Replaces the plugin's earlier "no hooks" design.
- **feat:** add a sequence-diagram style to the visual-patterns reference, for flows with 3+ participants trading ordered messages. Includes its own line and width budget.

## 0.1.1 - 2026-09-19

- **fix:** rewrite the visualize skill's prose to clear the simple-english linter. No content or meaning changed, only sentence shape.

## 0.1.0 — 2026-08-16

- **feat:** initial release, a `visualize` skill with inline and batch modes
- **feat:** visual-patterns reference codifying concept-shape → diagram-type mapping, callout rules, and one-screen budget constraints
- **feat:** model-invoked proactive triggering on Zettelkasten/ note writes
