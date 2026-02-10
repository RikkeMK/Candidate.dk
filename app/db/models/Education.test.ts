import { describe, expect, test, expectTypeOf } from "vitest";
import type { EducationType } from "./Education.ts";
import { Types } from "mongoose";

describe("EducationType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<EducationType>().toHaveProperty("_id");
    expectTypeOf<EducationType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
