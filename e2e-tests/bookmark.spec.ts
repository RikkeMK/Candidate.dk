import { test, expect } from "@playwright/test";

test("test", async ({ page }) => {
  // arrange
  await page.goto("/");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/signin/);
  await page.getByLabel("Email").fill("kaladin123@gmail.com");
  await page.getByLabel("Password").fill("Kaladin123");
  await page.getByRole("button", { name: "Log in" }).click();

  // act
  await page.getByRole("button", { name: "Bookmark Test" }).click();

  // assert
  await expect(
    page.locator("div").filter({ hasText: "Web DevelopmentTest30%" }).nth(3),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Bookmark candidate" }),
  ).toBeChecked();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Added Test to bookmarks!" }),
  ).toBeVisible();
});
