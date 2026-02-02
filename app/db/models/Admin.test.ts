import { expect, test } from "vitest";
import { AdminType } from "./Admin";

test("Admin model should have correct default values", () => {
  const admin = new Admin();
  expect(admin.role).toBe("admin");
  expect(admin.isActive).toBe(true);
});
