#!/usr/bin/env node
import http from "node:http";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const QA_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(QA_DIR, "../..");
const QA_SCRIPT = join(ROOT, "scripts/qa.mjs");
const FIXTURES = join(QA_DIR, "fixtures");

const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, "http://127.0.0.1").pathname;
  if (path === "/favicon.ico") { res.writeHead(204); res.end(); return; }
  if (path === "/api/ping") { res.writeHead(200, { "content-type": "application/json" }); res.end('{"ok":true}'); return; }
  if (path === "/api/missing-endpoint") { res.writeHead(404); res.end("not found"); return; }
  if (path === "/redirect-login") { res.writeHead(302, { location: "/clean" }); res.end(); return; }
  if (path === "/clean" || path === "/broken" || path === "/polling") {
    const html = await readFile(join(FIXTURES, `${path.slice(1)}.html`), "utf8");
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }
  res.writeHead(404); res.end("404");
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;
const work = await mkdtemp(join(tmpdir(), "fix-ui-selftest-"));

function runQa(args) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(process.execPath, [QA_SCRIPT, ...args], { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.on("data", (d) => { stdout += d; });
    child.stderr.on("data", (d) => { stderr += d; });
    child.on("error", rejectRun);
    child.on("close", (code) => {
      const parsed = stdout.trim() ? JSON.parse(stdout) : null;
      resolveRun({ code, report: parsed, stderr });
    });
  });
}

try {
  // 1. Clean page passes with --tab-walk and --reflow
  const r1 = await runQa(["--url", `${base}/clean`, "--ready", "main h1", "--out", join(work, "clean"), "--tab-walk", "--reflow"]);
  if (r1.code === 2) {
    console.log("PLAYWRIGHT UNAVAILABLE (exit 2 BLOCKED confirmed):", r1.stderr.trim());
    process.exit(2);
  }
  if (r1.code !== 0 || r1.report.status !== "PASS") throw new Error(`Clean failed: ${JSON.stringify(r1.report)}`);

  // 2. Polling page settles without hanging (no networkidle)
  const r2 = await runQa(["--url", `${base}/polling`, "--ready", "main h1", "--out", join(work, "polling")]);
  if (r2.code !== 0 || r2.report.status !== "PASS") throw new Error(`Polling failed: ${JSON.stringify(r2.report)}`);
  if (!r2.report.observed_api_origins.includes(base)) throw new Error("Expected observed_api_origins to record polling origin");

  // 3. Broken page fails deterministically (console, 404, overflow, duplicate_id, unlabeled_input, unnamed_control)
  const r3 = await runQa(["--url", `${base}/broken`, "--ready", "main h1", "--out", join(work, "broken")]);
  if (r3.code !== 1 || r3.report.status !== "FAIL") throw new Error(`Broken should FAIL: ${JSON.stringify(r3.report)}`);
  const kinds = new Set(r3.report.findings.map((f) => f.kind));
  for (const k of ["console", "response", "overflow", "duplicate_id", "unlabeled_input", "unnamed_control"]) {
    if (!kinds.has(k)) throw new Error(`Missing expected finding kind: ${k}`);
  }
  if (r3.report.advisories.length === 0) throw new Error("Expected mobile small-target ADVISORY");

  // 4. Baseline diff: broken -> broken yields 0 regressions (all pre-existing, exit 0)
  const r4 = await runQa(["--url", `${base}/broken`, "--ready", "main h1", "--out", join(work, "broken2"), "--baseline", join(work, "broken/report.json")]);
  if (r4.code !== 0 || r4.report.counts.regressions !== 0 || r4.report.counts.pre_existing === 0) {
    throw new Error(`Expected pre-existing only: ${JSON.stringify(r4.report.counts)}`);
  }

  // 5. Baseline diff: clean -> broken yields regressions (exit 1)
  const r5 = await runQa(["--url", `${base}/broken`, "--ready", "main h1", "--out", join(work, "reg"), "--baseline", join(work, "clean/report.json")]);
  if (r5.code !== 1 || r5.report.counts.regressions === 0) throw new Error("Expected regressions on clean -> broken");

  // 6. Unexpected redirect fails
  const r6 = await runQa(["--url", `${base}/redirect-login`, "--ready", "main h1", "--out", join(work, "redir")]);
  if (r6.code !== 1 || !r6.report.findings.some((f) => f.kind === "unexpected_redirect")) {
    throw new Error(`Expected unexpected_redirect failure: ${JSON.stringify(r6.report)}`);
  }

  console.log("ALL 6 QA SELF-TESTS PASSED.");
} finally {
  server.close();
  await rm(work, { recursive: true, force: true });
}
