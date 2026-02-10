import { describe, expect, test, expectTypeOf } from "vitest";
import type { CandidateType } from "./Candidate.ts";
import { Types } from "mongoose";

describe("CandidateType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<CandidateType>().toHaveProperty("_id");
    expectTypeOf<CandidateType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
