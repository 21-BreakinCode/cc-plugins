#!/usr/bin/env bash
# Compare each upstream that a plugin vendors with the upstream's latest release.
# A plugin's NOTICE names each upstream as "https://github.com/<owner>/<repo> (version <X>)".
# Prints one "<plugin> <owner/repo> <vendored> -> <latest>" line per upstream that is behind.
# With --open-issues, also opens one GitHub issue per new release, unless that issue is already open.
set -euo pipefail
cd "$(dirname "$0")/.."

open_issues=false
[ "${1:-}" = "--open-issues" ] && open_issues=true
UPSTREAM_LINE='s#.*https://github\.com/([^ /]+/[^ /]+) \(version ([^)]+)\).*#\1 \2#p'

for notice in */NOTICE; do
  plugin=${notice%/NOTICE}
  while read -r repo vendored; do
    latest=$(gh release view -R "$repo" --json tagName -q .tagName)
    latest=${latest#v}
    [ "$latest" = "${vendored#v}" ] && continue
    echo "$plugin $repo $vendored -> $latest"
    $open_issues || continue

    title="$plugin: $repo $latest is out (vendored $vendored)"
    if gh issue list --state open --limit 200 --json title -q '.[].title' | grep -Fxq "$title"; then
      continue
    fi
    gh issue create --title "$title" --body "$plugin/NOTICE vendors $repo $vendored. Upstream released $latest: https://github.com/$repo/releases/tag/$latest

Run \`/sync-upstream\` in this repo to review the changes and sync them."
  done < <(sed -nE "$UPSTREAM_LINE" "$notice")
done
