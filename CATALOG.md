# Plugin Catalog

> Auto-generated from `.claude-plugin/marketplace.json` + each plugin's `catalog/content.json`.
> Do not edit by hand — run `./scripts/cicd.sh GEN`.
>
> **21-cc-plugins** v2.2.0 · 5 plugins · [`21-BreakinCode/cc-plugins`](https://github.com/21-BreakinCode/cc-plugins)

## Install everything

```bash
claude plugin marketplace add 21-BreakinCode/cc-plugins && \
  claude plugin install autoresearch@21-cc-plugins && \
  claude plugin install clean-code-naming@21-cc-plugins && \
  claude plugin install code-reviewer@21-cc-plugins && \
  claude plugin install obsidian-kit@21-cc-plugins
```

## Update everything

Third-party marketplaces don't auto-update by default — refresh the catalog, then
update each installed plugin:

```bash
claude plugin marketplace update 21-cc-plugins && \
  claude plugin update autoresearch@21-cc-plugins && \
  claude plugin update clean-code-naming@21-cc-plugins && \
  claude plugin update code-reviewer@21-cc-plugins && \
  claude plugin update obsidian-kit@21-cc-plugins
```

## Measure & Improve

### [autoresearch](https://github.com/21-BreakinCode/autoresearch) · `v3.1.0`

*Eval-driven improvement, with an eval you test first*

Two commands share one loop. /autoresearch:improve tries small changes to code, prompts, or docs. It scores each change alone with a shell command, blind LLM judges, or both. Only a change that raises the score twice stays. If the score has no room to rise, the loop does not start. A local HTML dashboard shows the run. If the eval changes during the run, the loop stops. /autoresearch:improve-agent first designs the eval of an agent or skill. It walks the eval decisions, writes them down, and tests the eval with known-bad versions. Then it runs the same loop.

**Install** · `claude plugin install autoresearch@21-cc-plugins`

**Commands** · `/autoresearch:improve` · `/autoresearch:improve-agent`

## Review & Design

### [clean-code-naming](https://github.com/21-BreakinCode/clean-code-naming) · `v0.2.0`

*Flags badly named functions and variables that a change adds*

Finds badly named functions and variables that a change adds, right after the install, with no setup in a repository. At the end of each Claude Code turn, Claude gets one note per bad name. A function starts with a verb. A variable is not vague, such as `tmp`, and does not end in a counter, such as `plan2`. Tree-sitter finds the names in Python, JavaScript, TypeScript, shell and Go, and a word list checks them, so no model judges a name. A clean change prints nothing. To silence one repository, type `/clean-code-naming:check-naming off` in it. To also stop a commit until each bad name is renamed or added to `.check-naming-allow`, type `/clean-code-naming:check-naming on`. It needs uv.

**Install** · `claude plugin install clean-code-naming@21-cc-plugins`

**Skills** · `check-naming`

### [code-reviewer](https://github.com/21-BreakinCode/code-reviewer) · `v3.14.0`

*Multi-agent PR review with a per-repo policy layer*

Runs five reviewers in parallel on a PR: correctness, tests, security, ops, and simplicity (ponytail and /simplify rules). If the repo has a local review policy, a sixth reviewer cites the repo's own red-flags, pitfalls, and hotspots. Includes `refresh-policy`, which learns that policy from merged git and PR history. Each finding says why the change is worth making. A script looks up each quoted line in git, sets the verdict, and writes the report. After the report, it builds a local review page in GitHub colors, in light or dark mode. If the PR changes the structure of the code, the page shows architecture diagrams before and after it. Then it shows each finding, with the real code and inline diffs as evidence. You answer on the page and paste the reply into the chat. Each reply makes a new page version that shows what changed and answers the questions of your last reply. When every finding has a call, the page shows the review draft as its first panel, and Claude posts it after your approval. `/code-reviewer:re-review` checks the earlier findings against new commits and reviews only the files whose PR diff changed. `/code-reviewer:clean` deletes the reviews of merged PRs and keeps your calls. `/code-reviewer:walkthrough` walks you through a PR in the chat, one stop at a time, with diagrams and check questions, and ends with the impact of the PR. The review page is inspired by and built with answer-me-with-html (MIT) by QingYunA.

**Install** · `claude plugin install code-reviewer@21-cc-plugins`

**Commands** · `/code-reviewer:clean` · `/code-reviewer:re-review` · `/code-reviewer:review-pr` · `/code-reviewer:walkthrough`

## Workflow & Handover

### [wstack](https://github.com/21-BreakinCode/wStack) · `v0.71.0`

*A task workflow: confirm the spec, execute, verify with evidence, deliver*

wStack runs each task as one pipeline in the Claude session where you start it. A code task gets its own git worktree. One report holds the spec, the evidence, the guided diff, and the review. It keeps task notes in your Obsidian vault and posts evidence on the pull request. Handover commands pass work between sessions. Service contracts record how each service works, and a drift check finds contracts that no longer match the code. A risk map in each contract marks the files that are hard to undo. With the answer set to llm, wStack approves only a spec that is easy to undo. If remote_update is also guarded, each step that others see waits in the morning queue.

**Install** · `claude plugin install wstack@21-cc-plugins`

**Skills** · `contract` · `handover` · `mode` · `report` · `stack` · `task`

## Writing & Content

### [obsidian-kit](https://github.com/21-BreakinCode/obsidian-kit) · `v4.0.1`

*One plugin for the vault: draw, format, tag*

excali creates and refines Excalidraw drawings through ExcalidrawAutomate, lints the geometry, and reviews the real PNG render. format-note writes and checks notes by their note-type (map, concept, takeaway, literature, fleeting), with rules for ASCII diagrams and callouts. audit-tags finds false, duplicate, typo, and off-taxonomy tags and applies one approved rename plan with backups. session-wrap-up, session-recommend, and session-pick-up run when you type them, and turn a working session into take-aways and, after one approval, Zettelkasten cards in the vault. simple-mandarin writes and checks controlled Traditional Chinese. bases-pitfalls holds known traps of Obsidian Bases. A SessionStart hook primes Claude to treat the obsidian CLI as the source of truth. Vault opinions live in the vault file .obsidian-kit.json. No cross-plugin deps.

**Install** · `claude plugin install obsidian-kit@21-cc-plugins`

**Skills** · `audit-tags` · `excali` · `format-note` · `session-pick-up` · `session-recommend` · `session-wrap-up` · `simple-mandarin`
