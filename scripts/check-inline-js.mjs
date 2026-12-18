import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";

const ignored = new Set([".git", "node_modules", ".wrangler"]);
const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) htmlFiles.push(full);
  }
}
walk(".");
let checked = 0;
const failures = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let match, index = 0;
  while ((match = re.exec(html))) {
    if (/\bsrc\s*=/.test(match[1])) continue;
    // JSON-LD is structured data, not executable JavaScript.
    if (/\btype\s*=\s*["\']application\/ld\+json["\']/i.test(match[1])) continue;
    const code = match[2].trim();
    if (!code) continue;
    checked++;
    const tmp = path.join(os.tmpdir(), `ms-inline-${process.pid}-${checked}.js`);
    fs.writeFileSync(tmp, code);
    const result = spawnSync(process.execPath, ["--check", tmp], { encoding: "utf8" });
    fs.rmSync(tmp, { force: true });
    if (result.status !== 0) failures.push(`${file} inline script #${++index}:\n${result.stderr}`);
  }
}
console.log(`Checked ${checked} inline JavaScript blocks across ${htmlFiles.length} HTML files.`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

const apiBase = "https://sjp-website-api.shahjalalpramanik-bpl.workers.dev";
for (const [label, params] of [
  ["global search", new URLSearchParams({ q: "paracetamol", limit: "5" })],
  ["medicine search", new URLSearchParams({ q: "paracetamol", type: "medicine", limit: "5" })],
]) {
  const url = apiBase + "/health-platform/search?" + params.toString();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), cache: "no-store" });
    const payload = await response.json();
    if (!response.ok || payload.ok !== true || !Array.isArray(payload.results) || payload.results.length === 0) {
      throw new Error(`HTTP ${response.status}; API ok=${payload.ok}; results=${payload.results?.length ?? "invalid"}`);
    }
    console.log(`PASS: ${label} returned ${payload.results.length} results.`);
  } catch (error) {
    failures.push(`API smoke test failed for ${label}: ${error.message}`);
  }
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
