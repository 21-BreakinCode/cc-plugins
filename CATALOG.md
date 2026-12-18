# Plugin Catalog

> Auto-generated from `.claude-plugin/marketplace.json` + each plugin's `catalog/content.json`.
> Do not edit by hand — run `./scripts/cicd.sh GEN`.
>
> **21-cc-plugins** v2.2.0 · 4 plugins · [`21-BreakinCode/cc-plugins`](https://github.com/21-BreakinCode/cc-plugins)

## Install everything

```bash
claude plugin marketplace add 21-BreakinCode/cc-plugins && \
  claude plugin install autoresearch@21-cc-plugins && \
  claude plugin install code-reviewer@21-cc-plugins && \
  claude plugin install obsidian-kit@21-cc-plugins
```

## Update everything

Third-party marketplaces don't auto-update by default — refresh the catalog, then
update each installed plugin:

```bash
claude plugin marketplace update 21-cc-plugins && \
  claude plugin update autoresearch@21-cc-plugins && \
  claude plugin update code-reviewer@21-cc-plugins && \
  claude plugin update obsidian-kit@21-cc-plugins
```

## Measure & Improve

### [autoresearch](https://github.com/21-BreakinCode/autoresearch) · `v2.4.0`

*Eval-driven improvement, plus the harness to drive it*

Two parts form one loop. An edit → eval → keep/discard engine improves code, prompts, or docs. It scores each change with a shell command, an LLM judge, or both. It shows progress in a local HTML dashboard that opens in the browser. A harness builder measures project health in six categories. It creates feedback loops, evals, sensors, and context management advisories. It then fixes the top-ranked issue through the same loop.

**Install** · `claude plugin install autoresearch@21-cc-plugins`

**Commands** · `/autoresearch:harness-build` · `/autoresearch:harness-check` · `/autoresearch:harness-improvement` · `/autoresearch:improve`

## Review & Design

### [code-reviewer](https://github.com/21-BreakinCode/code-reviewer) · `v3.10.0`

*Multi-agent PR review with a per-repo policy layer*

Runs five reviewers in parallel on a PR: correctness, tests, security, ops, and simplicity (ponytail and /simplify rules). If the repo has a local review policy, a sixth reviewer cites the repo's own red-flags, pitfalls, and hotspots. Includes `refresh-policy`, which learns that policy from merged git and PR history. Each finding says why the change is worth making. When two reviewers suggest fixes that pull against each other, the review merges them into one order or marks the disagreement. After the report, it builds a local review page in GitHub colors, in light or dark mode. The page shows architecture diagrams before and after the PR. Then it shows each finding, with the real code and inline diffs as evidence. You answer on the page and paste the reply into the chat. Each reply makes a new page version that shows what changed and answers your questions. Claude posts the GitHub review after your approval. `/code-reviewer:re-review` checks the earlier findings against new commits, and `/code-reviewer:clean` deletes the reviews of merged PRs. The review page is inspired by and built with answer-me-with-html (MIT) by QingYunA.

**Install** · `claude plugin install code-reviewer@21-cc-plugins`

**Commands** · `/code-reviewer:clean` · `/code-reviewer:re-review` · `/code-reviewer:review-pr`

## Workflow & Handover

### [wstack](https://github.com/21-BreakinCode/wStack) · `v0.59.1`

*A task workflow: confirm the spec, execute, verify with evidence, deliver*

wStack runs each task as one pipeline in the Claude session where you start it. A code task gets its own git worktree. One report holds the spec, the evidence, the guided diff, and the review. It keeps task notes in your Obsidian vault and posts evidence on the pull request. Handover commands pass work between sessions. Service contracts record how each service works, and a drift check finds contracts that no longer match the code. A risk map in each contract marks the files that are hard to undo. With the answer set to llm, wStack approves only a spec that is easy to undo. If remote_update is also guarded, each step that others see waits in the morning queue.

**Install** · `claude plugin install wstack@21-cc-plugins`

**Skills** · `contract` · `handover` · `mode` · `report` · `stack` · `task`

## Writing & Content

### [obsidian-kit](https://github.com/21-BreakinCode/obsidian-kit) · `v3.1.0`

*One plugin for the vault: draw, format, tag*

create-excali and update-excali build Excalidraw drawings through ExcalidrawAutomate, lint the geometry, and review the real PNG render. format-note writes and checks notes by their note-type (map, concept, takeaway, literature, fleeting) and keeps the ASCII-diagram and callout rules of the old visualize skill. migrate-notes sets note-type across a vault and renames map notes, as one approved plan. audit-tags finds false, duplicate, typo, and off-taxonomy tags and applies one approved rename plan with backups. session-wrap-up, session-pick-up, and session-recommend turn a working session into reflection take-aways and, after one approval, Zettelkasten cards in the vault. A dedicated skill writes and checks controlled Traditional Chinese inside the vault. A SessionStart hook primes Claude to treat the obsidian CLI as the source of truth. Vault opinions live in the vault file .obsidian-kit.json. No cross-plugin deps.

**Install** · `claude plugin install obsidian-kit@21-cc-plugins`

**Skills** · `audit-tags` · `create-excali` · `format-note` · `migrate-notes` · `session-pick-up` · `session-recommend` · `session-wrap-up` · `simple-mandarin` · `update-excali`
