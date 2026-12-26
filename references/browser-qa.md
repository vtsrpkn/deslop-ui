# Real-browser QA protocol

Load this reference before baseline capture or Step 5 verification whenever a runnable browser target exists. Never mark a runnable UI done from source inspection or unit tests alone.

## 1. Pre-browser project checks and safety gate

1. **Run project checks first:** find and execute the repo's documented `typecheck`, `lint`, unit, and relevant E2E tests before editing and after the final edit. Record pre-existing failures separately and leave them untouched unless in scope.
2. **Confirm backend safety before navigation:** verify the target backend and API origin, not just the browser hostname (a `localhost` frontend can talk to a production API). Because even initial page loads can mark items read and an automated Tab walk can trigger `blur` autosaves, run Tab walks and mutating flows only against an isolated or disposable test environment. On live or unknown backends, run load-only inspection or mark checks `BLOCKED`. Never commit screenshots containing PII or real user data into the repo.

## 2. Running the read-only QA collector (`scripts/qa.mjs`)

Harness priority: (1) the project's existing Playwright or browser E2E harness for interactive flows, (2) `scripts/qa.mjs` for consistent baseline and page-level checks, (3) an agent browser tool following the same rules.

`scripts/qa.mjs` uses Node built-ins only and resolves `playwright`, `@playwright/test`, or `playwright-core` from the project, then from `FIX_UI_QA_MODULES`. It never edits `package.json`. If Playwright is unavailable, it exits with code `2` (`BLOCKED`) and prints a scratch-directory install hint.

```bash
# Baseline before edits (output in OS temp dir, never inside the repo)
node scripts/qa.mjs --url "http://127.0.0.1:3000/settings" \
  --ready "main h1" --out "/tmp/fix-ui-before"

# Post-fix diff against baseline (add --tab-walk only on safe/disposable envs)
node scripts/qa.mjs --url "http://127.0.0.1:3000/settings" \
  --ready "main h1" --out "/tmp/fix-ui-after" \
  --baseline "/tmp/fix-ui-before/report.json" --tab-walk
```

Useful flags:
- `--first-party <origin>` (repeatable): mark an additional API or asset origin as first-party. By default, first-party includes the page origin, all loopback hosts, `*.localhost`, `*.local`, and `*.test`.
- `--storage-state <file>`: load authenticated browser state. The report records the final URL so an unexpected redirect to `/login` fails explicitly.
- `--reflow`: also run a `320px` width overflow check for WCAG reflow.
- `--color-scheme dark` (or `light`): capture alternate theme when supported.

What `scripts/qa.mjs` enforces automatically:
- **Every viewport gets listeners before `goto`:** desktop `1280x840` and mobile `390x844` (`hasTouch: true, isMobile: true, deviceScaleFactor: 2`), capturing `console` (`error`), `pageerror`, `response` (`>= 400`), and `requestfailed` (ignoring navigation `ERR_ABORTED`).
- **No `networkidle`:** waits for `domcontentloaded`, visible `--ready` locator (`.first()`), `document.fonts.ready` raced against a 3s timeout, and `[aria-busy="true"]` clearing within 5s.
- **Origin visibility and no global 4xx ignore list:** prints every origin receiving fetch/XHR (surfacing accidental non-loopback backends). First-party `>= 400` responses are `FAIL`; third-party failures are reported explicitly. Expected 4xx (like `422` validation) belongs inside the specific flow test, never in a global ignore list.
- **Normalized baseline diff:** normalizes hashed asset names, ports, and stack `line:col` so findings classify cleanly as `fixed`, `FAIL (pre-existing)`, or `FAIL` (regression). Without a baseline, mark failures `FAIL (origin unknown)`.
- **Deterministic gates vs `ADVISORY` heuristics:** deterministic checks (`console`, `pageerror`, first-party network errors, `scrollWidth <= clientWidth` overflow naming offending elements, focus on `<body>` or Tab trap, unlabeled inputs, unnamed controls, duplicate IDs, and `axe-core` when resolvable) gate `PASS`/`FAIL`. Heuristic checks (computed focus-ring heuristics, `< 24x24px` target candidates) report `ADVISORY` so they trigger inspection without false passes or brittle failures.

## 3. Flow checks, statuses, and fix cap

For Tier B or C changes (and in `fix`/`redesign` modes), exercise affected flows in a safe environment via the project harness or Playwright:
- In-place update without unexpected navigation (when applicable) and persistence across reload.
- Failure rollback under a forced 500 or network failure, double-click deduplication, and server-verified Undo (when implemented).
- URL state restoration across Back, Forward, reload, and pasted links.
- Focus recovery after item removal and shortcut suppression inside `input`, `textarea`, `select`, and `[contenteditable]` (when shortcuts exist).

Status taxonomy (never fold `SKIPPED` or `BLOCKED` into `PASS`):
- `PASS`: executed and met the criterion.
- `FAIL`: executed and failed (`FAIL (pre-existing)` or `FAIL (origin unknown)` when applicable).
- `ADVISORY`: heuristic candidate requiring visual or manual verification.
- `SKIPPED`: not applicable, with reason.
- `BLOCKED`: required check could not run (unsafe live env, missing tool, or static-only target). Any required `BLOCKED` check requires titling the report `Static-only / Incomplete`.

Run at most **2 additional fix-and-rerun cycles** after the initial post-edit check (3 checks total). If a regression remains after round 2, stop, revert only isolated self-authored edits proven not to discard user work or reintroduce a worse defect, and report remaining open items honestly.

## 4. Visual PNG review checklist

Open and inspect **every** captured PNG (affected screens and states only, desktop and mobile, plus full-page PNGs when long lists matter). Limit screenshot review to what is actually visible on static images:

- **Above the fold:** primary workspace and focal element are visible at `1280x840` and `390x844` without stacked banners or open config forms pushing work down.
- **No remaining slop:** zero unapproved AI tells (colored left borders, nested cards, sparkles, emojis, eyebrows, resting-state pills, fake metrics).
- **Hierarchy and action clarity:** one clear primary action per decision region, exact action verbs, legible secondary metadata.
- **Clipping and wrapping:** no clipped text, colliding badges, awkward multi-line nav links, or squeezed controls.
- **Alignment and numerals:** inline icons sit optically centered beside text; tabular columns align cleanly.
- **Focus and theme rendering:** visible calm focus rings, clean borders/elevation in both light and dark themes (and `forced-colors` when checked), and no leaked desktop shortcut hints cluttering mobile.
- **State clarity:** loading, empty, error, and warning states read cleanly without visual noise. Contrast judged visually without `axe` must be labeled `Inferred`.
