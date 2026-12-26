# Visual critique, copy hygiene, and CSS fallbacks

Load this reference before visual de-slop, layout, typography, copy, or CSS work wider than a single trivial tweak. Follow the priority order and `Remove, do not restyle` rule in `SKILL.md`.

## 1. Unconditional fabrication bans and LLM UI smells

Never keep fabricated or misleading UI, regardless of brand:

- Invented metrics, testimonials, or fake social proof (`6,545+ happy customers`, `7x faster`).
- Status dots, badges, or confidence scores with no backing state.
- Copy leaking internal stack, prompt rules, or DB enums (`Processed client-side in WebAssembly`, `Save 3 contacts as known people`).
- Helper text that merely restates its label or sells a feature inside a form.
- Unhelpful duplicate facts repeated on the same screen.

Watch for the 8 recurring LLM UI smells and remove them by default unless they pass the closed Keep Test (`SKILL.md`: project source, real actionable state, or required pre-action instruction; report one `Kept: <tell type>, <evidence>` line per retained type per surface):

1. **Monospace eyebrows and tactical furniture:** `01 // OVERVIEW - ACTIVE`, zero-padded numbering (`01`, `02`), all-caps decorative eyebrows, decorative symbols (`¶`, `§`), separator-joined strings (`word · word`, `a | b`).
2. **Context leakage in copy:** exposing implementation jargon instead of customer words.
3. **Pulsing badges and resting-state telemetry:** animated dots or static `ACTIVE` / `VERIFIED` / `SYSTEM READY` pills on normal items.
4. **Purple or aurora monoculture:** unmotivated `#6366f1` / `#8b5cf6` gradients, glows, and blurry background blobs.
5. **Fingernail cards and card inception:** colored left-border accent stripes on cards, or nested bordered cards inside grids where whitespace and hairlines read cleaner.
6. **Emoji and sparkle chrome:** emojis or `IconSparkles` decorating headings, links, or buttons instead of a consistent monochrome icon set.
7. **Performative marketing copy:** slogans, cute headings, `"X, not Y"` phrasing, vacuous verbs (`Elevate`, `Supercharge`, `Unleash`), or instructions stuffed into disabled buttons.
8. **Second-order "tasteful AI" overcorrection:** defaulting blindly to warm oatmeal surfaces (`#FBF9F5`), editorial serifs, terracotta/sage accents, or `//` headings regardless of domain.

## 2. Resolved framework clashes

- **Labels, helpers, and tooltips:** Give every input one visible `<label>`; a placeholder is never a label. Keep format rules, units, constraints, consequences, and required instructions visible before entry and link both help and error text with `aria-describedby`. Delete text that restates the label. Use tooltips or accessible disclosures for optional background information only.
- **Text width vs workspace width:** Cap sustained reading prose around `60-70ch` and single-column forms near `60ch` for legibility. Let data tables, dashboards, boards, editors, and logs use the full width of the project's shared container before wrapping or truncating. On mixed pages, cap the prose block, not the workspace.
- **Badges, chips, and shimmer:** Delete resting-state decoration. Keep badges or chips when they distinguish actionable states, exceptions, warnings, queue statuses, or real AI confidence cues. Run shimmer or progress motion only while real work is in flight, stop it on completion, failure, or cancellation, and never signal state by color alone.
- **Row clicks vs interactive tables:** Make the whole row one click target only when the row has one unambiguous destination and no competing controls inside. In tables with checkboxes, menus, links, or inline editors, use a real `<a href>` in the primary cell (optionally stretching its hit area behind inner controls while keeping inner controls separately focusable), preserve text selection, and preserve modifier-click and middle-click to open in a new tab.
- **Primary buttons:** Allow at most one filled primary button per decision region (form, dialog, toolbar, or independent queue record, so each item in a review queue may carry `Approve` while a single header never shows competing primaries). Use filled destructive styling only when destruction is the dialog's purpose. Keep existing project promo CTAs; do not add new upsells.

## 3. Copy, layout, and visual discipline

- **Plain literal copy:** Delete words the user does not need to act. Use customer vocabulary and one term per concept. Name buttons for the exact action (`Create invoice`, not `Submit`).
- **Layout and proximity:** Give each view one clear focal anchor and keep primary work visible above the fold on a 14-inch laptop (`1280x840`) and narrow screens (`390x844`), without sacrificing accessibility or 44x44px touch usability for density. Group related items tightly and separate groups with wider gaps; place each control next to what it affects. Put padding on the parent rather than every child, keep one alignment per section, and size sibling controls consistently.
- **Data and media polish:** Show brand and integration logos where helpful instead of plain words. Reserve monospace strictly for literal machine text (code, commands, IDs; dropdown and menu options use body font). Use `tabular-nums` for aligned numeric columns and live metrics (not prose), and format quantities with locale-aware `Intl.NumberFormat` (never add thousands separators to years, IDs, postal codes, phone numbers, versions, or ports). Match chart geometry to the data rather than forcing one chart style globally.
- **Optical details:** Align asymmetrical glyphs (play triangles, chevrons, icon+text pairs) optically. For aligned nested rounded insets (an image in a frame or a button in a pill bar, never a wrapper card added for effect), start with `inner_radius = outer_radius - inset` and adjust optically. For motion without project tokens, use `150-250ms cubic-bezier(0.22, 1, 0.36, 1)`, keep exits shorter than entrances, never use `linear` or `ease-in` on entering chrome, and never scale popovers from `0` (start near `0.95-0.96`). For overlay exits, use the project's presence primitive or close immediately and restore focus; never rely on CSS transitions over the HTML `[hidden]` attribute.

## 4. Token-safe CSS fallbacks

Fallbacks only. Use the project's tokens and component library first. Verify light mode, dark mode, and `forced-colors: active`.

```css
/* Scrollbar gutter: apply conditionally only where scrolling toggles cause observed layout shift */
html { scrollbar-gutter: stable; }
.results-pane { overflow: auto; scrollbar-gutter: stable; }

/* Theme-aware native controls and scrollbars (never hide scrollbars on scrollable regions) */
:root { color-scheme: light dark; } /* or the single scheme the project ships */

/* Aligned numeric columns and changing metrics only (not prose, years, or IDs) */
.metric-value, .numeric-column { font-variant-numeric: tabular-nums; }

/* Stable selected tabs (no font-weight jump, safe in forced-colors mode; use aria-current for nav links) */
.section-tab { position: relative; padding-block-end: 8px; }
.section-tab[aria-selected="true"]::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  inset-block-end: 0;
  height: 2px;
  background: currentColor;
}

/* Theme-safe hairline elevation: decorative surfaces only, never the sole border of inputs/controls (needs 3:1 contrast) */
.surface {
  border: 1px solid transparent; /* stays visible in forced-colors mode */
  box-shadow:
    0 0 0 1px color-mix(in srgb, currentColor 12%, transparent),
    0 1px 2px rgb(0 0 0 / 0.06),
    0 4px 12px rgb(0 0 0 / 0.04);
}

/* Scoped, motion-safe press feedback (preserves other transforms; never apply globally to all buttons or nuke * transitions) */
@media (prefers-reduced-motion: no-preference) {
  .btn-press:active:not(:disabled):not([aria-disabled="true"]) { scale: 0.975; }
}

/* Show passive shortcut hints only on fine-pointer hover devices; never hide interactive controls */
.shortcut-hint { display: none; }
@media (hover: hover) and (pointer: fine) { .shortcut-hint { display: inline; } }

/* Accessible focus fallback when the project lacks one */
:focus-visible { outline: 2px solid var(--focus-ring, currentColor); outline-offset: 2px; }
@media (forced-colors: active) { :focus-visible { outline-color: Highlight; } }
```
