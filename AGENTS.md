## Project Overview

Candidate.dk is a full-stack candidate marketplace platform connecting job-seeking candidates (students from multimedia design, web development, digital concept development programs) with recruiters. Features include AI-powered candidate matching, profile management, recruiter search with semantic embeddings, and an AI career coach chatbot.

## Tech Stack

- **Runtime:** Node.js 20+
- **Framework:** React Router v7 (SSR enabled) with React 19
- **Language:** TypeScript (strict mode)
- **Database:** MongoDB Atlas with Mongoose 9.x ODM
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
│   ├── models/          # Mongoose schema definitions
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
import type { Route } from "./+types/filename";

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireUser(request); // Auth check
  const data = await Model.findById(params.id).lean();
  return { data };
}
```

### Actions (Mutations & Form Handling)

```typescript
import type { Route } from "./+types/filename";

export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireUser(request);
  const formData = await request.formData();
  // Validate, process, return Response.json() or redirect()
}
```

### Component Data Access

```typescript
import type { Route } from "./+types/filename";

export default function ComponentName({ loaderData }: Route.ComponentProps) {
  // Access loaderData via props
}
```

## Mongoose Database Patterns

### Schema Definition

```typescript
const schema = new Schema(
  {
    field: { type: String, required: true, maxlength: 100 },
    ref: { type: Schema.Types.ObjectId, ref: "ModelName" },
    nested: [nestedSchema],
  },
  { timestamps: true },
);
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

The project uses two complementary testing frameworks:

### Vitest (Unit & Component Tests)

- Browser-based testing for React components
- Place tests alongside source files: `filename.test.ts` or `filename.test.tsx`
- Runs headless by default for CI/CD compatibility
- Scripts:
  - `npm test` - Run tests in headless browser mode
  - `npm run test:ui` - Run tests with interactive UI

### Playwright (E2E Tests)

- End-to-end testing of complete user flows
- Test files located in `e2e-tests/` directory
- Scripts:
  - `npm run test:e2e` - Run e2e tests
  - `npm run test:e2e:ui` - Run e2e tests with Playwright UI
- Note: Ensure the application development server is running (for example, `npm run dev`) before running these commands, unless a `webServer` is configured in `playwright.config.ts` to start it automatically.

**Testing Strategy:** Use Vitest for isolated unit tests and component behavior testing. Use Playwright for critical user journeys and integration flows across multiple pages.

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

## Import Conventions

- Use `~/` alias for app imports: `import { Button } from "~/components/ui/button"`
- Group imports: React, external libraries, internal modules, then types
- Use explicit type imports: `import type { Route } from "./+types/filename"`
- Example:
  ```typescript
  import React from "react";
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

## Tailwind CSS v4 Patterns

- Uses new `@import "tailwindcss"` syntax
- CSS variables in OKLch format for theming
- Custom colors defined in `app/app.css`
- Follow existing spacing/sizing patterns from similar components
- Tailwind class sorting via prettier-plugin-tailwindcss
