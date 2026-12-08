# autoresearch: local pages instead of Artifact

## Intent

The autoresearch pages become local HTML files that open in the browser, the way code-reviewer works. The page text follows the user's reply-shape style: the result first, simple English, and FACT/ASSUME on reasoning.

## Goals

- Remove every Artifact step from `/improve`, `/harness-improvement`, the experimenter agent, and the experiment-loop skill.
- Open `.autoresearch/dashboard.html` once after the baseline. While `status` is `running`, the page reloads itself every 10 s.
- `/harness-check` writes `.autoresearch/harness.html` from `harness.json` and opens it. The terminal scorecard stays.
- The dashboard shows the result first: the status, the best score, and the change from the baseline. A "Needs you" block shows when the status is `paused` or `error`.
- The experimenter writes `reasoning` in simple English, with `FACT:` for what the eval showed and `ASSUME:` for why. The final summary uses Done, Broken, Needs you, and Next buckets.

## Non-goals

- No reply loop like the code-reviewer page. The pages are read-only.
- No change to the probes, the scoring, or the eval logic.

## Constraints

- Plugin rule 2: the plugin cannot load the style rules from the user's dotfiles. The rules are copied into the plugin.
- Version bump 2.3.1 to 2.4.0, with a CHANGELOG entry. The catalog descriptions (`marketplace.json`, `plugin.json`, `content/plugins.content.json`, zh-TW) drop "Artifact".

## Approaches

1. Keep the template approach (`templates/*.html` with `{{DATA_JSON}}`, filled by `lib/dashboard.sh`). Chosen: the smallest change, and it already renders the data.
2. Copy the code-reviewer builder (`am.mjs`, the theme, a `page.json` contract). Rejected: it adds a Python builder and a content contract that the dashboard does not need.
3. Keep Artifact and also open the local file. Rejected by the user: Artifact is removed entirely.
