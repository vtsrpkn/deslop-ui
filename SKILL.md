---
name: fix-ui
description: Fix, audit, or redesign clunky, generic, or AI-generated web interfaces. Combines Impeccable, Vercel Web Interface Guidelines, Anti UI Slop, Make Interfaces Feel Better, Taste Skill, Emil Design Engineering, affectUI, gwevans/deslop-ui, Motivated Move UI smell checks, and P0-P2 frontend structural audits with Playwright browser QA.
---

# fix-ui

Skill for repairing clunky, generic, or AI-generated web apps. Fix interaction friction first, cut unmotivated chrome and copy second, refine layout and tactile details third, and verify everything in a real browser with inspected screenshots. When a project has its own design rules, follow the project.

## Source stack

Load [frameworks.md](./references/frameworks.md) for detailed rules and CSS recipes from each source.

| Source | Owns |
| --- | --- |
| **Impeccable** ([repo](https://github.com/pbakaus/impeccable), [site](https://impeccable.style)) | Product/design context (`PRODUCT.md` / `DESIGN.md`), critique/distill/polish/quieter/bolder/typeset lenses, AI-slop floor |
| **Vercel Web Interface Guidelines** ([repo](https://github.com/vercel-labs/web-interface-guidelines)) | Accessibility, focus, keyboard, forms, `scrollbar-gutter: stable`, `tabular-nums`, typography polish, `file:line` audit format |
| **Anti UI Slop** ([uizze.com](https://uizze.com)) | Real-world reference grounding, upfront design contract, full edge-state matrix (loading, empty, error, long content), finish gate |
| **Make Interfaces Feel Better** ([article](https://jakub.kr/writing/details-that-make-interfaces-feel-better), [skill](https://github.com/jakubkrehel/make-interfaces-feel-better)) | Concentric radii (`outer = inner + padding`), optical alignment, layered hairline shadows, tactile `:active` press, borderless inline edits, 44x44px hit areas |
| **Taste Skill** ([repo](https://github.com/Leonxlnx/taste-skill), [site](https://tasteskill.dev)) | Macro art direction, deliberate typography and layout hierarchy, 3-second clarity, real desktop and mobile browser check |
| **Emil Design Engineering** ([repo](https://github.com/emilkowalski/skills)) | Purposeful motion (`150-250ms`, ease-out/spring, never linear/ease-in, never scale from `0`), optimistic UI + Undo toasts, morphing feedback, `Before / After / Why` output |
| **affectUI** ([affectui.com](https://affectui.com)) | Agent- and AI-native UI beyond chat bubbles: human-in-the-loop review queues, shimmer/streaming states, warning/confidence chips, tool-call traces, autonomy controls |
| **gwevans `deslop-ui`** ([SKILL.md](https://github.com/gwevans/skills/blob/main/skills/deslop-ui/SKILL.md)) | Deletion-first UI minimalism: text and label hygiene, one fact per page, no colored left borders/sparkles/separator joins, proximity and layout discipline, URL-backed tabs/filters, full-row click, single skeleton, no nested modals, zombie-code cleanup |
| **Motivated Move UI smells** ([frameworks.md](./references/frameworks.md#2-self-contained-companion-checklists)) | Motivated Move rule and 8 LLM UI smells (monospace eyebrows, context leakage, fake telemetry, purple slop, card inception, emoji chrome, marketing filler, oatmeal/serif overcorrection) |
| **Frontend structural audit** ([frameworks.md](./references/frameworks.md#2-self-contained-companion-checklists)) | Ordered P0 -> P1 -> P2 structural audit (component APIs, parameterized data/props, shared tokens, no fixture screens or boolean-mode soup) |

## Branches

- **Fix / Redesign (default):** Run Steps 1-5 and patch the code directly.
- **Large redesign (with design tools):** If Paper, Figma, or Subframe is available, sketch about 3 structurally different options and wait for a choice before coding. Use any installed design MCPs for product research first.
- **Audit-only** (user asks for review without edits): Run Step 1 plus browser and screenshot inspection (if runnable), return the top 5-8 findings (`P0`/`P1`/`P2`, `file:line`, `Before / After / Why`), and end with `If I had to change only one thing: ...`.
- **AI / Agent-driven UI:** Read the affectUI and review-queue section in [frameworks.md](./references/frameworks.md) before designing Step 2.

## Workflow

### Step 1: Establish contract and diagnose friction

Read the routes, mutation handlers, templates/components, and existing CSS tokens before touching styles. If the app is runnable, open it live first so the diagnosis rests on real behavior.

- Flag interaction friction: full-page `303`/form reloads on routine clicks, confirm modals where Undo belongs, always-open config forms pushing work below the fold, missing loading/optimistic/empty/error states, hard-coded fixtures, and server round-trips for small client-side filters.
- When refactoring React or multi-component code, apply the P0 -> P1 -> P2 structural audit in [frameworks.md](./references/frameworks.md) first (and read a local `audit-ai-frontend` skill if installed) to fix data and component shape before styling.
- Write a brief contract (3-5 lines in your reasoning or notes): primary user job, layout shape, palette/token direction, and the top P0/P1 fixes.

*Done when:* the design contract and top P0/P1 interaction and structural fixes are explicit.

### Step 2: Fix app behavior and collapse chrome

Apply **Emil Design Engineering**, **affectUI**, **Anti UI Slop**, and **gwevans `deslop-ui`**:

- Replace full-page reloads on routine mutations (approve, reject, save, delete, toggle) with optimistic in-place JSON updates, crisp exit/enter motion, and a single bottom **Undo toast (`Z`)** instead of blocking confirmation modals. Never nest modals; pick or propose a different pattern.
- Sync live counts, tab badges, and related summaries directly from the mutation response. Keep tabs and filters in the URL so views are shareable and survive a refresh.
- Show one layout-matching skeleton or disabled in-flight button state during slow async actions. Never chain skeletons or flash an empty state while loading. Run search and filtering on small loaded lists client-side in 0ms.
- Make full list and table rows clickable, with a cue visible before hover. Show a summary first and cap long lists with `Show more`. Keep at most **one filled primary button per view**.
- Collapse stacked headers, redundant `<h1>` banners, and always-open forms into one calm translucent topbar plus compact inline controls (such as a split primary CTA with a popover for secondary options) so primary work sits above the fold on a 14-inch laptop and narrow screens.
- Cover every edge state: loading, empty, error, and long or unusual content. Hide sections that do not apply. Show an empty state with a CTA (explaining what the user gains) only when the user can add missing data or when nudging adoption or upsell. Upsell and promotional UI is an exception: it may use color, repeat a CTA, and show locked features.
- For AI and agent workflows, use explicit review/approval queues, non-blocking warning or confidence chips, visible progress/trace states, and auto-growing borderless inline editing.
- Reuse existing components, apply improvements consistently across sibling pages, and delete obsolete plumbing and zombie code whenever you remove UI.

*Done when:* the primary flow completes without a full-page reload, tabs/filters persist in the URL, and main work is visible above the fold on desktop and mobile.

### Step 3: De-slop and craft visual details

Apply **Impeccable**, **Make Interfaces Feel Better**, **Taste Skill**, **gwevans `deslop-ui`**, and the Motivated Move checklist in [frameworks.md](./references/frameworks.md):

- **Copy and text hygiene:** Delete every word the user does not need in order to act. Show each fact once per page, using customer words and one term per concept. Write plain, literal copy with no slogans, cute headings, `"X, not Y"` phrasing, or invented placeholder metrics (`6,545+ happy customers`, `7x faster`). Name buttons for the exact action (`Create X`, not `Submit`). Give each HTML input one label only (no permanent sublabel except error states); move optional secondary explanations into tooltips. Ban eyebrow labels, zero-padded numbering (`01`, `02`), all-caps labels, separator-joined text (`word · word`, `a | b`), and decorative symbols (`¶`, `§`).
- **Less UI and Motivated Move:** Cut low-value data (unnecessary counts, timestamps, KPI tiles, share bars) unless actionable. Use the fewest borders possible, never nest borders or cards, and **never use a colored left border as an accent**. Use badges only for exceptions, color only for meaning (type size and weight build hierarchy first), and zero glows, gradients, pulsing dots, emojis, or sparkle icons (`IconSparkles`). Use consistent monochrome SVG icons, show logos instead of words for brands and integrations, reserve monospace strictly for literal machine text (code, commands, IDs; dropdown and menu options use body font), and draw charts with straight lines, square marks, and visible isolated points.
- **Layout and proximity:** Give each view one dominant element. Group related items tightly and separate groups with wider gaps; put each control next to what it changes. Use the project's shared container and full available width before wrapping or truncating (no extra `max-width` on body text; cap only short forms and standalone cards). Put padding on the parent instead of every child, keep one alignment per section, size sibling controls identically, and style or hide default OS scrollbars on inner lists.
- **Palette and tactile micro-craft** (recipes in [frameworks.md](./references/frameworks.md)): Avoid both generic purple/indigo SaaS slop and blind oatmeal-plus-editorial-serif overcorrection. Prefer calm, low-fatigue surfaces, high-contrast ink, and one deliberate accent. Dial in:
  - Concentric border radii: `outer_radius = inner_radius + padding`.
  - Layered translucent hairline shadows instead of heavy solid borders.
  - Optical alignment on asymmetrical icons and buttons.
  - Tactile `:active` press (`transform: scale(0.975)`).
  - Morphing confirmation feedback (e.g., `Copy` -> `Check`).
  - Purposeful motion: `150-250ms cubic-bezier(0.22, 1, 0.36, 1)` or interruptible spring; never `linear` or `ease-in` on UI chrome, never scale popovers/menus from `0` (start near `0.95-0.96`).
- **Final subtraction pass:** Critique your own screen, then delete one more layer of unnecessary chrome, copy, and dead plumbing before showing it.

*Done when:* every visible container, badge, shadow, icon, border, and string passes the Motivated Move and deletion checks.

### Step 4: Enforce web interface discipline and accessibility (P0)

Apply **Vercel Web Interface Guidelines** and **gwevans `deslop-ui`**:

- Prevent layout shift everywhere: add `scrollbar-gutter: stable`, reserve space for loading, hover, and selected states, and **never change font weight on selection**.
- Apply `font-variant-numeric: tabular-nums` and thousands separators to all metrics, money, counts, and table numerals.
- Use semantic HTML, `aria-label` on icon-only controls, `aria-current="page"` on active navigation, `aria-live="polite"` on toasts and status updates, visible `:focus-visible` rings, and `>= 44x44px` touch targets on mobile.
- Wire keyboard shortcuts for high-frequency actions, automatically disable them while focus is inside `input`, `textarea`, `select`, or `[contenteditable]`, and hide shortcut-hint chrome on narrow viewports and `pointer: coarse`.
- Respect `prefers-reduced-motion: reduce`.

*Done when:* keyboard navigation, focus/ARIA semantics, numeric formatting, reduced-motion, and mobile touch constraints are all wired in code.

### Step 5: Real-browser Playwright QA and screenshot review

Read [browser-qa.md](./references/browser-qa.md) and verify in a real browser (Playwright or the project's browser harness):

- Test **desktop (`1280x840`)** and **mobile (`390x844`)** viewports.
- Assert `0` console errors, `0` uncaught page errors, `0` failed unexpected network requests (`>= 400`), and `0` horizontal overflow (`scrollWidth <= clientWidth`).
- Exercise the core interactive mutation path and verify in-place DOM updates without full-page navigation, plus Undo restoration, URL tab/filter persistence, and shortcut suppression inside inputs.
- Capture PNG screenshots of every main view (desktop and mobile) and **inspect every screenshot visually** to catch micro-defects (harsh outlines, clipped labels, leaked desktop hints on mobile, unspaced numbers, misaligned baselines, awkward density).
- Fix every defect found and re-run verification. If the target is static or unrunnable (screenshot or snippet only), explicitly label implementation claims as `Static-only / Inferred`.

*Done when:* post-fix assertions pass (`0` errors, `0` overflow) and every inspected screenshot is clean.

## Output contract

Report:
1. A compact **`Before / After / Why`** table covering the meaningful behavior, structure, and craft changes.
2. Verification results: viewports tested, console/page/overflow counts, interactive paths exercised, and screenshots inspected (plus fixes caught during visual review).
3. Remaining limits or skipped checks (honest, no silent gaps).
