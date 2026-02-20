import { test as setup } from "@playwright/test";

// This file is used to generate authentication storage states for candidate,
// recruiter and admin users, used by fixtures/user.ts. Hat tip:
// https://playwright.dev/docs/auth#multiple-signed-in-roles

["candidate", "recruiter", "admin"].forEach((role) => {
  setup(`authenticate as ${role} and save storageState`, async ({ page }) => {
    const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD;
    if (!TEST_USER_PASSWORD) {
      throw new Error(
        "TEST_USER_PASSWORD environment variable is not set. Please set it to the password used by the test users.",
      );
    }
    await page.goto("/signin");
    await page.getByLabel("Email").fill(`${role}@candidate.dk`);
    await page.getByLabel("Password").fill(TEST_USER_PASSWORD);
    await page
      .locator("form")
      .getByRole("button", { name: "Log in", exact: true })
      .click();
    // Wait until the page receives the cookies (i.e. when it has navigated away from the signin page).
    await page.waitForURL((url) => !url.pathname.includes("/signin"), {
      waitUntil: "commit",
    });

    // Save the authenticated state to a file.
    await page
      .context()
      .storageState({ path: `playwright/.auth/${role}.json` });
  });
});
