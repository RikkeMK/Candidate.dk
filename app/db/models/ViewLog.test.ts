import { describe, expect, test, expectTypeOf } from "vitest";
import type { ViewLogType } from "./ViewLog.ts";
import { Types } from "mongoose";

describe("ViewLogType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<ViewLogType>().toHaveProperty("_id");
    expectTypeOf<ViewLogType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
