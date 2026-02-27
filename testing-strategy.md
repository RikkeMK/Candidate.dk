# Test Strategy – Internship Portal

> We do not test to prove that the code is error-free – that is impossible.  
> We test to ensure that we do not break the critical flows.

Testing effort is driven by **risk level and business criticality**.

## Critical Flows

Critical flows are the most business-sensitive user journeys.

Examples:

- Can a user create a profile?
- Can a company create an internship posting?
- Can a company view student profiles?
- Can a student apply for an internship?

Negative/destructive tests are reserved primarily for the most critical functionality  
(e.g., backend validation and access control).

For most React components, correct behavior under normal conditions is more important than handling extreme edge cases.

## 🛠 Developer Test Checklist (Required)

### 0. Test Selection (Mandatory) _Determine the testing scope based on the feature's logic:_

- [ ] **Component Test (Vitest) needed?** (Required if the component has integration, logic, state, API calls, or forms).
- [ ] **E2E Test (Playwright) needed?** (Required if this is a Critical Flow or spans multiple pages).
- [ ] **Negative Test needed?** (Required for complex logic or backend validation scenarios).
- [ ] **No Test?** (Only acceptable for "Low Risk" tasks like static text or simple CSS changes. _Justify below if skipping_).

### 1. Strategic Risk Assessment

- [ ] **Risk Level:** Is this High (Auth/Data/Roles), Medium (Search/Edit), or Low (Text/Nav)?
- [ ] **Critical Flows:** Does this affect:
  - Profile creation?
  - Internship posting?
  - Student profile visibility?
  - Application submission?

### 2. Component Testing (Vitest)

- [ ] **Naming:** Test file is named `[ComponentName].test.tsx` and placed in the same folder as the component.
- [ ] **Focus:** I have tested **logic and integration** (API calls, state, validation) rather than styling.
- [ ] **Negative Tests:** (If complex logic is involved) I have added tests for error messages and failed validation.
- [ ] **Cleanup:** `afterEach` or `beforeEach` is used to reset mocks and clear state.

### 3. End-to-End (E2E) Testing (Playwright)

- [ ] **Placement:** Test file is placed in the `e2e-tests` folder as `*.spec.ts`.
- [ ] **Environment:** Test runs against the test environment with a real database.
- [ ] **Data Integrity:** I have ensured that cookies are cleared and the database is reseeded/rolled back.

### 4. Quality Assurance (Pre-Merge)

- [ ] **Manual Smoke Test:** I have manually verified the primary user journey.
- [ ] **CI Pipeline:** The pipeline is green (Prettier, tests, and build are passing).
- [ ] **Peer Review:** At least one colleague has been assigned for review.

---

## 📚 Table of Contents

1. [Critical Flows](#1-critical-flows)
2. [Test Prioritization](#2-test-prioritization)
3. [Test Matrix](#3-test-matrix)
4. [Testing Checklist](#4-testing-checklist)
5. [Test Types](#5-test-types)
   - [Component Tests](#51-component-tests)
   - [Negative Tests](#52-negative-tests)
   - [End-to-End (E2E) Tests](#53-end-to-end-e2e-tests)
6. [Test Cleanup](#6-test-cleanup)
7. [Merge Requirements](#7-merge-requirements)
8. [Smoke Testing](#8-smoke-testing)
9. [Definition of Done (DoD)](#9-definition-of-done-dod)
10. [Test Data Strategy](#10-test-data-strategy)

---

## 2. Test Prioritization

### Priority Order

- Happy Path flows
- Backend validation
- Integration tests on forms
- E2E tests for critical flows

Testing effort reflects risk level.

### 🔴 High Risk

- Authentication
- Role management (student vs. company)
- Data visibility (are companies only seeing relevant profiles?)
- Application flow

### 🟡 Medium Risk

- Filtering and search
- Profile editing

### 🟢 Low Risk

- Static text
- Simple navigation

---

## 3. Test Matrix

| Feature Type                | Risk Level | Required Tests             | Focus Area                                            |
| --------------------------- | ---------- | -------------------------- | ----------------------------------------------------- |
| Auth & Permissions          | 🔴 High    | E2E + Component + Negative | Role-based access, token handling, backend validation |
| Critical Flows (Apply/Post) | 🔴 High    | E2E + Component            | Happy path, data persistence, form submission         |
| Data Visibility             | 🔴 High    | Component + Negative       | Can User A see User B’s data?                         |
| Search & Filtering          | 🟡 Medium  | Component                  | State changes, API query params, UI feedback          |
| Profile Editing             | 🟡 Medium  | Component + Integration    | Form validation, success/error feedback               |
| Navigation & Links          | 🟢 Low     | Manual Smoke Test          | Does the link route correctly?                        |
| Static Text & CSS           | 🟢 Low     | Manual / None              | Spelling, layout, visual consistency                  |

---

## 4. Testing Checklist

### Functional

- [ ] Does the feature work in Chrome and Safari?
- [ ] Has the Happy Path been manually verified?
- [ ] Does it display properly on mobile?

### UX & Consistency

- [ ] Are buttons and colors consistent?
- [ ] Are error messages understandable?
- [ ] Are form fields properly labeled?

### Accessibility

- [ ] Can the solution be used with keyboard navigation?
- [ ] Do images have alt text?
- [ ] Is color contrast acceptable?

---

## 5. Test Types

We use:

- Component Tests
- End-to-End (E2E) Tests

---

## 5.1 Component Tests

We use **Vitest** for component testing.  
Tests run locally and in CI.

Component tests combine aspects of:

- Unit testing
- Integration testing

Since some components are simple while others contain nested components and logic.

### We Test

- Utility functions
- Validation functions
- API calls (mocked)
- Forms with validation
- Components with state and side effects

### We Do NOT Test

- Styling (e.g., whether a button is blue)
- Pixel perfection

### Focus

- Does a button call the correct function?
- Does state update correctly?
- Is correct data rendered?

### Naming & Placement

- `ComponentName.test.tsx`
- Placed next to its component

Example:

```
/app
  /components
    ComponentFile.tsx
    ComponentFile.test.tsx
```

---

## 5.2 Negative Tests

Negative tests are required when complex logic exists.

Examples:

- Form validation errors
- Conditional rendering with access control
- Backend validation scenarios

---

## 5.3 End-to-End (E2E) Tests

We use **Playwright**.

Tests run locally against a test environment.

### Purpose

- Test complete user journeys
- Validate frontend ↔ backend ↔ database integration
- Run against a real database (test environment)

### Naming & Placement

- `flow-name.spec.ts`
- Located in `e2e-tests`

Example:

```
/src
  /e2e-tests
    only-admin-can-see-dashboard.spec.ts
```

---

## 6. Test Cleanup

After each test:

- Clear cookies
- Reset mocks
- Roll back / reseed database (E2E)

### Standard Cleanup Snippet

```ts
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
```

---

## 7. Merge Requirements

Branches must:

- Be created from `main`
- Be merged via Pull Request

A branch can only be merged if:

- CI pipeline is green
- No TypeScript errors
- No linting warnings
- Minimum one peer review
- Manual smoke test completed

---

## 8. Smoke Testing

Quick manual validation of critical flows.

### Examples

- Login works
- Create internship posting works
- Profile displays correctly
- Application submission works

Some automated smoke tests run during staging deployment.

---

## 9. Definition of Done (DoD)

### Backend

- 1–2 positive tests
- 1 negative test  
  (e.g., what happens if ID does not exist?)

### Frontend

- Happy path tested
- Relevant component test written
- No console errors
- Smoke test completed

---

## 10. Test Data Strategy

### Principles

- Test data must be deterministic
- Fixtures should live in the repository
- E2E tests must use seeding scripts

### Example Structure

```
/tests
  /fixtures
    student.json
    company.json
```

Fixtures must:

- Be realistic
- Support role-based scenarios
- Include only required fields
