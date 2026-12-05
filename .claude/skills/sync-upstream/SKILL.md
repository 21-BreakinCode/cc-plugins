---
name: sync-upstream
description: Sync the skills that a plugin vendors from an upstream repo to the upstream's latest release.
disable-model-invocation: true
---

# Sync upstream

A vendored skill is a skill copied from another repo. Its plugin's `NOTICE` names the upstream repo, the version, and the vendored skills. Work in the scratchpad for every download.

1. Run `./scripts/check-upstream.sh`. Each output line is one upstream that is behind: `<plugin> <owner/repo> <vendored> -> <latest>`. If there is no output, tell the user that every upstream is current, and stop.

2. For each line, download the upstream at both tags into two new, empty folders:

   ```bash
   curl -fsSL https://codeload.github.com/<owner/repo>/tar.gz/refs/tags/<tag> | tar xz -C <folder>
   ```

   Then diff three ways for each vendored skill folder:
   - old tag against our copy: these are our local edits. `user-invocable: false` in the front matter is the usual one.
   - old tag against new tag: these are the upstream changes.
   - the skill list at the new tag against our vendored list: these are new upstream skills.

   Done when every vendored skill has both diffs and every upstream skill at the new tag is marked vendored or new.

3. Show the user, per skill, what changed upstream, which rules changed, and the new skills with a one-line fit for the plugin. Ask with AskUserQuestion which changes and new skills to take.

4. Copy each chosen skill folder from the new tag over our copy, then apply our local edits from step 2 again. A new vendored skill gets `user-invocable: false` after its `description` line. Done when the diff of each chosen skill against the new tag shows only our local edits.

5. Grep the plugin's scripts and hooks for each rule that changed upstream, for example a tag rule that a script enforces. Fix each conflict and add a test case for it.

6. Update `NOTICE` to the new version and the full list of vendored skills. Bump the version and add the `CHANGELOG.md` entry by `.claude/rules/plugin-rules.md` §4 and §5. Run `./scripts/cicd.sh GEN`, then `./scripts/cicd.sh VERIFY`. Done when VERIFY passes and `./scripts/check-upstream.sh` prints no line for this upstream.
