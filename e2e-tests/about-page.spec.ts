import { test, expect } from "@playwright/test";

test("can view About page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "About" }).first().click();
  await expect(
    page.getByRole("heading", { name: "About Candidate.dk" }),
  ).toBeVisible();
  await expect(page.getByRole("main")).toContainText(
    "Welcome to our collaborative platform",
  );
});
