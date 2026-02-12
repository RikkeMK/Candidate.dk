import { describe, expect, test, expectTypeOf } from "vitest";
import type { TagType } from "./Tag.ts";
import { Types } from "mongoose";

describe("TagType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<TagType>().toHaveProperty("_id");
    expectTypeOf<TagType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
