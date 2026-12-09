import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const app = resolve(root, "../../apps/nextjs");
const profile = process.argv[2];
const workerNames = new Map([
  ["primary", "sortey-app"],
  ["one-box", "trip-onebox"],
  ["beta", "trip-beta"],
]);
const workerName = workerNames.get(profile);
if (!workerName) {
  throw new Error("Expected primary, one-box, or beta");
}
const buildManifest = join(app, ".wrangler/deploy/config.json");
const { configPath } = JSON.parse(readFileSync(buildManifest, "utf8"));
const builtConfig = resolve(dirname(buildManifest), configPath);
const config = JSON.parse(readFileSync(builtConfig, "utf8"));
if (
  config.name !== "sortey-app" ||
  !config.no_bundle ||
  !config.assets?.directory
) {
  throw new Error(
    "Expected the built Trip Vinext Worker and its static assets",
  );
}

const relativeToUpload = (path) =>
  relative(root, resolve(dirname(builtConfig), path));
config.main = relativeToUpload(config.main);
config.assets.directory = relativeToUpload(config.assets.directory);
config.workers_dev = true;
config.preview_urls = true;
config.name = workerName;
// ForgeGraph's traffic router owns sortey.app.
delete config.routes;
config.d1_databases = [
  {
    binding: "DB",
    database_name: profile === "beta" ? "fg-trip-beta" : "fg-trip-production",
    database_id:
      profile === "beta"
        ? "d133795d-334b-4777-b064-1d21578d3bda"
        : "4607f955-50ac-436b-82b0-cd3c792a4302",
  },
];
for (const key of [
  "configPath",
  "userConfigPath",
  "definedEnvironments",
  "targetEnvironment",
  "topLevelName",
  "dev",
  "legacy_env",
]) {
  delete config[key];
}
if (Object.keys(config.cloudchamber ?? {}).length === 0)
  delete config.cloudchamber;
if (config.unsafe_hello_world?.length === 0) delete config.unsafe_hello_world;

const scratch = mkdtempSync(join(tmpdir(), "trip-cf-migrate-"));
try {
  symlinkSync(
    join(root, "node_modules"),
    join(scratch, "node_modules"),
    "junction",
  );
  copyFileSync(join(root, "package.json"), join(scratch, "package.json"));
  writeFileSync(join(scratch, "wrangler.json"), JSON.stringify(config));
  execFileSync(join(root, "node_modules/.bin/cf"), ["migrate"], {
    cwd: scratch,
    stdio: "inherit",
  });
  const generated = join(root, ".generated");
  mkdirSync(generated, { recursive: true });
  copyFileSync(
    join(scratch, "cloudflare.config.ts"),
    join(generated, "cloudflare.config.ts"),
  );
} finally {
  rmSync(scratch, { force: true, recursive: true });
}
