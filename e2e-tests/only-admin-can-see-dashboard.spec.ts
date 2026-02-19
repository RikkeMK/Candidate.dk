import { test, expect } from "@playwright/test";

test.describe("candidate", () => {
  test.use({ storageState: "e2e-tests/fixtures/auth/candidate.json" });

  test("should not be able to access the admin dashboard", async ({ page }) => {
    const response = await page.goto("/admin");
    expect(response?.status()).toBe(403);

    await expect(
      page.getByRole("heading", { name: "Admin dashboard" }),
    ).not.toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Forbidden" }),
    ).toBeVisible();
    await expect(
      page.getByText("You must be signed in as an admin to view this page."),
    ).toBeVisible();
  });
});

test.describe("recruiter", () => {
  test.use({ storageState: "e2e-tests/fixtures/auth/recruiter.json" });

  test("should not be able to access the admin dashboard", async ({ page }) => {
    const response = await page.goto("/admin");
    expect(response?.status()).toBe(403);

    await expect(
      page.getByRole("heading", { name: "Admin dashboard" }),
    ).not.toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Forbidden" }),
    ).toBeVisible();
    await expect(
      page.getByText("You must be signed in as an admin to view this page."),
    ).toBeVisible();
  });
});

test.describe("admin", () => {
  test.use({ storageState: "e2e-tests/fixtures/auth/admin.json" });

  test("should be able to access the admin dashboard", async ({ page }) => {
    const response = await page.goto("/admin");
    expect(response?.status()).toBe(200);

    await expect(
      page.getByRole("heading", { name: "Admin dashboard" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Forbidden" }),
    ).not.toBeVisible();
    await expect(
      page.getByText("You must be signed in as an admin to view this page."),
    ).not.toBeVisible();
  });
});
