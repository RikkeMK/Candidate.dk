import { test as base, expect } from "@playwright/test";
import mongoose, { type HydratedDocument } from "mongoose";
import User, { type UserType } from "../../app/db/models/User";
import Admin, { type AdminType } from "../../app/db/models/Admin";
import Candidate, { type CandidateType } from "../../app/db/models/Candidate";
import Recruiter, { type RecruiterType } from "../../app/db/models/Recruiter";

export { expect };

// Database connection (once per worker, auto-applied)
// Exported for use in unauthenticated tests that still need DB access
export const dbTest = base.extend<{}, { _db: void }>({
  _db: [
    async ({}, use) => {
      mongoose.set("overwriteModels", true);
      const MONGODB_URL = process.env.MONGODB_URL;
      if (!MONGODB_URL) {
        throw new Error(
          "MONGODB_URL environment variable is not set. Cannot connect to MongoDB for e2e tests.",
        );
      }
      await mongoose.connect(MONGODB_URL);
      await use();
      await mongoose.disconnect();
    },
    { scope: "worker", auto: true },
  ],
});

// Base role test: storageState + user document
type UserFixtures = {
  user: HydratedDocument<UserType>;
};

function createBaseRoleTest(role: "admin" | "candidate" | "recruiter") {
  return dbTest.extend<UserFixtures>({
    storageState: async ({}, use) => {
      await use(`playwright/.auth/${role}.json`);
    },
    user: async ({}, use) => {
      const user = await User.findOne({ email: `${role}@candidate.dk` });
      if (!user) throw new Error(`${role} user not found in database`);
      await use(user);
    },
  });
}

// Role-specific tests — each adds a profile fixture that depends on `user`
export const adminTest = createBaseRoleTest("admin").extend<{
  admin: HydratedDocument<AdminType>;
}>({
  admin: async ({ user }, use) => {
    const admin = await Admin.findOne({ userId: user._id });
    if (!admin) throw new Error("admin profile not found in database");
    await use(admin);
  },
});

export const candidateTest = createBaseRoleTest("candidate").extend<{
  candidate: HydratedDocument<CandidateType>;
}>({
  candidate: async ({ user }, use) => {
    const candidate = await Candidate.findOne({ userId: user._id });
    if (!candidate) throw new Error("candidate profile not found in database");
    await use(candidate);
  },
});

export const recruiterTest = createBaseRoleTest("recruiter").extend<{
  recruiter: HydratedDocument<RecruiterType>;
}>({
  recruiter: async ({ user }, use) => {
    const recruiter = await Recruiter.findOne({ userId: user._id });
    if (!recruiter) throw new Error("recruiter profile not found in database");
    await use(recruiter);
  },
});
