---
name: self-healing
description: Automatically detect and recover from errors without interrupting workflow. Use when a command fails, tests break, dependencies are missing, or syntax errors occur. Spawns recovery agents, learns from failures, and stores error patterns to prevent recurrence.
---

# Self-Healing Workflows

Automatically detect and recover from errors without interrupting your flow.

## When to Use

- A bash command exits with a non-zero code
- Tests fail unexpectedly
- A missing dependency is detected
- A syntax or type error appears in output
- A tool call fails and needs retry logic

## Recovery Process

### 1. Diagnose
Read the full error output. Identify the category:
- `MODULE_NOT_FOUND` → missing dependency
- `SyntaxError` / `TypeError` → code issue
- `ENOENT` → missing file
- Test assertion failure → logic bug

### 2. Auto-Recover

**Missing Dependency:**
```bash
npm install <package-name>
# then retry the original command
```

**Syntax/Type Error:**
- Read the failing file at the reported line
- Apply a targeted fix via Edit tool
- Re-run the command

**Broken Test:**
- Read the test file and the implementation file
- Identify the mismatch
- Fix the implementation (not the test, unless the test is wrong)
- Re-run with `npm test` or equivalent

**Missing File:**
- Check if the file was moved or renamed via Glob
- Update the import/reference accordingly

### 3. Learn and Store Pattern
After a successful recovery, store the pattern:

```javascript
mcp__claude-flow__memory_usage({
  action: "store",
  key: "error-pattern-" + Date.now(),
  value: JSON.stringify({
    errorType: "<category>",
    cause: "<root cause>",
    fix: "<what was done>",
    outcome: "success"
  }),
  namespace: "error-patterns",
  ttl: 2592000
})
```

## MCP Coordination

```javascript
// Spawn a focused recovery swarm
mcp__claude-flow__swarm_init({ topology: "star", maxAgents: 4, strategy: "adaptive" })

// Orchestrate recovery task
mcp__claude-flow__task_orchestrate({
  task: "diagnose and fix: <error summary>",
  strategy: "sequential",
  priority: "critical"
})
```

## Hook Integration

Add to `.claude/settings.json` for automatic post-bash recovery:
```json
{
  "PostToolUse": [{
    "matcher": "^Bash$",
    "command": "npx claude-flow hook post-bash --exit-code '${tool.result.exitCode}' --auto-recover"
  }]
}
```

## Constraints

- Never skip tests or lint with `--no-verify` to silence errors
- Always fix the root cause, not just the symptom
- If recovery fails after 2 attempts, surface the error to the user
- Do not delete lock files or force-reinstall without investigation
