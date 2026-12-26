# Behavior, interactions, and structural accessibility

Load this reference before changing how an action submits, updates, confirms, focuses, filters, navigates, or handles AI/agent workflows. All rules below stay inside the active mode's Tier ceiling (`SKILL.md`).

## 1. Respect the app's rendering model

- Preserve the project's existing form, action, routing, and data-mutation mechanism. A form POST with a `303` redirect is valid in Rails, Django, HTMX, Remix, and Next Server Actions, not an automatic bug.
- Treat a full-page reload as a defect only when it loses scroll position, focus, or unsaved input, or noticeably slows a high-frequency flow. Fix it with the framework's native tool (Turbo Frames/Streams, HTMX swaps, Django partials, Next Server Actions with `useActionState`/`useOptimistic`, Remix/React Router fetchers).
- Never bolt a sidecar JSON API onto a server-rendered app solely to avoid navigation. A form that worked without JavaScript must keep working without JavaScript.

## 2. Tier-aligned mutation ladder

Climb only as far as the active mode allows. Do not downgrade an existing working optimistic flow back to a full reload.

- **Tier A (`polish`):** zero changes to submit, focus, or state handlers.
- **L0 (Tier B baseline):** keep the submit mechanism; add pending feedback, block duplicate submissions while in flight, preserve entered data, preserve scroll and focus, and announce the result. Never disable a `<button type="submit" name="..." value="...">` synchronously on `click` before the form constructs its payload, because disabling excludes its `name`/`value` from the submission. Guard on the `submit` event or preserve the payload explicitly, and verify the actual request body.
- **L1 (Tier B in-place):** update the DOM in place when the existing response or framework idiom already supplies the updated state.
- **L2 (Tier B optimistic, all conditions required):**
  - Confirmed failure restores the exact prior state without discarding newer user edits and displays a visible error.
  - Rapid double-clicks send one request; preserve server-side idempotency and concurrency checks.
  - Reloading the page after success shows the same persisted state.
  - Reuse the app's existing CSRF, authentication, and error handling. Do not lump `401`, `403`, and `419` into a generic re-login prompt (`403` may be a permanent permission denial).
  - Ignore stale out-of-order responses so older results never overwrite newer intent.
  - On timeout or unknown outcome, reconcile state with the server before retrying or claiming success.
  - Sync live counts and badges from the server response or roll them back cleanly with the item.
- **L3 (Tier C, Undo replacing confirmation, explicit approval required):** allowed only when a verified server operation restores the affected state and all material side effects (restore endpoint or soft delete, confirmed in handler code). Client-side delayed commit (including `pagehide` flushing) is banned as Undo because browsers drop unload requests and silent commit changes break promised undo windows.

## 3. Confirmations and Undo toasts

- **Keep explicit confirmations** for actions that are irreversible, leave the system (sending messages or email, charging money, publishing, deploying, firing webhooks, notifying people), modify permissions or secrets, or apply in bulk. Improve weak modals instead of removing them: name the exact object and consequence, and label the confirm button with the exact verb.
- **Undo toast (when L3 is approved and server-reversible):** show one toast at a time, keep it keyboard-reachable, pause auto-dismiss on hover or focus, surface restore errors if Undo fails, and announce it through a pre-mounted `aria-live="polite"` region without stealing focus. Never rely on a short toast timeout as the sole recovery path for a major mistake.
- **Never nest modals.** Replace modal-on-modal flows with an inline step, drawer, or dedicated route.

## 4. Focus recovery and keyboard rules

- **Focus after item removal:** only if focus was inside the removed item, move focus to the same control in the next row, else the previous row, else the list heading or empty-state action. Never leave focus on `<body>`, and never steal focus if the user is working elsewhere.
- **Overlays and dialogs:** trap focus inside open modal dialogs, close on `Escape`, and restore focus to the triggering control on close.
- **Single-character shortcuts (`Z`, `J`, `K`, etc.):** do not add global single-character shortcuts by default. Preserve or add them only when explicitly requested or when extending an existing shortcut layer. When present, satisfy WCAG 2.1.4 (provide a way to turn them off, remap to include a modifier key, or scope them to a focused component), ignore them during text entry (`input`, `textarea`, `select`, `[contenteditable]`, comboboxes, rich editors, IME composition), with modifiers held, or while a dialog is open, and keep a visible keyboard-accessible alternative. Never bind bare `Z` or intercept the browser's native undo. Arrow keys inside composite widgets (tabs, menus, grids) are expected and need no opt-out setting.

## 5. Filtering, URL state, and edge states

- **Client filtering:** filter locally only when the complete collection is already loaded (no pagination, no server total, no permission-scoped truncation) and client logic matches server semantics. Otherwise debounce, cancel stale requests, and keep focus in the search input.
- **URL state:** keep shareable view state in the URL (tab, filter, sort, page, query, selected record). Keep ephemeral UI state (open menus, hover, unsaved form drafts) and secrets out of the URL. Use `push` (or real links) when Back should return to the previous view (tab, page, opened item, applied filter set) and `replace` for incremental typing or live sort tweaks. Omit default parameters, preserve unrelated query params, and verify Back, Forward, reload, and pasted links.
- **Edge-state matrix:** design loading, empty, error, partial data, and long/unusual/localized content up front. Show one layout-matching skeleton or disabled in-flight state (never chain skeletons or flash an empty state while loading). Hide sections that do not apply. Show an empty state with a CTA explaining what the user gains only when the user can add data.

## 6. Structural audit and AI/agent UI patterns

- **P0/P1 structural audit (before styling componentized apps):** fix P0 blocking UX/a11y first (keyboard reach, labels, contrast, mobile overflow, missing loading/empty/error states), then P1 structure when it causes concrete defects (hard-coded fixture screens instead of parameterized props/data, duplicated JSX/CSS piles, boolean-mode soup, token drift). Componentize only when it removes real duplication, supports real states/data, or matches existing primitives.
- **AI and agent workflows:** use structured human-in-the-loop review queues (accept, reject, borderless auto-growing inline edit, explicit confirmation for external actions), real in-flight streaming/progress indicators, compact inline warning or confidence chips tied to real data, verifiable tool-call or activity traces, and clear autonomy controls without burying primary work below the fold.
