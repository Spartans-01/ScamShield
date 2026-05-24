import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/__integration__/**/*.test.ts"],
    testTimeout: 10000,
    // Do not fail the run when the backend is down — individual tests
    // return early (skip) when their `beforeAll` probe reports false.
  },
});
