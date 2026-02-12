import { describe, expect, test, expectTypeOf } from "vitest";
import type { TrackingInfoType } from "./TrackingInfo.ts";
import { Types } from "mongoose";

describe("TrackingInfoType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<TrackingInfoType>().toHaveProperty("_id");
    expectTypeOf<TrackingInfoType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
