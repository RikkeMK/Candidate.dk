import { describe, expect, test, expectTypeOf } from "vitest";
import type { RecruiterType } from "./Recruiter.ts";
import { Types } from "mongoose";

describe("RecuiterType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<RecruiterType>().toHaveProperty("_id");
    expectTypeOf<RecruiterType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
