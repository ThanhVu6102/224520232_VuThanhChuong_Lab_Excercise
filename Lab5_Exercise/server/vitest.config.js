import { defineConfig } from "vitest/config";
// Own config so vitest does not inherit the client's jsdom setup from ../vite.config.js
export default defineConfig({
  test: { environment: "node", include: ["**/*.test.js"], testTimeout: 30000 },
});
