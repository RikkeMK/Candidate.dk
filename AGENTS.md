# AGENTS.md

Global context and guidelines for all AI coding agents working on this project.

**Note:** This document contains comprehensive project standards and patterns. CLAUDE.md contains Claude-specific agent guidance. IDE-specific rules are in .cursorrules (Cursor) and copilot-instructions.md (GitHub Copilot).

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Setup Commands](#setup-commands)
- [Project Structure](#project-structure)
- [Code Style & Conventions](#code-style--conventions)
- [TypeScript Patterns](#typescript-patterns)
- [Import Conventions](#import-conventions)
- [React Router v7 Patterns](#react-router-v7-patterns)
- [Mongoose Database Patterns](#mongoose-database-patterns)
- [UI Component Patterns](#ui-component-patterns)
- [API Response Format](#api-response-format)
- [Tailwind CSS v4 Patterns](#tailwind-css-v4-patterns)
- [AI/Embeddings Architecture](#aiembeddings-architecture)
- [Authentication Patterns](#authentication-patterns)
- [Testing](#testing)
- [Git & Pull Requests](#git--pull-requests)
- [Security Best Practices](#security-best-practices)

## Project Overview

Candidate.dk is a full-stack candidate marketplace platform connecting job-seeking candidates (students from multimedia design, web development, digital concept development programs) with recruiters. Features include AI-powered candidate matching, profile management, recruiter search with semantic embeddings, and an AI career coach chatbot.

## Tech Stack

- **Runtime:** Node.js 20+
- **Framework:** React Router v7 (SSR enabled) with React 19
- **Language:** TypeScript (strict mode)
- **Database:** MongoDB Atlas with Mongoose 8.x ODM (26 models)
- **Authentication:** remix-auth with OAuth2 (Google, LinkedIn) + form-based
- **Styling:** Tailwind CSS v4 + shadcn/ui (Radix primitives)
- **AI/ML:** Mistral AI for embeddings (`mistral-embed`) and chat completions
- **Email:** React Email + Resend
- **File Storage:** Cloudinary
- **Deployment:** Digital Ocean App Platform

## Setup Commands

```bash
npm install          # Install dependencies
npm run dev          # Start development server (HMR enabled)
npm run build        # Production build
npm run start        # Start production server
npm run typecheck    # Run TypeScript type checking
npm run format       # Format code with Prettier
npm run format:check # Check formatting compliance
```

## Project Structure

```
app/
├── routes/              # React Router file-based routes
│   ├── candidate/       # Candidate profile & editing routes
│   ├── recruiter/       # Recruiter profile & chat routes
│   ├── admin/           # Admin dashboard routes
│   ├── endpoints/       # API action endpoints
│   ├── auth/            # OAuth callback routes
│   └── onboarding/      # User onboarding flows
├── components/
│   ├── ui/              # shadcn/ui components (do not edit directly)
│   ├── candidate-profile/
│   ├── recruiter/
│   ├── admin/
│   └── Chatbot/
├── db/
│   ├── models/          # Mongoose schema definitions (26 models)
│   └── database.server.ts
├── services/
│   ├── auth.server.ts   # Authentication logic
│   ├── session.server.ts
│   ├── mistral/         # AI chat handlers
│   └── email/
├── utils/               # Utility functions and hooks
├── lib/                 # Shared utilities (cn(), objectId)
├── layouts/             # Layout wrapper components
├── root.tsx             # Root component
├── routes.ts            # Route configuration
└── app.css              # Global Tailwind styles
```

## Code Style & Conventions

### Code Formatting (Prettier enforced)
- 2 space indentation
- Double quotes
- Semicolons required
- Tailwind class sorting via prettier-plugin-tailwindcss

### How to Name Things
- **Files:** PascalCase for components, camelCase for utilities/services
- **Routes:** kebab-case (e.g., `my-profile`, `general-info`)
- **Variables:** camelCase
- **Constants:** SCREAMING_SNAKE_CASE
- **Components:** PascalCase
- **Types/Interfaces:** PascalCase with descriptive names

### TypeScript Settings
- Strict mode enabled
- Use explicit type imports: `import type { X } from "y"`
- Prefer interfaces for object shapes, type aliases for unions/complex types
- Use `InferSchemaType` for Mongoose model types

### Import Path Shortcuts
- Use `~/` for imports from app directory (e.g., `~/components/ui/button`)

## React Router v7 Patterns

### Loaders (Data Fetching)
```typescript
export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireUser(request); // Auth check
  const data = await Model.findById(params.id).lean();
  return { data };
}
```

### Actions (Mutations & Form Handling)
```typescript
export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireUser(request);
  const formData = await request.formData();
  // Validate, process, return Response.json() or redirect()
}
```

### Component Data Access
```typescript
import type { Route } from "./+types/filename";

const { data } = useLoaderData<typeof loader>();
```

## Mongoose Database Patterns

### Schema Definition
```typescript
const schema = new Schema({
  field: { type: String, required: true, maxlength: 100 },
  ref: { type: Schema.Types.ObjectId, ref: "ModelName" },
  nested: [nestedSchema],
}, { timestamps: true });
```

### Reading Data (Always Use `.lean()`)
- Use `.lean()` for read-only queries (performance)
- Use `.populate("field")` for references
- Use `.select("-field")` to exclude fields
- Embeddings field is `select: false` by default

## UI Component Patterns

### shadcn/ui Components
- Located in `app/components/ui/` (Do NOT modify - generated)
- Use CVA variants for styling variations
- Import example: `import { Button } from "~/components/ui/button"`

### Custom Components
```typescript
interface Props {
  data: SomeType;
  onAction?: () => void;
}

export function ComponentName({ data, onAction }: Props) {
  return <div className="...">{/* content */}</div>;
}
```

## API Response Format

### Standard Responses
```typescript
// Success
return Response.json({ ok: true, data });

// Error
return Response.json({ errorMessage: "Description" }, { status: 400 });

// Redirect
return redirect("/path");
```

## Authentication Patterns

### Auth Check Functions Available
- `getUser(request)` - Returns user or null
- `requireUser(request)` - Returns user or throws 401
- `requireAdmin(request)` - Returns admin or throws 403
- `requireCandidate(request)` - Returns candidate or throws 403
- `requireRecruiter(request)` - Returns recruiter or throws 403

### User Role Types
- `admin` - Platform administrators
- `recruiter` - Company recruiters
- `candidate` - Job-seeking candidates
- `intro` - New users in onboarding

## Testing

Currently no test suite. When adding tests:
- Use Vitest (compatible with Vite)
- Place tests alongside files or in `__tests__` folders
- Run with `npm test`

## Git & Pull Requests

### Commit Message Format
```
type: short description

[optional body]
```

**Types:** feat, fix, style, refactor, docs, test, chore

### Commit Examples
- `feat: add candidate search filters`
- `fix: resolve bookmark toggle race condition`
- `style: format with prettier`

### Before Submitting PR
- Run `npm run format:check`
- Ensure `npm run build` passes
- Write clear PR title and description

## Security Best Practices

### Files to Never Commit
- `.env` - Contains API keys and secrets
- Any file with credentials or tokens

### Required Environment Variables
```
MONGODB_URL
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_CALLBACK_URL
LINKEDIN_CLIENT_TEST_ID
LINKEDIN_CLIENT_TEST_SECRET
LINKEDIN_CALLBACK_TEST_URL
CLOUDINARY_URL
MISTRAL_API_KEY
COOKIE_SECRET
```

### Auth Security
- Always use `require*` functions in loaders/actions
- Validate user permissions before mutations
- Hash passwords with bcryptjs (10 rounds)

## AI/Embeddings Architecture

- Candidate profiles are converted to embeddings via Mistral `mistral-embed`
- Embeddings stored in `Candidate.embeddings` field
- MongoDB `$vectorSearch` used for semantic search
- Similarity threshold: 0.8 minimum score
- MongoDB trigger auto-regenerates embeddings on profile updates

## TypeScript Patterns

### Type Conventions
- Strict mode enabled - always use explicit types
- Explicit type imports: `import type { X } from "y"`
- Prefer `interface` for object shapes (props, requests)
- Use `type` for unions and complex types
- Never use `any` - use `unknown` if type is truly unknown
- Use `InferSchemaType<typeof schema>` for Mongoose model types

### Function Signatures
```typescript
// Components
interface ComponentNameProps {
  prop: Type;
  optional?: Type;
}

export function ComponentName({ prop, optional }: ComponentNameProps) {
  return <div className="...">{/* content */}</div>;
}

// Loaders
export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireUser(request);
  return { data };
}

// Actions
export async function action({ request, params }: Route.ActionArgs) {
  const formData = await request.formData();
  return Response.json({ ok: true });
}

// API Endpoints
export async function action({ request }: Route.ActionArgs) {
  // Validate, process, return Response.json() or redirect()
}
```

## Import Conventions

- Use `~/` alias for app imports: `import { Button } from "~/components/ui/button"`
- Group imports: React, external libraries, internal modules, then types
- Use explicit type imports: `import type { Route } from "./+types/filename"`
- Example:
  ```typescript
  import React from "react";
  import { useLoaderData } from "react-router";
  import { Button } from "~/components/ui/button";
  import { requireUser } from "~/services/auth.server";
  import type { Route } from "./+types/route-name";
  ```

## Mongoose Query Patterns

### Read-Only Queries (Always use `.lean()`)
```typescript
const items = await Model.find({ field: value }).lean();
const item = await Model.findById(id).lean();
const populated = await Model.findById(id).populate("relation").lean();
const selected = await Model.find().select("field1 field2").lean();
const excluded = await Model.find().select("-embeddings").lean();
```

### Updates/Mutations
```typescript
await Model.findByIdAndUpdate(id, { $set: { field: value } });
await Model.updateMany({ filter }, { $set: { field: value } });
```

### Embedding Queries
```typescript
const results = await Candidate.aggregate([
  {
    $search: {
      cosmosSearch: true,
      vector: embeddingVector,
      k: 10,
    },
  },
  { $project: { similarityScore: { $meta: "searchScore" }, document: "$$ROOT" } },
]);
```

## Component Patterns

### shadcn/ui Components
- Located in `app/components/ui/` (Do NOT modify - these are generated)
- Import and use directly: `import { Button } from "~/components/ui/button"`
- Use CVA variants for styling variations
- Example: `<Button variant="default" size="sm">Click</Button>`

### Custom Component Structure
```typescript
interface CustomComponentProps {
  data: DataType;
  onAction?: (value: string) => void;
  loading?: boolean;
}

export function CustomComponent({ data, onAction, loading }: CustomComponentProps) {
  return (
    <div className="...">{/* content */}</div>
  );
}
```

### Conditional Styling with `cn()`
```typescript
import { cn } from "~/lib/utils";

<div className={cn(
  "base-classes",
  condition && "conditional-class",
  isActive && "active-state"
)} />
```

## API Response Patterns

### Success Response
```typescript
return Response.json({ ok: true, data: result });
```

### Error Response
```typescript
return Response.json({ errorMessage: "Descriptive error message" }, { status: 400 });
```

### Redirect Response
```typescript
return redirect("/new-path");
```

## Tailwind CSS v4 Patterns

- Uses new `@import "tailwindcss"` syntax
- CSS variables in OKLch format for theming
- Custom colors defined in `app/app.css`
- Always use `cn()` from `~/lib/utils` for conditional classes
- Follow existing spacing/sizing patterns from similar components
- Tailwind class sorting via prettier-plugin-tailwindcss

