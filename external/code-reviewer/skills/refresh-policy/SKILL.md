---
name: refresh-policy
description: Refresh a repo's local review policy (.review-policy/) by learning from merged git + PR history, including reviewer↔author threads. Keeps only repo-specific traps. Incremental via a watermark. Proposes a diff for approval before writing.
disable-model-invocation: true
allowed-tools: ["Bash", "Read", "Edit", "Write", "AskUserQuestion"]
---
