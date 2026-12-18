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
  const re = /<script\\b([^>]*)>([\\s\\S]*?)<\\/script\\s*>/gi;
  let match, index = 0;
  while ((match = re.exec(html))) {
    if (/\\bsrc\\s*=/.test(match[1])) continue;
    const code = match[2].trim();
    if (!code) continue;
    checked++;
    const tmp = path.join(os.tmpdir(), `ms-inline-${process.pid}-${checked}.js`);
    fs.writeFileSync(tmp, code);
    const result = spawnSync(process.execPath, ["--check", tmp], { encoding: "utf8" });
    fs.rmSync(tmp, { force: true });
    if (result.status !== 0) failures.push(`${file} inline script #${++index}:\\n${result.stderr}`);
  }
}
console.log(`Checked ${checked} inline JavaScript blocks across ${htmlFiles.length} HTML files.`);
if (failures.length) {
  console.error(failures.join("\\n"));
  process.exit(1);
}
