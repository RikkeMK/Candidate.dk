import {
  candidateTest,
  recruiterTest,
  adminTest,
  expect,
} from "./fixtures/user";

candidateTest(
  "candidate should not be able to access the admin dashboard",
  async ({ page }) => {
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
  },
);

recruiterTest(
  "recruiter should not be able to access the admin dashboard",
  async ({ page }) => {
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
  },
);

adminTest(
  "admin should be able to access the admin dashboard",
  async ({ page }) => {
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
  },
);

adminTest(
  "admin should be greeted by name on admin dashboard",
  async ({ page, user }) => {
    // Arrange: Temporarily change the admin's first name to test dynamic greeting
    const existingFirstName = user.firstName;
    const newFirstName = "Joe";
    try {
      user.firstName = newFirstName;
      await user.save();

      // Act
      await page.goto("/admin");

      // Assert
      await expect(
        page.getByRole("heading", { name: `Hi ${newFirstName}!` }),
      ).toBeVisible();
    } finally {
      // Cleanup: Restore the original first name to avoid side effects on other tests
      user.firstName = existingFirstName;
      await user.save();
    }
  },
);
