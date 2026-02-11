import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    projects: [
      {
        extends: true,
        test: {
          include: [
            "app/db/**/*.test.{ts,tsx}",
            "app/services/**/*.test.{ts,tsx}",
            "app/utils/**/*.test.{ts,tsx}",
            "app/lib/**/*.test.{ts,tsx}",
          ],
          name: "node",
          environment: "node",
        },
      },
      {
        extends: true,
        test: {
          include: ["app/components/**/*.test.{ts,tsx}"],
          name: "browser",
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
