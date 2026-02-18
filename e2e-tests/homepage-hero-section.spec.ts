import { test, expect } from "@playwright/test";

test("homepage hero section", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome to" })).toBeVisible();
  await expect(
    page.getByRole("main").getByRole("img", { name: "Candidate Logo" }),
  ).toBeVisible();
  await expect(page.getByText("Candidate is your shortcut to")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sign up and discover" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Already have an account? Sign in" }),
  ).toBeVisible();
});
