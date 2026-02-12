import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    setupFiles: ["./app/db/setup/mongo-memory-server.ts"],
  },
});