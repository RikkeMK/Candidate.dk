import { describe, expect, test, expectTypeOf } from "vitest";
import type { SearchLogType } from "./SearchLog.ts";
import { Types } from "mongoose";

describe("RecuiterType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<SearchLogType>().toHaveProperty("_id");
    expectTypeOf<SearchLogType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
