import { describe, expect, test, expectTypeOf } from "vitest";
import type { LanguageType } from "./Language.ts";
import { Types } from "mongoose";

describe("LanguageType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<LanguageType>().toHaveProperty("_id");
    expectTypeOf<LanguageType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
