#!/usr/bin/env node
import { mkdtemp, readFile, mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const DEFAULT_READY = 'main, [role="main"], #root > *, #app > *, body > *';
const VIEWPORTS = {
  desktop: { viewport: { width: 1280, height: 840 } },
  mobile: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
  reflow: { viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true },
};
const BOOL_FLAGS = { "--tab-walk": "tabWalk", "--reflow": "reflow", "--no-mobile": "noMobile", "--full-page": "fullPage", "--allow-redirect": "allowRedirect" };
const VAL_FLAGS = { "--url": "url", "--ready": "ready", "--out": "out", "--baseline": "baseline", "--storage-state": "storageState", "--color-scheme": "colorScheme" };

function parseArgs(argv) {
  const opts = { firstParty: [], tabWalk: false, reflow: false, noMobile: false, fullPage: false, allowRedirect: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") { opts.help = true; continue; }
    if (BOOL_FLAGS[a]) { opts[BOOL_FLAGS[a]] = true; continue; }
    const val = argv[++i];
    if (!val) throw new Error(`Missing value for ${a}`);
    if (a === "--first-party") opts.firstParty.push(new URL(val).origin);
    else if (VAL_FLAGS[a]) opts[VAL_FLAGS[a]] = val;
    else throw new Error(`Unknown flag: ${a}`);
  }
  return opts;
}

function resolveOptional(names) {
  const bases = [join(process.cwd(), "package.json")];
  if (process.env.FIX_UI_QA_MODULES) {
    const dir = resolve(process.env.FIX_UI_QA_MODULES);
    bases.push(join(dir, "package.json"), join(dir, "node_modules", "package.json"));
  }
  bases.push(import.meta.url);
  for (const base of bases) {
    let req;
    try { req = createRequire(base); } catch { continue; }
    for (const name of names) {
      try { return { name, mod: req(name) }; } catch {}
    }
  }
  return null;
}

const isLocalHost = (host) => {
  const h = host.toLowerCase();
  return ["localhost", "127.0.0.1", "::1", "[::1]", "0.0.0.0"].includes(h)
    || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".test");
};

const isFirstParty = (urlStr, pageOrigin, extraOrigins) => {
  let u;
  try { u = new URL(urlStr); } catch { return false; }
  return (u.protocol === "http:" || u.protocol === "https:")
    && (u.origin === pageOrigin || extraOrigins.has(u.origin) || isLocalHost(u.hostname));
};

const normalizeText = (text) => String(text)
  .replace(/:\d+:\d+/g, ":L:C").replace(/:\d+(?=\/|$|\s)/g, ":PORT")
  .replace(/([.-])[a-f0-9]{6,}\.(js|mjs|css|png|jpg|svg|woff2?)/gi, "$1HASH.$2")
  .replace(/\?[^\s)]+/g, "").trim();

const findingKey = (f) => `${f.viewport}|${f.kind}|${normalizeText(f.detail)}`;

async function runDomChecks(page) {
  return page.evaluate(() => {
    const isVisible = (el) => {
      const s = getComputedStyle(el);
      if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const root = document.documentElement;
    const overflowPx = Math.max(0, Math.round(root.scrollWidth - root.clientWidth));
    const overflowEls = [];
    if (overflowPx > 0) {
      for (const el of document.querySelectorAll("body *")) {
        if (isVisible(el) && el.getBoundingClientRect().right > root.clientWidth + 1) {
          overflowEls.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}`);
          if (overflowEls.length >= 5) break;
        }
      }
    }
    const idCounts = new Map();
    for (const el of document.querySelectorAll("[id]")) {
      const id = el.getAttribute("id");
      if (id) idCounts.set(id, (idCounts.get(id) || 0) + 1);
    }
    const duplicateIds = [...idCounts.entries()].filter(([, c]) => c > 1).map(([id]) => id).slice(0, 10);
    const hasName = (el) => Boolean(
      el.getAttribute("aria-label")?.trim()
      || el.getAttribute("aria-labelledby")?.split(/\s+/).some((id) => document.getElementById(id)?.textContent?.trim())
      || el.getAttribute("title")?.trim() || (el.textContent || "").trim() || el.querySelector("img[alt]:not([alt=''])")
    );
    const unlabeledInputs = [], unnamedControls = [], smallTargets = [];
    for (const el of document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]), textarea, select')) {
      if (!isVisible(el)) continue;
      const labeled = el.closest("label")?.textContent?.trim()
        || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent?.trim())
        || el.getAttribute("aria-label")?.trim() || el.getAttribute("aria-labelledby")?.trim();
      if (!labeled) unlabeledInputs.push(`${el.tagName.toLowerCase()}[name="${el.getAttribute("name") || ""}"]`);
    }
    for (const el of document.querySelectorAll('button, a[href], [role="button"]')) {
      if (isVisible(el) && !hasName(el)) unnamedControls.push(`${el.tagName.toLowerCase()}${el.className ? "." + String(el.className).trim().split(/\s+/)[0] : ""}`);
    }
    const missingAlt = [...document.querySelectorAll("img:not([alt])")].filter(isVisible).length;
    for (const el of document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, [role="button"]')) {
      if (!isVisible(el) || (el.tagName === "A" && el.closest("p, li, dd"))) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 24) { smallTargets.push(`${el.tagName.toLowerCase()}(${Math.round(r.width)}x${Math.round(r.height)})`); if (smallTargets.length >= 8) break; }
    }
    return { overflowPx, overflowEls, duplicateIds, unlabeledInputs: unlabeledInputs.slice(0, 8), unnamedControls: unnamedControls.slice(0, 8), missingAlt, smallTargets };
  });
}

async function runTabWalk(page) {
  const stops = [];
  let droppedToBody = false, noOutlineCount = 0;
  const readActive = () => page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body || el === document.documentElement) return { tag: "BODY", id: "", styled: false };
    const st = getComputedStyle(el);
    return { tag: el.tagName, id: `${el.tagName}#${el.id || ""}:${(el.textContent || "").trim().slice(0, 20)}`, styled: (st.outlineStyle !== "none" && parseFloat(st.outlineWidth) > 0) || st.boxShadow !== "none" };
  });
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const info = await readActive();
    if (info.tag === "BODY") {
      if (stops.length === 0) break;
      await page.keyboard.press("Tab");
      const next = await readActive();
      if (next.tag !== "BODY" && next.id === stops[0]) break; // Normal end-of-document wrap
      droppedToBody = true;
      break;
    }
    stops.push(info.id);
    if (!info.styled) noOutlineCount++;
    if (stops.length >= 6 && new Set(stops.slice(-6)).size === 1) return { stops: stops.length, droppedToBody, trappedAt: info.id, noOutlineCount };
  }
  return { stops: stops.length, droppedToBody, trappedAt: null, noOutlineCount };
}

async function main() {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (e) { console.error(JSON.stringify({ status: "BLOCKED", error: e.message })); process.exit(2); }
  if (opts.help || !opts.url) {
    console.error("Usage: node scripts/qa.mjs --url <url> [--ready <sel>] [--out <dir>] [--baseline <file>] [--first-party <origin>] [--storage-state <file>] [--tab-walk] [--reflow] [--no-mobile] [--full-page] [--color-scheme light|dark] [--allow-redirect]");
    process.exit(opts.help ? 0 : 2);
  }
  const pw = resolveOptional(["playwright", "@playwright/test", "playwright-core"]);
  if (!pw?.mod?.chromium) {
    console.error(JSON.stringify({ status: "BLOCKED", reason: "Playwright not found in project or FIX_UI_QA_MODULES.", hint: "mkdir -p /tmp/fix-ui-qa && npm --prefix /tmp/fix-ui-qa install --no-save playwright && npx --prefix /tmp/fix-ui-qa playwright install chromium && FIX_UI_QA_MODULES=/tmp/fix-ui-qa/node_modules node scripts/qa.mjs ..." }, null, 2));
    process.exit(2);
  }
  const axe = resolveOptional(["axe-core"]);
  const outDir = opts.out ? resolve(opts.out) : await mkdtemp(join(tmpdir(), "fix-ui-qa-"));
  await mkdir(outDir, { recursive: true });

  const requestedUrl = new URL(opts.url), pageOrigin = requestedUrl.origin, extraOrigins = new Set(opts.firstParty);
  const viewNames = ["desktop", ...(opts.noMobile ? [] : ["mobile"]), ...(opts.reflow ? ["reflow"] : [])];
  const findings = [], advisories = [], thirdPartyErrors = [], notes = [], observedApiOrigins = new Set(), screenshots = {}, finalUrls = {};

  const browser = await pw.mod.chromium.launch();
  try {
    for (const vName of viewNames) {
      const context = await browser.newContext({ ...VIEWPORTS[vName], ...(opts.storageState ? { storageState: opts.storageState } : {}), ...(opts.colorScheme ? { colorScheme: opts.colorScheme } : {}) });
      const attach = (p) => {
        p.on("console", (m) => m.type() === "error" && findings.push({ viewport: vName, kind: "console", detail: m.text() }));
        p.on("pageerror", (e) => findings.push({ viewport: vName, kind: "pageerror", detail: e.message || String(e) }));
        p.on("request", (req) => { if (req.resourceType() === "fetch" || req.resourceType() === "xhr") { try { observedApiOrigins.add(new URL(req.url()).origin); } catch {} } });
        p.on("response", (res) => {
          if (res.status() < 400) return;
          const u = new URL(res.url()), first = isFirstParty(res.url(), pageOrigin, extraOrigins);
          (first ? findings : thirdPartyErrors).push({ viewport: vName, kind: first ? "response" : "third_party_response", detail: `${res.status()} ${res.request().method()} ${u.origin}${u.pathname}` });
        });
        p.on("requestfailed", (req) => {
          const errText = req.failure()?.errorText || "unknown";
          if (errText.includes("ERR_ABORTED")) return;
          const first = isFirstParty(req.url(), pageOrigin, extraOrigins);
          (first ? findings : thirdPartyErrors).push({ viewport: vName, kind: first ? "requestfailed" : "third_party_requestfailed", detail: `${errText} ${req.url()}` });
        });
      };
      context.on("page", attach);
      const page = await context.newPage();
      attach(page);

      try {
        await page.goto(opts.url, { waitUntil: "domcontentloaded", timeout: 15000 });
        await page.locator(opts.ready || DEFAULT_READY).first().waitFor({ state: "visible", timeout: 10000 });
        const fontState = await Promise.race([
          page.evaluate(() => (document.fonts ? document.fonts.ready.then(() => "ready") : "none")),
          new Promise((r) => setTimeout(() => r("timeout"), 3000)),
        ]);
        if (fontState === "timeout") notes.push(`${vName}: document.fonts.ready timed out after 3000ms`);
        await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]'), null, { timeout: 5000 }).catch(() => notes.push(`${vName}: [aria-busy="true"] remained after 5000ms`));

        finalUrls[vName] = page.url();
        const landed = new URL(finalUrls[vName]);
        if (!opts.allowRedirect && (landed.origin !== requestedUrl.origin || landed.pathname !== requestedUrl.pathname)) {
          findings.push({ viewport: vName, kind: "unexpected_redirect", detail: `${requestedUrl.pathname} -> ${landed.origin}${landed.pathname}` });
        }

        const dom = await runDomChecks(page);
        if (dom.overflowPx > 0) findings.push({ viewport: vName, kind: "overflow", detail: `${dom.overflowPx}px (${dom.overflowEls.join(", ")})` });
        if (vName !== "reflow") {
          for (const id of dom.duplicateIds) findings.push({ viewport: vName, kind: "duplicate_id", detail: `#${id}` });
          for (const el of dom.unlabeledInputs) findings.push({ viewport: vName, kind: "unlabeled_input", detail: el });
          for (const el of dom.unnamedControls) findings.push({ viewport: vName, kind: "unnamed_control", detail: el });
          if (dom.missingAlt > 0) findings.push({ viewport: vName, kind: "missing_alt", detail: `${dom.missingAlt} image(s)` });
          if (vName === "mobile" && dom.smallTargets.length > 0) advisories.push({ viewport: vName, kind: "target_size_candidate", detail: `Under 24x24px (check WCAG 2.5.8 exceptions): ${dom.smallTargets.join(", ")}` });
          if (opts.tabWalk && vName === "desktop") {
            const tab = await runTabWalk(page);
            if (tab.droppedToBody && tab.stops > 0) findings.push({ viewport: vName, kind: "focus_on_body", detail: `Focus reached <body> after ${tab.stops} Tab stop(s)` });
            if (tab.trappedAt) findings.push({ viewport: vName, kind: "focus_trap", detail: `Focus trapped at ${tab.trappedAt}` });
            if (tab.noOutlineCount > 0) advisories.push({ viewport: vName, kind: "focus_indicator_candidate", detail: `${tab.noOutlineCount}/${tab.stops} stops lacked direct outline/box-shadow (verify visually)` });
          }
          if (axe?.mod?.source && vName === "desktop") {
            await page.addScriptTag({ content: axe.mod.source });
            const res = await page.evaluate(async () => window.axe.run());
            for (const v of res.violations || []) if (v.impact === "critical" || v.impact === "serious") findings.push({ viewport: vName, kind: "axe", detail: `${v.id} (${v.impact}): ${v.nodes.length} node(s)` });
          }
          const png = join(outDir, `${vName}.png`);
          await page.screenshot({ path: png, fullPage: false });
          screenshots[vName] = png;
          if (opts.fullPage) { const fullPng = join(outDir, `${vName}-full.png`); await page.screenshot({ path: fullPng, fullPage: true }); screenshots[`${vName}_full`] = fullPng; }
        }
      } catch (err) { findings.push({ viewport: vName, kind: "navigation_error", detail: err.message || String(err) }); }
      finally { await context.close(); }
    }
  } finally { await browser.close(); }

  let classified = findings.map((f) => ({ ...f, key: findingKey(f), classification: opts.baseline ? "regression" : "origin-unknown" }));
  let fixed = [];
  if (opts.baseline) {
    const base = JSON.parse(await readFile(resolve(opts.baseline), "utf8"));
    const baseKeys = new Set((base.findings || []).map((f) => f.key || findingKey(f)));
    const currKeys = new Set(classified.map((f) => f.key));
    classified = classified.map((f) => ({ ...f, classification: baseKeys.has(f.key) ? "pre-existing" : "regression" }));
    fixed = (base.findings || []).filter((f) => !currKeys.has(f.key || findingKey(f)));
  }

  const regressions = classified.filter((f) => f.classification === "regression");
  const preExisting = classified.filter((f) => f.classification === "pre-existing");
  const originUnknown = classified.filter((f) => f.classification === "origin-unknown");
  const failed = opts.baseline ? regressions.length > 0 : originUnknown.length > 0;
  const report = {
    status: failed ? "FAIL" : "PASS", url: opts.url, final_urls: finalUrls, playwright_package: pw.name,
    axe_status: axe ? "PASS_OR_EVALUATED" : "SKIPPED (axe-core not installed)",
    tab_walk_status: opts.tabWalk ? "EXECUTED" : "SKIPPED (pass --tab-walk on safe/disposable env)",
    observed_api_origins: [...observedApiOrigins],
    non_loopback_api_origins: [...observedApiOrigins].filter((o) => !isLocalHost(new URL(o).hostname)),
    counts: { regressions: regressions.length, pre_existing: preExisting.length, origin_unknown: originUnknown.length, fixed: fixed.length, advisories: advisories.length, third_party_errors: thirdPartyErrors.length },
    findings: classified, fixed, advisories, third_party_errors: thirdPartyErrors, notes, screenshots,
  };
  await writeFile(join(outDir, "report.json"), JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify(report, null, 2));
  process.exit(failed ? 1 : 0);
}

main().catch((err) => { console.error(JSON.stringify({ status: "BLOCKED", error: err.message || String(err) })); process.exit(2); });
