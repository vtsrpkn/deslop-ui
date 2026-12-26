# Real-browser Playwright QA checklist

Companion to Step 5 of [SKILL.md](../SKILL.md). Never mark a runnable UI finished from source code or unit tests alone.

## 1. Automated checks to run

Use the project's existing Playwright setup, or run a temporary Playwright script outside the repository (for example, in a scratch directory).

Test at least two viewports:
- **Desktop:** `1280x840`
- **Mobile:** `390x844` (with `hasTouch: true` when checking coarse-pointer rules)

Assert every item below:
1. **Zero console errors** (`page.on('console', ...)` for `type === 'error'`).
2. **Zero uncaught page errors** (`page.on('pageerror', ...)`).
3. **Zero unexpected failed responses** (`status >= 400` on app assets or API mutations).
4. **Zero horizontal overflow** on every tab/view and both viewports:
   `document.documentElement.scrollWidth <= window.innerWidth`
5. **In-place mutation without full navigation:** trigger the primary action (approve, save, toggle, filter) and verify navigation count does not increment while DOM state and counters update immediately.
6. **Undo / revert path** (when implemented): click Undo or press `Z` and verify the item and counter return to their previous state.
7. **URL state persistence** (when tabs or filters exist): switch tab or apply a filter, verify the URL updates, reload the page, and confirm the same state restores.
8. **Keyboard safety:** focus an `input` or `textarea`, press single-key shortcuts (e.g. `J`, `K`, `A`, `R`, `Z`), and confirm they type into the field instead of triggering app actions.
9. **Screenshots:** save `fullPage: false` (above-the-fold) and, when long lists or tables matter, `fullPage: true` PNGs for every primary screen on desktop and mobile.

## 2. Minimal Playwright skeleton (Python)

```python
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:PORT/"
OUT = "/path/to/scratch"
console_errors, page_errors, bad_responses = [], [], []

with sync_playwright() as p:
    browser = p.chromium.launch()

    # Desktop
    ctx = browser.new_context(viewport={"width": 1280, "height": 840})
    page = ctx.new_page()
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: page_errors.append(str(e)))
    page.on("response", lambda r: bad_responses.append((r.status, r.url)) if r.status >= 400 else None)

    page.goto(URL, wait_until="networkidle")
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "Desktop overflow"
    page.screenshot(path=f"{OUT}/desktop_home.png")
    ctx.close()

    # Mobile
    mctx = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True)
    mpage = mctx.new_page()
    mpage.goto(URL, wait_until="networkidle")
    assert mpage.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "Mobile overflow"
    mpage.screenshot(path=f"{OUT}/mobile_home.png")
    mctx.close()

    browser.close()

assert not console_errors, console_errors
assert not page_errors, page_errors
assert not bad_responses, bad_responses
```

Use an isolated or test database, or run read-only checks, if running mutations against live state is unsafe.

## 3. Visual screenshot review checklist

Open **every** captured PNG and look specifically for:

- **Above the fold:** Primary workspace and one clear dominant element are visible on a 14-inch laptop (`1280x840`) and mobile (`390x844`). No tall stacked banners, redundant headers, or always-open config forms pushing work down.
- **No slop chrome or fake proof:** Zero colored left-border accents, nested borders or cards, sparkle icons (`IconSparkles`), emojis, all-caps or zero-padded eyebrows (`01`), separator-joined strings (`·`, `|`), duplicated facts, or invented placeholder metrics.
- **Hierarchy and primary action:** At most one filled primary button per view, exact-action labels (`Create X`, not `Submit`), full-row click affordances visible before hover, and consistent sizing across sibling controls.
- **Stability and inner scrollbars:** No layout shift on hover or selection (no font-weight jump), no chained skeletons or loading empty-state flashes, and no heavy default OS scrollbars inside nested panes.
- **Outline and border harshness:** Focus and active outlines are calm and intentional (avoid thick solid rings on resting cards); layered hairline depth reads cleanly.
- **Desktop hint leakage on mobile:** No `[J]`, `[K]`, `⌘K`, or keyboard-legend icons cluttering `390px` touch screens.
- **Numeric polish:** Tabular numerals align vertically in columns; large amounts and counts include thousands separators; units are consistent.
- **Icon and baseline alignment:** Inline SVG icons sit optically centered beside text labels; zero stray emojis in chrome.
- **Truncation and wrapping:** No clipped labels, colliding badges, orphan one-word buttons, or awkward multi-line nav links.
- **Density and hierarchy:** Primary items breathe; secondary metadata stays quiet; lists use hairlines rather than nested boxes.
- **State clarity:** Loading, empty, warning, and active states are clear without pulsing noise.

Fix every defect spotted, re-run the script, and re-inspect the updated PNGs before shipping.
