import { defineWranglerConfig } from "wrangler/experimental-config";

export default defineWranglerConfig({
  noBundle: true,
  baseDir: "../../apps/nextjs/dist/server",
  findAdditionalModules: true,
  rules: [{ type: "ESModule", globs: ["**/*.js", "**/*.mjs"] }],
  assetsDirectory: "../../apps/nextjs/dist/client",
});
