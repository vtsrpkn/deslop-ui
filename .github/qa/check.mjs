#!/usr/bin/env node
import { readFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const MD_FILES = ["README.md", "SKILL.md", "references/behavior.md", "references/visual.md", "references/browser-qa.md"];
const ALL_FILES = [...MD_FILES, "scripts/qa.mjs"];
const errors = [];

for (const rel of ALL_FILES) {
  const full = join(ROOT, rel);
  const text = await readFile(full, "utf8");
  if (/[\u2013\u2014]/.test(text)) errors.push(`${rel}: contains em-dash or en-dash (U+2013/U+2014)`);
  if (/\/Users\/|\/home\/[a-z0-9_-]+|[A-Za-z]:\\/.test(text)) errors.push(`${rel}: contains hardcoded local filesystem path`);
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text)) errors.push(`${rel}: contains email address / PII`);
  if (text.includes("frameworks.md")) errors.push(`${rel}: stale reference to removed frameworks.md`);
}

// Frontmatter and SKILL.md checks
const skill = await readFile(join(ROOT, "SKILL.md"), "utf8");
const fmMatch = skill.match(/^---\n([\s\S]*?)\n---/);
if (!fmMatch) errors.push("SKILL.md: missing YAML frontmatter");
else {
  if (!/^name:\s*fix-ui$/m.test(fmMatch[1])) errors.push("SKILL.md: frontmatter name must be fix-ui");
  const desc = fmMatch[1].match(/^description:\s*(.+)$/m)?.[1] || "";
  if (!desc || desc.length > 1024) errors.push(`SKILL.md: description missing or > 1024 chars (${desc.length})`);
}

for (const ref of ["./references/behavior.md", "./references/visual.md", "./references/browser-qa.md"]) {
  const count = skill.split(ref).length - 1;
  if (count !== 1) errors.push(`SKILL.md: expected exactly 1 link to ${ref}, found ${count}`);
}
if (skill.includes("README.md")) errors.push("SKILL.md: must not link README.md");
if (/https?:\/\//.test(skill)) errors.push("SKILL.md: must not contain external URLs");

// Check relative markdown links across all MD files
for (const rel of MD_FILES) {
  const text = await readFile(join(ROOT, rel), "utf8");
  const dir = dirname(join(ROOT, rel));
  for (const m of text.matchAll(/\[[^\]]+\]\((\.\/[^)#]+|\.\.\/[^)#]+)\)/g)) {
    const target = resolve(dir, m[1]);
    try { await stat(target); } catch { errors.push(`${rel}: broken relative link ${m[1]}`); }
  }
}

// Check 8 external sources preserved in README.md
const readme = await readFile(join(ROOT, "README.md"), "utf8");
for (const src of ["impeccable", "web-interface-guidelines", "uizze.com", "make-interfaces-feel-better", "taste-skill", "emilkowalski/skills", "affectui.com", "gwevans/skills"]) {
  if (!readme.includes(src)) errors.push(`README.md: missing external source attribution (${src})`);
}

// Syntax check scripts/qa.mjs and line budget
const qaLines = (await readFile(join(ROOT, "scripts/qa.mjs"), "utf8")).split("\n").length;
if (qaLines > 300) errors.push(`scripts/qa.mjs: exceeds 300 lines (${qaLines})`);
try {
  execFileSync(process.execPath, ["--check", join(ROOT, "scripts/qa.mjs")], { stdio: "pipe" });
} catch (e) {
  errors.push(`scripts/qa.mjs: syntax check failed: ${e.message}`);
}

// Report metrics
console.log("File metrics:");
for (const rel of ALL_FILES) {
  const text = await readFile(join(ROOT, rel), "utf8");
  const lines = text.split("\n").length;
  const words = text.trim().split(/\s+/).length;
  console.log(`  ${rel.padEnd(26)} ${String(lines).padStart(4)} lines  ${String(words).padStart(5)} words`);
}

if (errors.length > 0) {
  console.error("\nLINT FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("\nSTATIC LINT PASSED.");
