import { describe, expect, test, expectTypeOf } from "vitest";
import type { PersonalCompetenceType } from "./PersonalCompetences.ts";
import { Types } from "mongoose";

describe("PersonalCompetenceType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<PersonalCompetenceType>().toHaveProperty("_id");
    expectTypeOf<
      PersonalCompetenceType["_id"]
    >().toEqualTypeOf<Types.ObjectId>();
  });
});
