# Test Strategy – Internship Portal

> We do not test to prove that the code is error-free – that is impossible.  
> We test to ensure that we do not break the critical flows.

Testing efforts are prioritized based on **risk and business criticality**.

---

## 1. Critical Flows

The following flows are considered business-critical and must always be tested:

- Can a user create a profile?
- Can a company create an internship posting?
- Can the company view relevant student profiles?
- Can a student apply for an internship position?

Negative/destructive tests are primarily prioritized for critical functionality  
(e.g., backend validation and access control).

For most React components, correct functionality under normal conditions  
is more important than handling extreme edge cases.

---

## 📚 Table of Contents

- [2. Test Prioritization](#2-test-prioritization)
- [3. Overall Test Matrix](#3-overall-test-matrix)
- [4. Testing Checklist](#4-testing-checklist)
- [5. Test Types](#5-test-types)
  - [5.1 Component Tests](#51-component-tests)
  - [5.2 End-to-End (E2E) Tests](#52-end-to-end-e2e-tests)
- [6. Test Cleanup](#6-test-cleanup)
- [7. Merge Requirements](#7-merge-requirements)
- [8. Smoke Testing](#8-smoke-testing)
- [9. Definition of Done (DoD)](#9-definition-of-done-dod)
- [10. Test Data Strategy](#10-test-data-strategy)

---

## 2. Test Prioritization

Testing efforts reflect the level of risk.

### 🔴 High Risk

- Authentication
- Role management (student vs. company)
- Data visibility
- Application flow

**Requirements:**
- E2E tests
- Component tests
- Negative tests

---

### 🟡 Medium Risk

- Filtering and search
- Profile editing
- Form validation

**Requirements:**
- Component tests
- Integration tests

---

### 🟢 Low Risk

- Static text
- Simple navigation
- Layout/CSS

**Requirements:**
- Manual testing
- Smoke test

---

## 3. Overall Test Matrix

| Feature Type                  | Risk Level | Required Tests                    | Focus Area |
|-------------------------------|------------|-----------------------------------|------------|
| Auth & Permissions            | 🔴 High    | E2E + Component + Negative        | Role-based access, token handling, backend validation |
| Critical Flows (Apply/Post)   | 🔴 High    | E2E + Component                   | Happy path, data persistence, form submission |
| Data Visibility               | 🔴 High    | Component + Negative              | Can user A see user B’s data? |
| Search & Filtering            | 🟡 Medium  | Component                         | State changes, API params, UI feedback |
| Profile Editing               | 🟡 Medium  | Component + Integration           | Validation, success/error states |
| Navigation & Links            | 🟢 Low     | Manual Smoke                      | Routing and links |
| Static Text & CSS             | 🟢 Low     | Manual                            | Spelling and visual consistency |

---

## 4. Testing Checklist

### Functionality
- [ ] Does the feature work in Chrome and Safari?
- [ ] Has the Happy Path been reviewed manually?
- [ ] Does the solution work on mobile?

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

- Component tests
- End-to-End (E2E) tests

---

## 5.1 Component Tests

We use **Vitest** and React Testing Library.  
Tests are executed locally and in CI.

### Purpose

Component tests cover both unit-like and integration-like tests depending on complexity.

We test:

- Utility functions
- Validation functions
- API calls (mocked)
- Forms with validation
- Components with state and side effects

We do not test:

- Styling (e.g., whether a button is blue)
- Pixel perfection

We test:

- Whether functions are called correctly
- Whether state updates correctly
- Whether correct data is displayed based on props or API response

### Naming and Placement

- Naming: `ComponentName.test.tsx`
- Placement: Same folder as the component

Example:

```
/app
/components
  Hero.tsx
  Hero.test.tsx
```

---

## 🧪 Negative Tests (Frontend)

Negative tests are only required when dealing with:

- Complex logic
- Form validation
- Conditional rendering with access control

Negative tests should validate improper states and edge cases.

---

## 5.2 End-to-End (E2E) Tests

We use **Playwright** for end-to-end testing.

Tests are executed:

- Against a dedicated test environment
- In the CI pipeline
- Using a real test database

### 🎯 Purpose

E2E tests:

- Validate complete user journeys
- Verify frontend ↔ backend ↔ database integration
- Ensure real-world flow stability

### 🏷 Naming & Placement

Naming convention:

```
flow-name.spec.ts
```

Placement:

```
/src
  /e2e-tests
    only-admin-can-see-dashboard.spec.ts
```

---

## 🧹 6. Test Cleanup

After each test run, the environment must be reset.

### Required Cleanup Actions

- Clear cookies
- Reset mocks
- Clear DOM
- Reseed database (E2E only)

### Standard Cleanup Snippet

```ts
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();          // Clears the DOM
  vi.clearAllMocks(); // Resets all mocks
});
```

---

## 🔀 7. Merge Requirements

All branches must:

- Be created from `main`
- Be merged via Pull Request

A branch can only be merged if:

- CI pipeline is green
- No TypeScript errors
- No linting errors
- Minimum one peer review approved
- Manual smoke test completed

---

### 🛠 Pull Request Test Checklist (Mandatory)

#### 0. Test Selection (Mandatory)

*Determine the testing scope based on the feature's logic:*

- [ ] **Component Test (Vitest) needed?**
- [ ] **E2E Test (Playwright) needed?**
- [ ] **Negative Test needed?**
- [ ] **No Test?** (Justify if skipping)

#### 1. Strategic Risk Assessment

- [ ] **Risk Level:** High / Medium / Low
- [ ] **Critical Flows Impacted?**

#### 2. Component Testing (Vitest)

- [ ] Naming correct
- [ ] Logic tested
- [ ] Negative tests added (if needed)
- [ ] Cleanup implemented

#### 3. End-to-End (E2E) Testing (Playwright)

- [ ] Correct placement
- [ ] Runs against test environment
- [ ] Data integrity ensured

#### 4. Quality Assurance (Pre-Merge)

- [ ] Manual Smoke Test completed
- [ ] CI green
- [ ] Peer review assigned

---

## 🔥 8. Smoke Testing

Smoke testing is a quick manual validation of critical flows.

---

## ✅ 9. Definition of Done (DoD)

---

## 🗂 10. Test Data Strategy