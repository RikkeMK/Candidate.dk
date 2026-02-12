import { describe, expect, test, expectTypeOf } from "vitest";
import type { UserType } from "./User.ts";
import { Types } from "mongoose";

describe("UserType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<UserType>().toHaveProperty("_id");
    expectTypeOf<UserType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
