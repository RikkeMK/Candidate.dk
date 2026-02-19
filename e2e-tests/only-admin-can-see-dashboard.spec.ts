import { test, expect } from "@playwright/test";
import mongoose from "mongoose";
import User from "../app/db/models/User";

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

  // This is needed to connect to the database and fetch the admin user's name for the greeting test.
  test.beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URL!);
  });

  // Disconnect from the database after all tests in this describe block have run.
  test.afterAll(async () => {
    await mongoose.disconnect();
  });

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

  test("should be greeted by name on admin dashboard", async ({ page }) => {
    // Arrange
    const adminUser = await User.findOne({ email: "admin@candidate.dk" });
    if (!adminUser) {
      throw new Error("Admin user not found in the database");
    }
    const existingFirstName = adminUser?.firstName;
    const newFirstName = "Joe";
    adminUser.firstName = newFirstName;
    await adminUser.save();

    // Act
    await page.goto("/admin");
    // Assert
    await expect(
      page.getByRole("heading", { name: `Hi ${newFirstName}!` }),
    ).toBeVisible();

    // Cleanup: Restore the original first name to avoid side effects on other tests
    adminUser.firstName = existingFirstName;
    await adminUser.save();
  });
});
