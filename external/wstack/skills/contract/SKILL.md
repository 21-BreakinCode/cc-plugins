---
name: contract
description: "Set up, update, check, open, or draw a service contract. init and update bring a repo in line with the vault: org file, service mapping row, ./handover link, settings file, service contract, and its deep dives. Safe to run again. With no verb, it asks which one."
argument-hint: "[init | update] [<repo-path> ...] | check | open [html | md | yaml] [<service>] | draw [<what>]"
allowed-tools: ["Bash", "Read", "Write", "Edit", "AskUserQuestion"]
disable-model-invocation: true
---
