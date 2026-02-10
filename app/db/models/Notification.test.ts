import { describe, expect, test, expectTypeOf } from "vitest";
import type { NotificationType } from "./Notification.ts";
import { Types } from "mongoose";

describe("NotificationType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<NotificationType>().toHaveProperty("_id");
    expectTypeOf<NotificationType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
