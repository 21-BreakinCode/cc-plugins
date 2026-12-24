---
name: stack
description: Run the cross-service scenarios on a local Docker stack of the current service and its contract neighbors, or test a web page of the stack through ego-browser. If the stack is not up, build it first. The user starts it with /stack.
argument-hint: "[build | run] [--feature <file>] [--scenario <name>] [--depth N] | web <url|flow|calls|check> --app <app> | --down | --forget | --uninstall-hooks"
disable-model-invocation: true
---
