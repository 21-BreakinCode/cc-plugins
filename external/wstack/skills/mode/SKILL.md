---
name: mode
description: Show or change the answer (me or llm) of wStack, set remote_update and the allowed risky steps, or list the queued steps.
argument-hint: "status | me | llm | auto | set <key> <value> | allow add|remove <move> | report"
disable-model-invocation: true
allowed-tools: Bash(bash "${CLAUDE_PLUGIN_ROOT}/scripts/wstack-mode.sh" *)
---
