import { describe, expect, test, expectTypeOf } from "vitest";
import type { AdminType } from "./Admin";
import { Types } from "mongoose";

describe("AdminType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<AdminType>().toHaveProperty("_id");
    expectTypeOf<AdminType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
