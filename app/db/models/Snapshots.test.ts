import { describe, expect, test, expectTypeOf } from "vitest";
import type { SnapshotType } from "./Snapshots.ts";
import { Types } from "mongoose";

describe("SnapshotsType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<SnapshotType>().toHaveProperty("_id");
    expectTypeOf<SnapshotType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});
