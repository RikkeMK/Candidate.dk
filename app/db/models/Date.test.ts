import { describe, expect, test, expectTypeOf } from "vitest";
import type { DateType } from "./Date.ts";
import { Types } from "mongoose";

describe("DateType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<DateType>().toHaveProperty("_id");
    expectTypeOf<DateType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
