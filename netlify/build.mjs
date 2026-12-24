// Copies the site into dist/, which is what Netlify publishes. Everything in
// the repo root is copied except the entries below and anything starting with
// a dot, so the code in netlify/ and the package files are never served.
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = `${root}dist`;
const NOT_PUBLISHED = new Set([
  "dist",
  "netlify",
  "netlify.toml",
  "node_modules",
  "package.json",
  "package-lock.json",
]);

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
let copied = 0;
for (const name of readdirSync(root)) {
  if (name.startsWith(".") || NOT_PUBLISHED.has(name)) continue;
  cpSync(`${root}${name}`, `${out}/${name}`, { recursive: true });
  copied++;
}
console.log(`Copied ${copied} top-level entries to dist/`);
