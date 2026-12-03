# Plugin Catalog

> Auto-generated from `.claude-plugin/marketplace.json` + `content/plugins.content.json`.
> Do not edit by hand — run `./scripts/cicd.sh GEN`.
>
> **21-breakincode** v2.2.0 · 8 plugins · [`21-BreakinCode/cc-plugins`](https://github.com/21-BreakinCode/cc-plugins)

## Install everything

```bash
claude plugin marketplace add 21-BreakinCode/cc-plugins && \
  claude plugin install autoresearch@21-breakincode && \
  claude plugin install code-reviewer@21-breakincode && \
  claude plugin install humanize@21-breakincode && \
  claude plugin install adhd-review@21-breakincode && \
  claude plugin install receipts@21-breakincode && \
  claude plugin install obsidian-kit@21-breakincode && \
  claude plugin install apple-kit@21-breakincode
```

## Update everything

Third-party marketplaces don't auto-update by default — refresh the catalog, then
update each installed plugin:

```bash
claude plugin marketplace update 21-breakincode && \
  claude plugin update autoresearch@21-breakincode && \
  claude plugin update code-reviewer@21-breakincode && \
  claude plugin update humanize@21-breakincode && \
  claude plugin update adhd-review@21-breakincode && \
  claude plugin update receipts@21-breakincode && \
  claude plugin update obsidian-kit@21-breakincode && \
  claude plugin update apple-kit@21-breakincode
```

## Measure & Improve

### [autoresearch](./autoresearch/README.md) · `v2.3.1`

*Eval-driven improvement, plus the harness to drive it*

Two parts form one loop. An edit → eval → keep/discard engine improves code, prompts, or docs. It scores each change with a shell command, an LLM judge, or both. It shows progress in a live Artifact dashboard. A harness builder measures project health in six categories. It creates feedback loops, evals, sensors, and context management advisories. It then fixes the top-ranked issue through the same loop.

**Install** · `claude plugin install autoresearch@21-breakincode`

**Commands** · `/autoresearch:harness-build` · `/autoresearch:harness-check` · `/autoresearch:harness-improvement` · `/autoresearch:improve`

## Review & Design

### [code-reviewer](./code-reviewer/README.md) · `v3.1.0`

*Multi-agent PR review with a per-repo policy layer*

Runs five reviewers in parallel on a PR: correctness, tests, security, ops, and simplicity (ponytail and /simplify rules). If the repo has a local review policy, a sixth reviewer cites the repo's own red-flags, pitfalls, and hotspots. Includes `refresh-policy`, which learns that policy from merged git and PR history. After the report, it builds a local review page in the Night Shift theme: architecture diagrams before and after the PR, then each finding with the real code and inline diffs as evidence. You answer on the page and paste the reply into the chat. Each reply makes a new page version that shows what changed and answers your questions. Claude posts the GitHub review after your approval. `/code-reviewer:re-review` checks the earlier findings against new commits, and `/code-reviewer:clean` deletes the reviews of merged PRs. The review page is inspired by and built with answer-me-with-html (MIT) by QingYunA.

**Install** · `claude plugin install code-reviewer@21-breakincode`

**Commands** · `/code-reviewer:clean` · `/code-reviewer:re-review` · `/code-reviewer:review-pr`

### [receipts](./receipts/README.md) · `v0.6.0`

*No claim without a receipt*

A Stop hook that enforces provable claims. When the finished turn asserts a **FACT:** or a completion ('verified', 'tests pass', 'fixed', 'done'), a free deterministic prefilter checks it against that turn's real tool calls; only genuinely ambiguous claims escalate to a fresh-context Haiku judge. Unbacked claims are flagged with a ⚠ note (default `warn` mode) — or hard-gate the turn in `block` mode, where Claude must prove each with a real tool call or downgrade it to **ASSUME:** — bounded to one challenge per claim per session (ledger + stop_hook_active backstop). Enforces the fact-assume discipline (FACT = provable if challenged) that RLHF's confident 'done' quietly erodes. On by default and fail-open; set CLAUDE_RECEIPTS=0 to disable. /receipts prints the session's audit ledger and sets the mode.

**Install** · `claude plugin install receipts@21-breakincode`

**Commands** · `/receipts:receipts`

## Workflow & Handover

### [adhd-review](./adhd-review/README.md) · `v0.8.0`

*Action-first replies, blockers before FYI*

One ruleset, three layers. Layer 1 shapes every reply — lead with the action, number multi-step work with time estimates, cut preamble/recap/closers, state errors matter-of-factly. Layer 2 governs the final turn of substantial multi-step work with Review-Ready buckets — ✅ Done / ⚠️ Broken / 🙋 What I need from you / 🤖 What I'll do, blockers before FYI, each ask naming why it's yours and asked through the AskUserQuestion picker; a Stop hook asks Claude once to re-ask a plain-text question as a picker. A Visual Layer draws non-linear flow-shaped concepts — branches, loops, state changes, hierarchies — as fenced ASCII diagrams instead of prose, while linear steps stay numbered lists. Applies to the human-facing thread only: a default-on SessionStart hook injects the rules into the main session, so subagent returns stay full-detail. On by default — installing the plugin shapes the main thread out of the box; set CLAUDE_ADHD_REVIEW=0 to silence a session. Toggle per session with /adhd-review-mode.

**Install** · `claude plugin install adhd-review@21-breakincode`

**Skills** · `adhd-review-mode`

### [apple-kit](./apple-kit/README.md) · `v0.2.0`

*Apple Notes and Apple Health for Claude Code*

apple-notes creates, reads, edits, moves, and deletes Apple Notes through the notes command of macnotesapp. It selects notes by id, reads a note before it changes it, and asks for approval before every change, in a terminal or over a chat bot. apple-health syncs weight and body fat from an iPhone Shortcut export into a Markdown body log, because macOS cannot read Apple Health. The script uses the Python standard library only, adds rows, fills empty cells, and never changes a value. Vault paths live in the vault file .apple-kit.json. No cross-plugin deps.

**Install** · `claude plugin install apple-kit@21-breakincode`

**Skills** · `apple-health` · `apple-notes`

### [wstack](https://github.com/21-BreakinCode/wStack) · `v0.21.0`

*A task workflow: confirm the spec, execute, verify with evidence, deliver*

wStack runs each task as one pipeline in the Claude session where you start it. A code task gets its own git worktree. One task page holds the spec, the evidence, the guided diff, and the review. It keeps task notes in your Obsidian vault and posts evidence on the pull request. Handover commands pass work between sessions. Service contracts record how each service works, and a drift check finds contracts that no longer match the code.

**Install** · `claude plugin marketplace add 21-BreakinCode/wStack && claude plugin install wstack@wstack`

**Skills** · `audit-review` · `build-stack` · `continue-work` · `create-handover` · `draw-contract` · `init-org` · `init-service` · `mode` · `open-contract` · `pause-work` · `phone-link` · `run-retro` · `run-stack` · `start-task` · `wrap-up-handovers`

## Writing & Content

### [humanize](./humanize/README.md) · `v0.1.1`

*Sound like a person, in zh-TW or English*

Two skills. distill captures your voice from writing samples into a reusable tone preset; rewrite strips AI-tells from existing text (PR comments, posts, emails) and matches a tone, preserving meaning and never inventing facts. Separate Traditional-Chinese and English rulesets, auto-detected, plus a flag-only audit mode.

**Install** · `claude plugin install humanize@21-breakincode`

**Skills** · `distill` · `rewrite`

### [obsidian-kit](./obsidian-kit/README.md) · `v3.0.1`

*One plugin for the vault: draw, format, tag*

create-excali and update-excali build Excalidraw drawings through ExcalidrawAutomate, lint the geometry, and review the real PNG render. format-note writes and checks notes by their note-type (map, concept, takeaway, literature, fleeting) and keeps the ASCII-diagram and callout rules of the old visualize skill. migrate-notes sets note-type across a vault and renames map notes, as one approved plan. audit-tags finds false, duplicate, typo, and off-taxonomy tags and applies one approved rename plan with backups. session-wrap-up, session-pick-up, and session-recommend turn a working session into reflection take-aways and, after one approval, Zettelkasten cards in the vault. A dedicated skill writes and checks controlled Traditional Chinese inside the vault. A SessionStart hook primes Claude to treat the obsidian CLI as the source of truth. Vault opinions live in the vault file .obsidian-kit.json. No cross-plugin deps.

**Install** · `claude plugin install obsidian-kit@21-breakincode`

**Skills** · `audit-tags` · `create-excali` · `format-note` · `migrate-notes` · `obsidian-bases` · `obsidian-markdown` · `session-pick-up` · `session-recommend` · `session-wrap-up` · `simple-mandarin` · `update-excali`
