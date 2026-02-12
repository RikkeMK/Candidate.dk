import { describe, expect, test, expectTypeOf } from "vitest";
import type { ResetTokenType } from "./ResetToken.ts";
import { Types } from "mongoose";

describe("RecuiterType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<ResetTokenType>().toHaveProperty("_id");
    expectTypeOf<ResetTokenType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
