import { describe, expect, test, expectTypeOf } from "vitest";
import type { ProgramType } from "./Program.js";
import { Types } from "mongoose";

describe("ProgramType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<ProgramType>().toHaveProperty("_id");
    expectTypeOf<ProgramType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
