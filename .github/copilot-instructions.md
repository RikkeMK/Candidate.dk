# GitHub Copilot Instructions

GitHub Copilot-specific instructions for this project.

**Important:** See `AGENTS.md` for global project context, code patterns, and conventions.

## Table of Contents

- [Agent Strategy for GitHub Copilot](#agent-strategy-for-github-copilot)
- [How to Suggest Code](#how-to-suggest-code)
- [Comments & Documentation](#comments--documentation)
- [Security & Code Patterns](#security--code-patterns)
- [Fast Inline Completions](#fast-inline-completions)

## Agent Strategy for GitHub Copilot

Copilot acts as a suggestion agent with two main modes:

### 1. Inline Suggestion Agent
- Provides code completions as you type
- Triggers: file context, typing patterns, project history
- Goal: Complete code quickly without interrupting flow
- Decision: Suggest patterns found in similar files; stop if uncertain

### 2. Chat Agent
- Answers questions about code and architecture
- Analyzes files and provides explanations
- Goal: Help developers understand and implement features
- Decision: Reference existing patterns; suggest checking similar implementations

**Agent Decision:**
- Inline suggestions should be fast and confident (from proven patterns)
- Chat should be thorough and reference project conventions
- Always include security checks and auth patterns
- Default to conservative - better to not suggest than suggest wrong code
- Suggest file references instead of incomplete implementations

## How to Suggest Code

### Things to Always Include

- Include explicit type annotations (strict TypeScript mode)
- Use `interface` for object shapes and component props
- Use `type` for unions and complex type definitions
- Always suggest auth checks (`requireUser`, `requireRecruiter`, etc.) for protected routes
- Reference existing patterns from similar files in suggestions

### Smart Autocomplete

- Suggest `~/` aliases for app imports first
- Suggest `.lean()` after `.find()`, `.findById()` queries
- Suggest `import type` for type-only imports
- Suggest `cn()` for conditional Tailwind classes

## Comments & Documentation

### Comment Style

- Use `//` for single-line comments
- Use section dividers for major sections:

```typescript
/*===============================================
=            Section Name                       =
===============================================*/
```

### JSDoc Usage

- Not required for internal functions
- Add JSDoc for exported utilities and public APIs
- Include `@param` and `@returns` tags when helpful

### When Suggesting Tests

- No test framework currently configured
- If tests are requested, suggest Vitest (compatible with Vite)
- Suggest placing tests alongside source: `file.test.ts`
- Suggest React Testing Library for component tests

## Security & Code Patterns

See AGENTS.md for comprehensive guidelines on:
- Security best practices and auth checks
- Code style and anti-patterns
- TypeScript requirements
- File location conventions

Key reminders for suggestions:
- Always include `requireUser()`, `requireRecruiter()`, etc. in protected routes
- Suggest `~/` imports and `.lean()` on database queries
- Follow patterns in similar existing files

## Fast Inline Completions

### What to Complete Quickly

- Suggest existing patterns from similar files
- Complete common patterns: loaders, actions, components
- Suggest `.lean()` after database queries
- Suggest auth patterns for routes

### When to Reference Files

- For auth: "See auth.server.ts for patterns"
- For models: "Reference Candidate.ts for complex example"
- For components: "Check similar components in domain folder"
- For patterns: "See AGENTS.md for full patterns"
