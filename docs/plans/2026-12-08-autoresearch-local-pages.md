# autoresearch local pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the claude.ai Artifact dashboard with local HTML pages that open in the browser, and add a page for `/harness-check`.

**Architecture:** The templates keep the `{{DATA_JSON}}` placeholder. `lib/dashboard.sh` fills them, and `ar_page_open` opens a file with `open` or `xdg-open`. The commands, the experimenter agent, and the experiment-loop skill lose every Artifact step. Their own writing rules are added to them.

**Tech Stack:** bash, python3 (inline), plain HTML/JS, the bash asserts in `autoresearch/tests/run-tests.sh`.

**Spec:** `docs/specs/2026-12-08-autoresearch-local-pages-design.md`

## Global Constraints

- No `Artifact` string in `autoresearch/commands`, `agents`, `skills`, `lib`, or `templates`, and no `<dashboard_url>`.
- The page reloads itself every 10000 ms only while `DATA.status === 'running'`.
- The templates load no remote assets (no `http://`, `https://`, or `//cdn.`).
- Version 2.4.0 in `autoresearch/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`.
- Plugin rule 2: the writing rules are copied into the plugin files, never referenced from outside the plugin.
- Do not edit `CATALOG.md`, `*/README.md`, or `site/*` by hand.

## Review Focus

- No opener exists (Linux without `xdg-open`, or a headless box): `ar_page_open` prints the `file://` path and returns 0, so the loop does not stop. Test in Task 1.
- A relative path: `ar_page_open` resolves the path to an absolute path before it opens or prints it. Test in Task 1.
- `harness.json` has an empty `improvements` list (every score is 95 or higher): the harness page shows "No fixes needed". Test in Task 1.
- The status is `paused` or `error`: the dashboard shows the "Needs you" block and does not reload. Test in Task 1.

---

### Task 1: Local page library and templates

**Files:**
- Modify: `autoresearch/lib/common.sh` (add `AR_HARNESS_PAGE_FILE="${AR_AUTORESEARCH_DIR}/harness.html"`)
- Modify: `autoresearch/lib/dashboard.sh`
- Modify: `autoresearch/templates/dashboard.html`
- Create: `autoresearch/templates/harness.html`
- Test: `autoresearch/tests/run-tests.sh`

**Interfaces:**
- Produces:
  - `ar_dashboard_generate`: the name and the return codes do not change.
  - `ar_harness_page_generate`: reads `AR_HARNESS_FILE` and writes `AR_HARNESS_PAGE_FILE`. It returns 1 if either input is missing.
  - `ar_page_open <file>`: opens the absolute path and prints `Page: file://<absolute path>` to stdout. It returns 0 even when no opener exists.
- Both generate functions call one private helper, `_ar_render_template <template> <data_file> <output>`.

- [ ] **Step 1: Write the failing tests.** In `run-tests.sh`, replace the "dashboard artifact fragment" asserts that become false:
  - "has no refresh markup", "has no page wrappers", and "has no dashboard open helper" become `assert_contains` checks for `<!DOCTYPE html>`, `DATA.status === 'running'`, `10000`, and `ar_page_open` in `dashboard.sh`.
  - Add these asserts: the dashboard template contains `id="needsYou"`, and `templates/harness.html` exists, contains `{{DATA_JSON}}` and `No fixes needed`, and loads no remote assets.
  - In the generation section, add these tests:
    - `ar_harness_page_generate` with a fixture `harness.json` (overall 72, one improvement) writes a `harness.html` that contains `"overall_score": 72`.
    - With no `harness.json`, it returns 1.
    - `ar_page_open .autoresearch/dashboard.html` with `PATH` set to a folder that has no `open` or `xdg-open` prints `Page: file:///` and returns 0.
- [ ] **Step 2: Run** `bash autoresearch/tests/run-tests.sh`. Expected: the new asserts FAIL.
- [ ] **Step 3: Implement.**
  - `dashboard.sh`:
    - Extract `_ar_render_template` from `ar_dashboard_generate`. It has two callers, so the extraction is valid.
    - Add `ar_harness_page_generate`.
    - Add `ar_page_open`. It uses `open` if that exists, else `xdg-open`, else it opens nothing, and it always prints the path.
  - `dashboard.html`:
    - Wrap the fragment in `<!DOCTYPE html><html><head>…</head><body>…</body></html>`.
    - Show the result first. The header shows the status, then the cards come in this order: Best, Improvement, Baseline, Kept / Total.
    - Add `<div id="needsYou">`, shown only when the status is `paused` or `error`. Its text: "The loop stopped. Read the last row, fix the cause, then run the command again."
    - Add `if (DATA.status === 'running') setTimeout(() => location.reload(), 10000);`.
  - `harness.html`:
    - Use the same CSS variables as `dashboard.html`.
    - Show the overall score and the project name first.
    - Then show the ranked improvements table (rank, category, score, description, estimated iterations). If the list is empty, show "No fixes needed".
    - Then show the score of each probe, with skipped probes last.
- [ ] **Step 4: Run** `bash autoresearch/tests/run-tests.sh`. Expected: every assert PASS.
- [ ] **Step 5: Commit** `feat: render autoresearch pages as local files`.

### Task 2: Remove the Artifact path and add the writing rules

**Files:**
- Modify: `autoresearch/commands/improve.md` (frontmatter, Step 6, Step 7, notes)
- Modify: `autoresearch/commands/harness-improvement.md` (frontmatter, Step 8, Step 9)
- Modify: `autoresearch/commands/harness-check.md` (Step 6)
- Modify: `autoresearch/agents/experimenter.md`
- Modify: `autoresearch/skills/experiment-loop/SKILL.md`
- Test: `autoresearch/tests/run-tests.sh`

**Interfaces:**
- Consumes: `ar_dashboard_generate`, `ar_harness_page_generate`, and `ar_page_open` from Task 1.

- [ ] **Step 1: Write the failing tests.** Replace the "Artifact dashboard lifecycle instructions" block with a "local page lifecycle" block:
  - The frontmatter tools of the two commands and of the experimenter do not contain `Artifact`.
  - `assert_not_contains` checks `Artifact` and `<dashboard_url>` in the commands, the skill, and the agent.
  - `improve.md` and `harness-improvement.md` contain `ar_page_open "${AR_DASHBOARD_FILE}"`.
  - `harness-check.md` contains `ar_harness_page_generate` and `ar_page_open "${AR_HARNESS_PAGE_FILE}"`.
  - The skill contains `Dashboard: file://` and does not contain `Dashboard Artifact Update`.
  - The experimenter contains `## Writing rules`, `FACT:`, and `ASSUME:`.
  - The skill contains the final summary labels `Done`, `Broken`, `Needs you`, and `Next`.
  - Keep the asserts for the judge agent and for `run_in_background: false`.
- [ ] **Step 2: Run the tests.** Expected: the new asserts FAIL.
- [ ] **Step 3: Implement.**
  - Commands:
    - Rename Step 6 of `improve.md` and Step 8 of `harness-improvement.md` to "Generate and open the dashboard". The step runs `ar_dashboard_generate`, then `ar_page_open "${AR_DASHBOARD_FILE}"`.
    - The handoff text: "Baseline established. Dashboard: <the printed file:// path>. It reloads every 10 s while the loop runs."
  - `harness-check.md` Step 6, default branch: print the scorecard, then run `ar_harness_page_generate` and `ar_page_open "${AR_HARNESS_PAGE_FILE}"`.
  - Skill: delete the "Dashboard Artifact Update" section and every reference to it. The regenerated file is the update.
  - Experimenter: delete the `<dashboard_url>` paragraph. Add `## Writing rules` for `reasoning`, `diff_summary`, and research notes:
    - simple English: short sentences, active voice, no em-dashes, no contractions,
    - one idea for each line,
    - `FACT:` for what the eval output showed, and `ASSUME:` for why you think it happened,
    - code names in backticks.
  - Skill final report: replace the summary block with these buckets, and leave out the empty ones:
    - Done: baseline, best and its iteration, improvement %, kept and total.
    - Broken: the stop reason, if it is not convergence or a threshold.
    - Needs you: a decision only the user can make.
    - Next: what to run next, then `Dashboard: file://<path>`.
- [ ] **Step 4: Run** `bash autoresearch/tests/run-tests.sh` and `grep -rn Artifact autoresearch/commands autoresearch/agents autoresearch/skills autoresearch/lib autoresearch/templates`. Expected: every assert PASS, and grep prints nothing.
- [ ] **Step 5: Commit** `feat: drop Artifact publishing from autoresearch`.

### Task 3: Docs, version, release

**Files:**
- Modify: `autoresearch/CLAUDE.md`: in "Runtime Artifacts", `dashboard.html` is the local dashboard and `harness.html` is the health page. Delete the session-scoped URL line.
- Modify: `autoresearch/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`: version 2.4.0, and "a live Artifact dashboard" becomes "a local HTML dashboard".
- Modify: `content/plugins.content.json`: in the autoresearch summary, "live Artifact dashboard" becomes "local HTML dashboard".
- Modify: `content/plugins.content.zh-TW.json`: in `text`, "即時的 Artifact 儀表板" becomes "本機 HTML 儀表板". `translatedFrom` is the new English summary.
- Modify: `autoresearch/CHANGELOG.md`

- [ ] **Step 1: Edit** the files above. Add this CHANGELOG entry at the top:
  ```
  ## 2.4.0 — 2026-12-08

  - **feat:** The dashboard is a local HTML file that opens in the browser and reloads while the loop runs. The Artifact publish steps are removed.
  - **feat:** `/autoresearch:harness-check` writes and opens `.autoresearch/harness.html`.
  - **docs:** The experimenter writes its reasoning in simple English with FACT and ASSUME tags.
  ```
- [ ] **Step 2: Run** `./scripts/cicd.sh GEN`, then `./scripts/cicd.sh VERIFY`. Expected: it exits 0, and the generated README and catalog no longer say "Artifact".
- [ ] **Step 3: Commit** `chore: release autoresearch 2.4.0`.
