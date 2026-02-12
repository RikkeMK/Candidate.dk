import { describe, expect, test, expectTypeOf } from "vitest";
import type { ProfileHideReasonLogType } from "./ProfileHideReasonLog.js";
import { Types } from "mongoose";

describe("ProfileHideReasonLogType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<ProfileHideReasonLogType>().toHaveProperty("_id");
    expectTypeOf<
      ProfileHideReasonLogType["_id"]
    >().toEqualTypeOf<Types.ObjectId>();
  });
});
