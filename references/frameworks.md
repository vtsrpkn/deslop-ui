# Framework breakdown and CSS craft recipes

Reference companion to [SKILL.md](../SKILL.md). Read only the section relevant to the task.

## 1. External frameworks (8)

### Impeccable (Paul Bakaus)
- Links: `https://github.com/pbakaus/impeccable`, `https://impeccable.style`
- **Role:** Product/design framing and refinement lenses.
- **Core ideas:**
  - Anchor visual decisions to the user job and product character (`PRODUCT.md` / `DESIGN.md`) before touching styles.
  - Apply targeted refinement passes instead of vague "make it prettier": *critique* (UX heuristic check), *distill* (cut noise), *polish* (spacing, contrast, alignment), *quieter* (tone down loud chrome), *bolder* (strengthen flat hierarchy), *typeset* (scale, rhythm, line-height).
  - Run an AI-slop floor check: no cramped padding, low-contrast ink, or template repetition.

### Vercel Web Interface Guidelines
- Link: `https://github.com/vercel-labs/web-interface-guidelines`
- **Role:** Deterministic UX, accessibility, form, stability, and typography auditor.
- **Core ideas:**
  - Semantic HTML, `aria-label` on icon-only buttons, `aria-current`, `aria-live="polite"` for async feedback, clear `:focus-visible` states.
  - Proper keyboard navigation across interactive controls; disable single-key shortcuts when typing.
  - Forms: keep essential validation and errors inline, put optional secondary explanations in tooltips rather than verbose sublabels, and design resilient focus, submit, and edge states.
  - Layout stability: `scrollbar-gutter: stable`, explicit media dimensions/aspect ratios, skeletons matching final layout.
  - Typography: `tabular-nums`, proper thousands separators, balanced line lengths, typographic quotes/dashes where appropriate.
  - Audit output style: crisp `file:line` findings.

### Anti UI Slop (UIZZE)
- Link: `https://uizze.com`
- **Role:** Reference grounding, contract discipline, and finish gate.
- **Core ideas:**
  - Ground layout decisions in proven real-world web/iOS interaction patterns rather than generic tutorial templates.
  - State an explicit design contract before coding so the screen has one coherent direction.
  - Design every edge state up front: loading, empty, error, partial data, and long/wrapped text.
  - Do not ship until the screen passes a hard visual and functional finish gate.

### Make Interfaces Feel Better (Jakub Krehel)
- Links: `https://jakub.kr/writing/details-that-make-interfaces-feel-better`, `https://github.com/jakubkrehel/make-interfaces-feel-better`
- **Role:** Microscopic tactile and optical polish.
- **Core ideas:**
  - **Concentric border radius:** nested rounded elements use `outerRadius = innerRadius + padding`.
  - **Optical over geometric alignment:** visually center asymmetrical glyphs (play triangles, chevrons, icon+text pairs).
  - **Layered hairline shadows over hard borders:** subtle translucent box-shadows give cleaner depth and adapt across surfaces.
  - **Interruptible transitions and tactile press:** subtle `scale(0.96-0.975)` on `:active`, never sluggish or blocking.
  - **Borderless auto-growing inline edits:** editing text in place feels native instead of trapped in nested input boxes.
  - **Hit areas and legibility:** `>= 44x44px` tap targets on touch devices, crisp font smoothing, `tabular-nums`.

### Taste Skill (Leonxlnx)
- Links: `https://github.com/Leonxlnx/taste-skill`, `https://tasteskill.dev`
- **Role:** Macro art direction and real-browser verification.
- **Core ideas:**
  - Decide macro layout, focal point, and typographic contrast deliberately so the screen's purpose is clear within 3 seconds.
  - Avoid cookie-cutter centered card grids and default font/color monotony.
  - Write literal, crisp UI copy rather than filler taglines.
  - Verify the built UI in a real desktop and mobile browser before declaring done.

### Emil Design Engineering (Emil Kowalski)
- Link: `https://github.com/emilkowalski/skills`
- **Role:** Purposeful motion, snappy interaction ergonomics, and audit reporting.
- **Core ideas:**
  - Animate only to communicate spatial relation, state transition, or feedback; high-frequency UI interactions stay fast (`150-250ms`).
  - Use confident ease-out curves (`cubic-bezier(0.22, 1, 0.36, 1)`) or responsive springs. Never use `linear` or `ease-in` for entering chrome.
  - Never scale popovers, dropdowns, or modals from `scale(0)`; start from `0.95-0.96` with `transform-origin` anchored to the trigger.
  - Prefer optimistic in-place updates + reversible **Undo toasts** over blocking "Are you sure?" modals.
  - Morph state confirmations inline (`Copy` -> `Check`) rather than flashing noisy alerts.
  - Document UI audits and refactors with **`Before / After / Why`** tables.

### affectUI
- Link: `https://affectui.com`
- **Role:** AI- and agent-native UI patterns beyond plain chat bubbles.
- **Core ideas:**
  - Use structured **human-in-the-loop review/approval queues** when a person triages generated items (accept, reject, edit inline, undo).
  - Surface **streaming / shimmer states** and live progress for in-flight model or background work instead of blank pauses or frozen buttons.
  - Show compact, non-blocking **warning / confidence / guardrail chips** inline with the item they apply to. Never use modal walls for soft checks.
  - Expose **tool-call, execution-step, or activity traces** cleanly when users need to verify why an agent acted.
  - Give explicit **autonomy controls** (manual review vs. auto, split action button with popover settings) without cluttering the main canvas.

### deslop-ui (gwevans)
- Link: `https://github.com/gwevans/skills/blob/main/skills/deslop-ui/SKILL.md`
- **Role:** Deletion-first checklist for UI copy, minimalism, layout, behavior, consistency, and cleanup (project design rules win on conflict).
- **Core ideas:**
  - **Text:** Delete any copy not needed to act; customer words with one term per concept; no codebase jargon leakage; secondary explanations in tooltips, not sublabels or walls of text; show each fact once per page; 1 label per HTML input (sublabel only for errors); plain literal copy (no slogans, cute headings, or `"X, not Y"` phrasing); exact-action buttons (`Create X`, not `Submit`); no eyebrows, zero-padded numbering (`01`, `02`), all caps, separator joins (`word · word`, `a | b`), decorative symbols (`¶`, `§`), or invented placeholder metrics (`6,545+ happy customers`, `7x faster`).
  - **Less UI:** Cut non-actionable counts, timestamps, KPI tiles, and share bars; fewest borders and never nested; never use a colored left border as an accent; badges only for exceptions; color only for meaning (type size/weight first); no glows, gradients, pulsing dots, decorative icons, sparkle icons (`IconSparkles`), or emojis; hide inapplicable sections; empty states appear with a CTA only when the user can add data (or to nudge adoption/upsell) and state what the user gets; upsell/cross-sell/promo UI may use color, repeat a CTA, and display locked features.
  - **Layout:** Proximity grouping (tight inside, wider breaks between); controls sit next to what they change; main content above the fold on a 14-inch laptop + check narrow widths; one dominant element per view; use shared page container and full available width before wrapping/truncating (no extra `max-width` on text; short forms/standalone cards may cap width); padding on parent, not every child; one alignment per section; equal sizing on sibling controls; hide or style default OS scrollbars on inner containers; no layout shift (reserve loading/hover/selected space, never change `font-weight` on selection).
  - **Behavior:** Full row clickable with a pre-hover cue; summary first + `Show more` cap on long lists; single layout-matching skeleton (no chained skeletons or loading empty-state flash); one filled primary button per view; never nest modals; persist tabs and filters in the URL.
  - **Consistency:** Reuse existing components and apply edits across all sibling pages; simple but not bland (one strong visual anchor); brand/dependency/integration logos over raw words; monospace strictly for literal machine text (code, commands, IDs; dropdown/menu items use body font); charts use straight lines, square marks, and visible isolated points.
  - **Process:** For large redesigns, sketch about 3 structurally different options in Paper, Figma, or Subframe if available and wait for a choice before coding; use installed design MCPs for product research; critique your screen, then delete more; clean up obsolete plumbing and zombie code after removing UI.

## 2. Self-contained companion checklists

### Motivated Move and the 8 LLM UI smells
Every visual flourish, border, badge, and animation must orient the user, communicate state, or reduce cognitive friction. If a choice only announces that the author knew how to build it, cut it. Watch for these 8 recurring smells:

1. **Monospace eyebrows and tactical furniture:** `01 // OVERVIEW - ACTIVE` above ordinary headers.
2. **Context leakage in copy:** Exposing backend stack, prompt constraints, or internal DB enums (`Processed client-side in WebAssembly`, `Save 3 contacts as known people`).
3. **Pulsing badges and fake telemetry:** Animated dots or static `ACTIVE` / `VERIFIED` / `SYSTEM READY` pills on normal resting states. Reserve badges for exceptions or active background work.
4. **Purple / aurora monoculture:** Unmotivated `#6366f1` / `#8b5cf6` gradients and blurry background blobs.
5. **Fingernail cards and card inception:** Colored tabs sticking off cards, or nested bordered cards inside rigid `auto-fit` grids where whitespace and divider hairlines would read cleaner.
6. **Emoji and icon over-decoration:** Emojis prefixing headings, links, or buttons instead of a consistent monochrome icon set.
7. **Performative marketing copy:** Vacuous verbs (`Elevate`, `Supercharge`, `Unleash`, `Empower`), redundant helper sentences repeating a button label, or instructions stuffed into disabled buttons.
8. **Second-order "tasteful AI" overcorrection:** Defaulting blindly to warm oatmeal backgrounds (`#FBF9F5`), editorial serifs (Fraunces, Playfair), terracotta/sage accents, and `//` headings regardless of domain.

### Frontend structural audit (P0 -> P1 -> P2)
When working on componentized apps (React, Tailwind, shadcn), fix structure before styling:

- **P0 (blocking UX and a11y):** Keyboard access, labels, contrast, touch targets, mobile overflow, missing loading/empty/error states.
- **P1 (architecture and data):** Hard-coded fixture screens instead of parameterized props/data, duplicated JSX or one-off CSS piles, brittle component APIs, boolean-mode soup, token drift, generic template layouts.
- **P2 (polish):** Spacing rhythm, token consistency, reduced-motion, state polish.
- **Rule:** Prefer local idiom over a new abstraction. Componentize only when it removes real duplication, supports real states/data, or matches existing primitives. Preserve local product tokens unless asked for a redesign.

## 3. CSS and micro-interaction recipe cheat sheet

```css
/* Stability and numeric alignment (Vercel Guidelines + gwevans/deslop-ui) */
html { scrollbar-gutter: stable; }
.num, table td[data-num] { font-variant-numeric: tabular-nums; }

/* No layout shift on selected tabs/items: never change font-weight on selection */
.tab[aria-selected="true"] {
  color: var(--ink);
  text-shadow: 0 0 0.01px currentColor;
}

/* Subtle styled inner scrollbar instead of heavy OS chrome */
.scroll-pane { scrollbar-width: thin; scrollbar-color: rgba(15, 23, 20, 0.18) transparent; }

/* Concentric radii (Jakub): outer = inner + padding */
.card { border-radius: 14px; padding: 6px; }
.card-inner { border-radius: 8px; }

/* Layered hairline shadow instead of heavy solid border (Jakub) */
.surface {
  background: var(--surface);
  box-shadow:
    0 0 0 1px rgba(15, 23, 20, 0.06),
    0 1px 2px rgba(15, 23, 20, 0.04),
    0 4px 12px rgba(15, 23, 20, 0.03);
}

/* Purposeful ease-out and origin-aware popover (Emil) */
.card-exit {
  transition:
    opacity 180ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
  opacity: 0;
  transform: translateY(-4px) scale(0.985);
}
.popover {
  transform-origin: top right;
  transition:
    opacity 140ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
}
.popover[hidden] { opacity: 0; transform: scale(0.96); }

/* Tactile button press (Jakub / Emil) */
button:active:not(:disabled) { transform: scale(0.975); }

/* Accessible focus ring (Vercel) */
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

/* Hide desktop keyboard-hint chrome on touch and narrow screens */
@media (max-width: 560px), (pointer: coarse) {
  .kbd-hint, .kbd-btn { display: none !important; }
}

/* Reduced motion (Vercel) */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```
