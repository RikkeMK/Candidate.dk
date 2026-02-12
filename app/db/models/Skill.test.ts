import { describe, expect, test, expectTypeOf } from "vitest";
import type { SkillType } from "./Skill.ts";
import { Types } from "mongoose";

describe("RecuiterType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<SkillType>().toHaveProperty("_id");
    expectTypeOf<SkillType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
