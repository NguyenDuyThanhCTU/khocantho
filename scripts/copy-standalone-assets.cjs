const { cpSync, existsSync } = require("node:fs");
const { join } = require("node:path");

const root = join(__dirname, "..");
const next = join(root, ".next");
const standalone = join(next, "standalone");

if (!existsSync(join(standalone, "server.js"))) {
  throw new Error("Next.js did not produce .next/standalone/server.js.");
}

cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
cpSync(join(next, "static"), join(standalone, ".next", "static"), { recursive: true });
console.log("Copied public and .next/static into .next/standalone.");
