# Claude Configuration

**Important: Always read `AGENTS.md` first for global project context, conventions, and shared guidelines before proceeding with any task.**

## Table of Contents

- [Which Agent to Use](#which-agent-to-use)
- [Running Multiple Agents](#running-multiple-agents)
- [Features You Can Use in Claude Code](#features-you-can-use-in-claude-code)
- [How to Prompt Agents for This Project](#how-to-prompt-agents-for-this-project)
- [Common Tasks Step-by-Step](#common-tasks-step-by-step)
- [Response Style](#response-style)
- [Key Files to Reference](#key-files-to-reference)

## Which Agent to Use

Choose agents based on your task type:

### Exploration Tasks
| Task | Agent | When to Use |
|------|-------|-----------|
| "How does X work in this project?" | Explore | Understanding existing features, tracing code paths |
| "Find where X is implemented" | Explore | Searching for specific functions/patterns across codebase |
| "What models reference this field?" | Explore (medium/thorough) | Schema analysis, impact assessment |
| "Show me similar components" | Explore | Finding patterns before implementing |

### Implementation Tasks
| Task | Agent | When to Use |
|------|-------|-----------|
| "Add a new feature/route" | Plan → Write | Multi-file changes, architectural decisions |
| "Implement password reset flow" | Plan → Write | Complex flows touching auth/email/routes |
| "Create new Mongoose model" | Write (after reading existing) | Use existing models as reference, no agent needed |
| "Add API endpoint" | Write (after reading patterns) | Straightforward, follow existing patterns |

### Bug Fixing Tasks
| Task | Agent | When to Use |
|------|-------|-----------|
| "Fix race condition in X" | Explore + Write | Find similar patterns, understand timing issue |
| "Debug this error" | Explore (quick) | Trace error through code path |
| "Performance issue in X query" | Explore (medium) | Analyze query patterns, find optimization opportunities |

### Git & Build Tasks
| Task | Agent | When to Use |
|------|-------|-----------|
| "Run tests/lint/build" | Bash | Terminal operations |
| "Commit changes with message" | Bash | Git operations |
| "Check git history for context" | Bash | Understanding commit patterns |

### Database Tasks
| Task | Agent | When to Use |
|------|-------|-----------|
| "Update Candidate schema" | Plan → Explore (schema impact) | Complex changes affecting embeddings/search |
| "Add new model field" | Write (after reading Candidate.ts) | Use Candidate.ts as reference |
| "Understand model relationships" | Explore (thorough) | 26 models - need full relationship view |

## Running Multiple Agents

### Run in Parallel
Run these independently in parallel:
- Multiple file reads (Glob/Read)
- Multiple code searches (Grep)
- Reading multiple agent instruction files
```
Read: AGENTS.md, CLAUDE.md, .cursorrules in parallel
Explore: codebase structure in parallel with reading docs
```

### Run in Order (When One Depends on Another)
Do these in order:
1. Explore to understand pattern → Write to implement
2. Explore impact analysis → Write multiple files
3. Plan architecture → Implement from plan

### Run in the Background
Use `run_in_background: true` for:
- Long Explore operations across large codebases
- Bulk file searches covering entire project
- Large builds or typecheck operations

## Features You Can Use in Claude Code

### EnterPlanMode
Use when making architectural decisions:
- Adding major new features
- Significant refactoring
- Multi-file changes affecting existing patterns
- Tasks requiring multiple valid approaches
- When outcome would benefit from user approval before implementation

**Do NOT use for:**
- Simple bug fixes
- Single-file changes with clear requirements
- Pure research tasks (use Explore instead)

### Run Long Operations in the Background
```
Task.run_in_background: true
// Check progress later with TaskOutput
// User continues working while task runs
```

### Manage Task Dependencies
Structure complex work:
1. Create parent task
2. Create dependent subtasks with `blockedBy`
3. Mark tasks `completed` as you finish them
4. System unblocks dependent tasks automatically

## How to Prompt Agents for This Project

### Explore Agent (Finding & Understanding Code)
**Best for:** Understanding patterns, finding implementations, analyzing impact

**Effective Prompts:**
- "Find all components that use the Button component and how they style it"
- "Show me the Candidate model schema and all files that reference it"
- "Where are embeddings generated and how are they used in search?"
- "Find all authentication checks - OAuth, form-based, and role-based"
- "How does the recruiter search with semantic embeddings work?"

**Pro Tip:** For Mongoose model discovery, ask Explore to find:
- Model definitions
- Files that import the model
- Usage patterns in routes/components
- Schema relationships

### Plan Agent
**Best for:** Architecture decisions, complex multi-file changes

**Effective Prompts for This Project:**
- "Plan adding a new authentication method (e.g., GitHub OAuth)"
- "Design a new matching algorithm feature that uses embeddings"
- "Plan refactoring the candidate profile edit flow"
- "Design adding real-time notifications to recruiter chat"

**Expect:** Detailed step-by-step plan with file modifications, architecture decisions, considerations

### Bash Agent
**Best for:** Git operations, running scripts, terminal commands

**Effective Prompts:**
- "Check git log for recent commits and understand the project history"
- "Run npm run build and let me know if there are any errors"
- "Create a new branch for this feature"

## Common Tasks Step-by-Step

### Task: Add a Protected API Endpoint
1. **Explore:** Check existing endpoints in `app/routes/endpoints/`
2. **Read:** Reference similar endpoint files
3. **Write:** Create new endpoint with auth check (`requireUser`, `requireRecruiter`, etc.)
4. **Bash:** Test endpoint with curl or similar

```typescript
// Expected structure
export async function action({ request }: Route.ActionArgs) {
  const user = await requireUser(request); // ← Required
  const formData = await request.formData();
  // Validate and process
  return Response.json({ ok: true });
}
```

### Task: Update Candidate Schema (Impacts Embeddings & Search)
1. **Explore (thorough):** Find all files that:
   - Read from Candidate model
   - Use embeddings
   - Perform search with semantic matching
2. **Read:** `app/db/models/Candidate.ts` (26 models - this is most complex)
3. **Plan:** Assess embedding regeneration impact
4. **Write:** Update schema, consider migration
5. **Check:** Test that embeddings still generate correctly

### Task: Fix a Race Condition or Timing Bug
1. **Explore:** Find similar timing patterns in codebase
2. **Explore:** Trace the exact code path triggering the issue
3. **Read:** Focus on the specific functions involved
4. **Analyze:** Check state management and async flows
5. **Write:** Implement fix with proper error handling

### Task: Build a Feature Using Embeddings
1. **Explore:** Understand how embeddings work (generation, storage, search)
2. **Read:** `Candidate.embeddings` field in schema
3. **Explore:** Find all places using `$vectorSearch`
4. **Plan:** Architecture for new feature
5. **Implement:** Following embedding patterns

### Task: Add a New Authentication Method (OAuth or Form)
1. **Read:** `app/services/auth.server.ts` (patterns for both OAuth and form)
2. **Explore:** Existing OAuth routes in `app/routes/auth/`
3. **Plan:** Implementation approach
4. **Implement:** Callback routes, session handling, auth checks

## Response Style

### Code Generation
- Match existing code style exactly (see AGENTS.md for patterns)
- Use the same patterns found in similar files
- Include proper TypeScript types (strict mode)
- Use `~/` import alias for app imports

### Explanations
- Be concise and direct
- Reference specific file paths with line numbers when helpful
- Focus on the "why" not just the "what"

### When Uncertain
- Ask clarifying questions before making assumptions
- Offer options when multiple valid approaches exist
- Note potential tradeoffs

## Key Files to Reference

These files demonstrate best practices for their domain:
- `app/services/auth.server.ts` - Authentication patterns and require* functions
- `app/db/models/Candidate.ts` - Most complex model (26 total) - excellent reference
- `app/routes/home.tsx` - Main search page with embeddings usage
- `app/components/ui/button.tsx` - CVA variant pattern example
- `app/routes/endpoints/` - API endpoint patterns
- `app/app.css` - Tailwind CSS v4 setup and theme colors


