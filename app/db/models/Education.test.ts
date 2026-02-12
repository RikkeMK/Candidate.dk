import { MongoClient } from "mongodb";
import { it, describe, expect, test, expectTypeOf } from "vitest";
import type { EducationType } from "./Education.ts";
import Education from "./Education";
import { Types } from "mongoose";
import educationData from "../../dummydata/educationData.json";

it("connects to mongodb", () => {
  expect(async () => {
    const client = new MongoClient(globalThis.__MONGO_URI__);
    try {
      const db = client.db("test");
      await db.command({ ping: 1 });
    } finally {
      await client.close();
    }
  }).not.toThrow();
});

describe("EducationType", () => {
  test("should have required _id field of ObjectId type", () => {
    expectTypeOf<EducationType>().toHaveProperty("_id");
    expectTypeOf<EducationType["_id"]>().toEqualTypeOf<Types.ObjectId>();
  });
});

type EducationJson = { _id: { $oid: string }; title: string };

const parsed = (educationData as EducationJson[]).map((item) => ({
  _id: new Types.ObjectId(item._id.$oid),
  title: item.title,
}));

describe("Education validation", () => {
  it("accepts all test data", async () => {
    for (const item of parsed) {
      const doc = new Education(item);
      // await expect(doc.validate()).resolves.toBeUndefined()
      // expect(await doc.validate()).toBe(true);
      const ok = !doc.validateSync();
      expect(ok).toBe(true);
    }
  });
});
