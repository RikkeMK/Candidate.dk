import { adminTest, expect } from "./fixtures/user";

adminTest(
  "admin dashboard supports basic tab navigation and date preset flow",
  async ({ page }) => {
    // Open the admin dashboard and make sure the page responds successfully.
    const response = await page.goto("/admin");
    expect(response?.status()).toBe(200);

    // Basic page smoke check: the main heading should be visible.
    await expect(
      page.getByRole("heading", { name: "Admin dashboard" }),
    ).toBeVisible();

    const overviewTab = page.getByRole("tab", { name: "Overview" });
    const candidatesTab = page.getByRole("tab", { name: "Candidates" });
    const recruitersTab = page.getByRole("tab", { name: "Recruiters" });

    await expect(overviewTab).toBeVisible();
    await expect(candidatesTab).toBeVisible();
    await expect(recruitersTab).toBeVisible();

    // Switch tabs to confirm the tab UI still works.
    await candidatesTab.click();
    await expect(candidatesTab).toHaveAttribute("aria-selected", "true");

    await recruitersTab.click();
    await expect(recruitersTab).toHaveAttribute("aria-selected", "true");

    // Go back to the default tab before testing the date range behavior.
    await overviewTab.click();
    await expect(overviewTab).toHaveAttribute("aria-selected", "true");

    // Save the current URL so we can verify the preset actually changes it.
    const beforeUrl = new URL(page.url());

    // Pick a non-default preset to force a real URL update.
    await page.locator("#date-range").click();
    await page.getByRole("button", { name: "1 month" }).click();

    // Wait for the URL update, then verify the expected query params exist.
    await expect(page).toHaveURL(/from=.*to=/);

    const afterUrl = new URL(page.url());
    expect(afterUrl.searchParams.get("from")).toBeTruthy();
    expect(afterUrl.searchParams.get("to")).toBeTruthy();
    expect(afterUrl.search).not.toBe(beforeUrl.search);

    // Reload to make sure the dashboard still works with the selected range in the URL.
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Admin dashboard" }),
    ).toBeVisible();

    // Confirm the tab UI still works after reload too.
    await candidatesTab.click();
    await expect(candidatesTab).toHaveAttribute("aria-selected", "true");
  },
);
