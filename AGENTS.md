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

## Code Conventions

### Naming

- **Files:** PascalCase for components, camelCase for utilities/services
- **Routes:** kebab-case (e.g., `my-profile`, `general-info`)
- **Variables:** camelCase
- **Constants:** SCREAMING_SNAKE_CASE
- **Components:** PascalCase
- **Types/Interfaces:** PascalCase with descriptive names

### TypeScript

- Strict mode enabled
- use explicit type imports: `import type { X } from "y"`
- Prefer interfaces for object shapes, type aliases for unions/complex types
- Use `InferSchemaType` for Mongoose model types
- Never use `any` - use `unknown` if type is truly unknown

### Imports

- Use `~/` alias for app directory: `import { Button } from "~/components/ui/button"`
- Group imports: React, external libraries, internal modules, types
- Example:
  ```typescript
  import React from "react";
  import { Button } from "~/components/ui/button";
  import { requireUser } from "~/services/auth.server";
  import type { Route } from "./+types/route-name";
  ```

### Code Formatting

- 2 space indentation
- Double quotes
- Semicolons required
- Enforced via Prettier

## Authentication

### Auth Check Functions

- `getUser(request)` - Returns user or null
- `requireUser(request)` - Returns user or throws 401
- `requireAdmin(request)` - Returns admin or throws 403
- `requireCandidate(request)` - Returns candidate or throws 403
- `requireRecruiter(request)` - Returns recruiter or throws 403

### User Roles

- `admin` - Platform administrators
- `recruiter` - Company recruiters
- `candidate` - Job-seeking candidates
- `intro` - New users in onboarding

## Environment Variables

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

Never commit `.env` - contains secrets.

## When to Use Skills

- **React Router patterns** - Use the `react-router-framework-mode` skill for loaders, actions, routes, navigation, and form handling
- **Detailed references** - Each skill contains organized references for specific topics
