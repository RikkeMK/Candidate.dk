import { describe, expect, test, expectTypeOf } from "vitest";
import type { PromptType } from "./Prompt.js";
import { Types } from "mongoose";

describe("PromptType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<PromptType>().toHaveProperty("_id");
    expectTypeOf<PromptType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
