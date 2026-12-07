import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    // The Playwright tests in e2e/ also end with .spec.ts, but run with pnpm e2e.
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
