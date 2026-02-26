import { dbTest, expect } from "./fixtures/user";
import User from "../app/db/models/User";
import Candidate from "../app/db/models/Candidate";

// Test constants
const TEST_SKILL_COUNT = 5;

dbTest.describe("candidate onboarding flow", () => {
  let createdEmail: string | null = null;

  dbTest.afterEach(async () => {
    if (!createdEmail) return;
    const user = await User.findOneAndDelete({ email: createdEmail });
    if (user) {
      await Candidate.deleteOne({ userId: user._id });
    }
    createdEmail = null;
  });

  dbTest(
    "signs up, completes onboarding, and is cleaned up",
    async ({ page }) => {
      // Generate unique test email using timestamp and configurable domain from .env
      const timestamp = Date.now();
      const testEmailDomain = process.env.TEST_EMAIL_DOMAIN || "example.com";
      const email = `candidate+${timestamp}@${testEmailDomain}`;
      // Store email for cleanup in afterEach hook
      createdEmail = email;
      // Load test password from environment variable (required, no fallback)
      const password = process.env.TEST_CANDIDATE_PASSWORD!;

      await page.goto("/");

      await expect(
        page.getByRole("heading", { name: /Welcome to/i }),
      ).toBeVisible();

      const signUpButton = page.getByRole("link", { name: /sign up/i }).first();
      await signUpButton.click();

      await expect(page).toHaveURL(/\/signup$/);

      await page.getByRole("button", { name: /candidate/i }).click();

      await page.getByRole("textbox", { name: /first name/i }).fill("Sly");
      await page.getByRole("textbox", { name: /last name/i }).fill("Cooper");
      await page.getByRole("textbox", { name: /email/i }).fill(email);
      await page.getByPlaceholder(/type your password here/i).fill(password);
      await page.getByPlaceholder(/confirm your password/i).fill(password);

      await page
        .getByRole("main")
        .getByRole("button", { name: "Sign up", exact: true })
        .click();

      // Wait for either redirect or error message
      const errorLocator = page
        .locator('[role="alert"], .error-message')
        .or(page.getByText(/error/i));

      const signInUrl = page.waitForURL(/\/signin$/, { timeout: 5000 });

      try {
        await signInUrl;
      } catch {
        // Check if error message appeared instead
        const errorVisible = await errorLocator.isVisible().catch(() => false);
        if (errorVisible) {
          const errorText = await errorLocator.textContent();
          throw new Error(`Signup failed with error: ${errorText}`);
        }
        throw new Error("Signup did not redirect and no error was shown");
      }

      await expect(page).toHaveURL(/\/signin$/);

      await page.getByLabel(/email/i).fill(email);
      await page.getByLabel(/password/i).fill(password);
      await page
        .locator("form")
        .getByRole("button", { name: "Log in", exact: true })
        .click();

      // ...existing code...
      await expect(page).toHaveURL(/\/candidate\/info|\/onboarding/i);

      // Try combobox role (if it's a Select component)
      await page.getByRole("combobox").first().click();
      await page.getByRole("option").first().click();

      const skillOptions = page.locator("span[role='button']").filter({
        hasText: /.+/i,
      });
      const skillCount = await skillOptions.count();
      for (let i = 0; i < Math.min(TEST_SKILL_COUNT, skillCount); i += 1) {
        await skillOptions.nth(i).click();
      }

      await page.getByRole("button", { name: /continue/i }).click();

      await expect(page).toHaveURL("/");

      const videoModal = page.getByRole("dialog");
      await expect(videoModal).toBeVisible();

      // Attempt to close modal - try close button first, then fallback to X button
      try {
        await videoModal
          .getByRole("button", { name: /close/i })
          .first()
          .click({ timeout: 2000 });
      } catch {
        // Fallback to X button if close button not found
        await videoModal.getByRole("button", { name: /x/i }).click();
      }

      await expect(videoModal).toBeHidden();
    },
  );
});
