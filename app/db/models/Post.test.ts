import { describe, expect, test, expectTypeOf } from "vitest";
import type { PostType } from "./Post.js";
import { Types } from "mongoose";

describe("PostType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<PostType>().toHaveProperty("_id");
    expectTypeOf<PostType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
