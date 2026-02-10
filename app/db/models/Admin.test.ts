import { describe, expect, test, expectTypeOf } from "vitest";
import type { AdminType } from "./Admin.ts";
import { Types } from "mongoose";

describe("AdminType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<AdminType>().toHaveProperty("_id");
    expectTypeOf<AdminType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });

  test("should have notes field of type string or undefined", () => {
    expectTypeOf<AdminType>().toHaveProperty("notes");
    expectTypeOf<AdminType["notes"]>().toEqualTypeOf<string | undefined>();
  });

  test("should have notes if notes is provided", () => {
    const admin: AdminType = {
      _id: new Types.ObjectId(),
      userId: new Types.ObjectId(),
      permissions: ["read", "write"],
      notes: "This is a note",
    };

    expect(admin.notes).toBe("This is a note");
  });
});
