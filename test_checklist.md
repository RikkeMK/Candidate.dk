## 📝 Description
## 🛠 Developer Test Checklist (Required)

### 0. Test Selection (Mandatory) *Determine the testing scope based on the feature's logic:* 
- [ ] **Component Test (Vitest) needed?** (Required if the component has integration, logic, state, API calls, or forms). 
- [ ] **E2E Test (Playwright) needed?** (Required if this is a Critical Flow or spans multiple pages). 
- [ ] **Negative Test needed?** (Required for complex logic or backend validation scenarios). 
- [ ] **No Test?** (Only acceptable for "Low Risk" tasks like static text or simple CSS changes. *Justify below if skipping*).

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
- [ ] **Placement:** Test file is placed in the `e2e.tests` folder as `*.spec.ts`.
- [ ] **Environment:** Test runs against the test environment with a real database.
- [ ] **Data Integrity:** I have ensured that cookies are cleared and the database is reseeded/rolled back.

### 4. Quality Assurance (Pre-Merge)
- [ ] **Manual Smoke Test:** I have manually verified the primary user journey.
- [ ] **CI Pipeline:** The pipeline is green (No TypeScript errors, no Lint warnings).
- [ ] **Peer Review:** At least one colleague has been assigned for review.
