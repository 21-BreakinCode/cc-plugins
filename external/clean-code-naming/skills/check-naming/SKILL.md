---
name: check-naming
description: Check the names that the current change adds, silence the end-of-turn check in this repository (off), or also check each git commit here (on).
argument-hint: "[on | off]"
disable-model-invocation: true
allowed-tools: Bash(env -u UV_PROJECT_ENVIRONMENT -u UV_LOCKED -u UV_PYTHON uv run *)
---
