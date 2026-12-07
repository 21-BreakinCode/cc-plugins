---
name: handover
description: "With a topic, create a handover document in the vault handover folder of the current service, seeded from the conversation. With no topic, run the vault-wide daily wrap-up of the active handovers."
allowed-tools: ["Bash", "Read", "Write", "Edit", "Glob", "Grep", "Agent", "AskUserQuestion"]
argument-hint: "[<topic>] (no topic: wrap-up, which updates and archives)"
disable-model-invocation: true
---
