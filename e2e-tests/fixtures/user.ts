import { test as base, expect } from "@playwright/test";
import mongoose, { type HydratedDocument } from "mongoose";
import User, { type UserType } from "../../app/db/models/User";

export { expect, User };

// Database connection (once per worker, auto-applied)
const dbTest = base.extend<{}, { _db: void }>({
  _db: [
    async ({}, use) => {
      mongoose.set("overwriteModels", true);
      await mongoose.connect(process.env.MONGODB_URL!);
      await use();
      await mongoose.disconnect();
    },
    { scope: "worker", auto: true },
  ],
});

// Role-specific test functions
type UserFixtures = {
  user: HydratedDocument<UserType>;
};

function createRoleTest(role: "admin" | "candidate" | "recruiter") {
  return dbTest.extend<UserFixtures>({
    storageState: async ({}, use) => {
      await use(`e2e-tests/fixtures/auth/${role}.json`);
    },
    user: async ({}, use) => {
      const user = await User.findOne({ email: `${role}@candidate.dk` });
      if (!user) throw new Error(`${role} user not found in database`);
      await use(user);
    },
  });
}

export const adminTest = createRoleTest("admin");
export const candidateTest = createRoleTest("candidate");
export const recruiterTest = createRoleTest("recruiter");
