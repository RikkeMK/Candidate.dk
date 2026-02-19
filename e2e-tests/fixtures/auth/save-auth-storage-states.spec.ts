import { test as setup } from "@playwright/test";

// This file is used to generate authentication storage states for candidate,
// recruiter and admin users. Hat tip:
// https://playwright.dev/docs/auth#multiple-signed-in-roles

// Remove the "skip" modifier to run each test and generate the storage state
// files. We can then use these files in our tests to authenticate as different
// user roles without having to go through the login process each time by using
// `test.use({ storageState: 'path/to/storageState.json' })` in our test files.

["candidate", "recruiter", "admin"].forEach((role) => {
  setup.skip(
    `authenticate as ${role} and save storageState`,
    async ({ page }) => {
      await page.goto("/signin");
      await page.getByLabel("Email").fill(`${role}@candidate.dk`);
      await page.getByLabel("Password").fill("password1234");
      await page
        .locator("form")
        .getByRole("button", { name: "Log in", exact: true })
        .click();
      // Wait until the page receives the cookies (i.e. when it has navigated away from the signin page).
      await page.waitForURL((url) => !url.pathname.includes("/signin"));

      // Save the authenticated state to a file.
      await page
        .context()
        .storageState({ path: `e2e-tests/fixtures/auth/${role}.json` });
    },
  );
});
