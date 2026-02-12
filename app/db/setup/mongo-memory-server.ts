import { afterAll, beforeAll } from "vitest";
import { setup as setupMongoMemory, teardown } from "vitest-mongodb";

declare global {
  // eslint-disable-next-line no-var
  var __MONGO_URI__: string | undefined;
}

const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

beforeAll(async () => {
  if (mongoUri) {
    globalThis.__MONGO_URI__ = mongoUri;
    return;
  }

  await setupMongoMemory();
});

afterAll(async () => {
  if (mongoUri) return;
  await teardown();
});
