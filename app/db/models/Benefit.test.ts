import { describe, expect, test, expectTypeOf } from "vitest";
import type { BenefitType } from "./Benefit.ts";
import { Types } from "mongoose";

describe("Benefit", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<BenefitType>().toHaveProperty("_id");
    expectTypeOf<BenefitType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
