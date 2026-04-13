---
name: cost-reducer
description: Reduce Claude API token usage and costs through prompt caching, compact context retrieval, batched operations, and optimal model routing. Use when optimizing AI spend, reducing token burn, or improving throughput per dollar. Triggers on: "reduce costs", "too expensive", "optimize tokens", "cheaper", "token usage".
---

# Cost Reducer

Systematically reduce Claude API costs without sacrificing output quality.

## Techniques (Apply in Order)

### 1. Prompt Caching (Biggest Win: up to 90% reduction)
Mark large, static content as cacheable with `cache_control`:

```python
# anthropic SDK
messages.append({
  "role": "user",
  "content": [
    {
      "type": "text",
      "text": "<large system context / docs>",
      "cache_control": {"type": "ephemeral"}
    },
    {"type": "text", "text": "user question here"}
  ]
})
```

Cache hits cost ~10% of normal input price. Effective when the same context is reused across turns.

### 2. Model Routing by Complexity

| Task | Model | Cost |
|------|-------|------|
| Simple transforms, formatting, classification | haiku | $0.0002 |
| Moderate reasoning, summaries, drafts | sonnet | $0.003 |
| Complex architecture, security, deep analysis | opus | $0.015 |

Route requests to the cheapest model that can handle the task reliably.

### 3. Context Compression
Before sending a large context:
- Remove boilerplate (comments, whitespace, redundant explanations)
- Use `memory_search` to retrieve only relevant patterns instead of the full context
- Summarize prior conversation into a compact handoff

```javascript
// Retrieve compact context via HNSW (32% fewer tokens)
mcp__claude-flow__memory_search({
  pattern: "<relevant topic>",
  namespace: "coordination",
  limit: 5
})
```

### 4. Batch Operations
Group multiple independent file reads, edits, or API calls into a single message rather than making sequential round-trips.

Bad:
```
Turn 1: Read file A
Turn 2: Read file B
Turn 3: Edit file A
Turn 4: Edit file B
```

Good (single message, parallel tool calls):
```
Read A + Read B + Edit A + Edit B
```

### 5. Output Length Control
Specify concise output formats:
- Add "respond in under 100 words" or "bullet points only" when appropriate
- Request JSON output instead of prose for structured data
- Use `max_tokens` to cap runaway responses

### 6. Avoid Re-Reading Known Files
Track which files have been read in the session. Don't re-read a file unless it has changed.

## Audit Checklist

Run through this before any large workflow:

- [ ] Is prompt caching enabled for system prompt / docs?
- [ ] Is the correct model tier being used for each task?
- [ ] Are file reads batched in parallel?
- [ ] Is context trimmed to what's actually relevant?
- [ ] Are output lengths constrained where applicable?
- [ ] Is memory search used instead of full-context injection?

## Token Budget Guardrails

```bash
# Set a budget limit for headless runs
claude -p --max-budget-usd 0.50 "..."

# Use haiku for quick classification tasks
claude -p --model haiku "Classify this error as: syntax|runtime|network|missing-dep"
```

## Expected Savings

| Technique | Typical Reduction |
|-----------|-----------------|
| Prompt caching (reused context) | 50–90% |
| Model downgrade (haiku vs sonnet) | 85–95% |
| Context compression via memory | 25–35% |
| Parallel batching (fewer turns) | 15–25% |
| Output length control | 10–20% |
