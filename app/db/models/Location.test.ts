import { describe, expect, test, expectTypeOf } from "vitest";
import type { LocationType } from "./Location.ts";
import { Types } from "mongoose";

describe("LocationType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<LocationType>().toHaveProperty("_id");
    expectTypeOf<LocationType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
