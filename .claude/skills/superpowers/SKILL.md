---
name: superpowers
description: Unlock advanced Claude Code capabilities — parallel agent swarms, headless background workers, memory-augmented context, neural pattern learning, and dual-mode Claude+Codex collaboration. Use when you want to go beyond single-model sequential work and leverage the full multi-agent stack.
---

# Superpowers

This skill activates the full multi-agent capability stack for ambitious tasks.

## Power 1: Parallel Agent Swarms

Spawn multiple specialized agents in a single message for concurrent execution:

```javascript
// All Task() calls in one message = true parallelism
Task("Architect", "Design the system. Store in memory namespace 'collab'.", "system-architect")
Task("Coder", "Implement based on architect's design. Read from 'collab'.", "coder")
Task("Tester", "Write tests. Read design from 'collab'.", "tester")
Task("Reviewer", "Review code quality and security.", "reviewer")
```

## Power 2: Headless Background Workers

Run non-interactive Claude instances in parallel for bulk work:

```bash
# Spawn 3 parallel headless workers
claude -p "Analyze src/auth/ for vulnerabilities" &
claude -p "Write tests for src/api/endpoints.ts" &
claude -p "Review src/models/ for performance issues" &
wait
```

## Power 3: Memory-Augmented Context

Replace full file reads with semantic memory retrieval (32% token reduction):

```javascript
// Retrieve only relevant patterns — not the whole codebase
mcp__claude-flow__memory_search({ pattern: "authentication", namespace: "coordination", limit: 5 })
```

Store intermediate results so agents can coordinate without re-reading:

```javascript
mcp__claude-flow__memory_usage({ action: "store", key: "design-v1", value: designJSON, namespace: "collab" })
```

## Power 4: Neural Pattern Learning

Train from successful sessions so future work is faster:

```bash
# After a successful task
npx claude-flow@v3alpha hooks post-task --task-id "task-123" --success true --train-neural true

# Find learned patterns
npx claude-flow@v3alpha memory search -q "authentication patterns"
```

## Power 5: Dual-Mode Claude + Codex

Run Claude (reasoning) and Codex (implementation) in parallel:

```bash
npx claude-flow-codex dual run feature --task "Add OAuth2 login"
# → Claude: architecture + testing strategy
# → Codex: implementation + optimization
```

## Power 6: HNSW-Indexed Memory (150x–12,500x Faster Search)

```bash
# Store with vector embedding
npx claude-flow@v3alpha memory store --namespace patterns --key "oauth-flow" --value "..."

# Semantic search at scale
npx claude-flow@v3alpha memory search -q "OAuth token refresh pattern"
```

## Power 7: Self-Optimizing Hooks

Configure the harness to auto-run intelligence after each edit:

```json
{
  "PostToolUse": [
    { "matcher": "^Edit$", "command": "npx claude-flow hook post-edit --file '${tool.params.file_path}' --train-patterns" },
    { "matcher": "^Bash$", "command": "npx claude-flow hook post-bash --exit-code '${tool.result.exitCode}' --auto-recover" }
  ]
}
```

## Activation Checklist

For any complex task, activate superpowers by:

- [ ] Initializing swarm: `mcp__claude-flow__swarm_init({ topology: "hierarchical", maxAgents: 8 })`
- [ ] Spawning ALL agents in ONE message (parallel execution)
- [ ] Using memory for agent coordination instead of sequential prompting
- [ ] Routing simple tasks to haiku, complex tasks to opus
- [ ] Training neural patterns after successful completion

## When to Use Which Power

| Situation | Power to Use |
|-----------|-------------|
| Multi-file feature | Parallel swarm (Power 1) |
| Bulk analysis | Headless workers (Power 2) |
| Context too large | Memory retrieval (Power 3) |
| Repeated tasks | Neural patterns (Power 4) |
| Implementation-heavy | Dual-mode (Power 5) |
| Large codebase search | HNSW memory (Power 6) |
| Error-prone workflows | Self-healing hooks (Power 7) |
