import { describe, expect, test, expectTypeOf } from "vitest";
import type { PushSubscriptionType } from "./PushSubscription.js";
import { Types } from "mongoose";

describe("PushSubscriptionType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<PushSubscriptionType>().toHaveProperty("_id");
    expectTypeOf<PushSubscriptionType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
