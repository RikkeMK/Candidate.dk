import { describe, expect, test, expectTypeOf } from "vitest";
import type { ContactLogType } from "./ContactLog.ts";
import { Types } from "mongoose";

describe("ContactLogType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<ContactLogType>().toHaveProperty("_id");
    expectTypeOf<ContactLogType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
