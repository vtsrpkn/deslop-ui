---
name: fix-ui
description: Audit, polish, fix, or redesign an existing web UI that feels clunky, generic, or AI-generated. Covers interaction friction, excess chrome and copy, layout, accessibility, and real-browser Playwright QA across HTML/CSS, React, Vue, Svelte, Rails, Django, and HTMX. Skip for greenfield design from a blank page, native mobile or desktop apps, email templates, backend-only work, or copy-only edits with no UI change.
---

# fix-ui

Repair clunky, generic, or AI-generated web interfaces without breaking product behavior or replacing a project's visual identity.

## Modes and change tiers

Classify every edit with this request-based test. When unsure, assign the higher tier.

- **Tier C (contract or semantics):** alters any request the browser sends (URL, method, parameters, body, or commit timing), alters a server response, route, schema, or auth check, or removes an existing confirmation guard (such as `onsubmit="return confirm()"`).
- **Tier B (client interaction, same server contract):** alters client state, event handlers, focus management, pending or optimistic behavior, or URL history while keeping server requests and contracts unchanged.
- **Tier A (presentation):** alters markup, CSS, tokens, layout, copy, or accessible labels and landmarks with zero change to requests or client behavior.

Pick the narrowest mode that solves the named symptom (not the verb in the prompt: "fix the clipped label" is `polish`, not `fix`).

| Mode | Entry | Tier ceiling | Stop or pause rule | Exit |
| --- | --- | --- | --- | --- |
| `audit` | Review or critique requested, or edits are not allowed | None (read-only) | Never edit files or trigger mutating browser actions | Up to 8 substantiated findings (`0` is valid) with `file:line`, tier, priority, `Before / After / Why`, and one "change this first" |
| `polish` | Visual, layout, truncation, copy, or single-component presentation defect | Tier A on named surface | If a fix needs Tier B or C, report it as a follow-up instead of applying it | Named defect fixed; project checks and targeted QA pass |
| `fix` (default for flow or page cleanup) | Page or flow cleanup, interaction friction, or de-slop pass | Tier A and B in view layer of named surface | Pause before Tier C, sibling page edits, or brand token replacement | Primary flow works, Keep Test applied, QA passes with zero regressions |
| `redesign` | Explicit request to restructure layout, flow, or visual direction | Tier A and B after alignment; Tier C item by item | Pause if direction involves unapproved material choices; skip pausing when the user already supplied an approved mockup or spec | Approved contract implemented; QA passes |

## Scope and approval boundaries

Scope applies before every other rule. A higher-priority problem found outside scope goes into the report, not into the diff.

- **Pause and show a 5-line contract (`Job / Scope / Direction / Behavior / Proof`) before coding** when: (a) any change is Tier C, (b) a `redesign` has unapproved structural or visual choices, (c) a change replaces brand tokens (palette, typeface, logo treatment), (d) edits leave the named surface, or (e) deletion reaches beyond local view-layer orphans. In non-interactive runs, apply only the non-pausing subset and list the rest under `Proposed, not applied`.
- **Sibling pages:** Inspect sibling screens to learn existing conventions, but do not edit them unless requested. Before changing a shared component, check its consumers, preserve defaults or add a scoped variant, and verify at least one other consumer. List unrelated drift under `Same issue elsewhere`.
- **Dead code:** Delete only local view-layer code orphaned directly by your diff, after confirming zero repo-wide references. Never delete routes, endpoints, handlers, migrations, schema fields, jobs, feature flags, analytics events, or shared i18n keys without approval; list them under `Possibly unused, not removed`.
- **Design tools:** Use external design tools only when the user asks or supplies a design artifact. Tool availability is never permission to create files or upload screenshots or project data.

## Priority order

When rules conflict inside scope, higher numbers yield to lower numbers:

1. **Safety and data integrity:** auth, CSRF, persistence, confirmation on irreversible or externally consequential actions, required business and legal copy.
2. **Accessibility and operability (WCAG 2.2 AA floor):** semantic structure, keyboard reach, accessible names, contrast, visible focus, target size, reduced motion, and layout stability.
3. **Project identity and requirements:** explicit user instructions, then written design rules, tokens, and components, then the implicit visual language shared across three or more existing screens.
4. **User workflow:** task completion, truthful feedback, and error recovery.
5. **Subtraction:** remove chrome and copy that fail the Keep Test.
6. **Micro-craft:** spacing, typography, optical alignment, depth, and motion.

## De-slop Keep Test

- **Unconditional bans (no brand exception):** invented metrics or testimonials, status indicators with no backing state, copy leaking internal stack or prompt details, helper text restating its label, and unhelpful duplicate facts.
- **Default-delete tells:** delete AI chrome and visual noise by default (decorative purple/indigo gradients, glows, sparkles, emoji chrome, colored left-border accents, nested bordered cards, monospace eyebrows, resting-state pills, decorative KPI tiles; full 8-smell catalogue in [visual.md](./references/visual.md)).
- **Closed Keep Test:** Keep a default-delete tell only when backed by one of three reasons: (1) **Project source** (explicit token, design doc, shared component, or pre-existing screen convention; justifies the token, not gratuitous usage), (2) **Real actionable state** (changes over time and alters user action), or (3) **Required instruction** (needed before acting to avoid error). Visual interest, friendliness, unsupported "brand feel", and "it was already there" are not valid reasons. Report one `Kept: <tell type>, <evidence>` line per retained tell type per surface.
- **Remove, do not restyle:** Outside `redesign`, deleting a tell never licenses a new palette, typeface, theme, or radius scale. Fall back to existing project tokens or the plainest values already in the codebase. Light or dark mode, dense data tables, and brand colors are project facts, not defects.

## Reference loading

Load only the references needed for the current task:

- Changing how an action submits, updates, confirms, focuses, filters, navigates, or handles AI/agent workflows: read [behavior.md](./references/behavior.md).
- Visual de-slop, layout, typography, copy, or CSS work wider than a single trivial tweak: read `references/visual.md` (linked above).
- Baseline capture or Step 5 verification whenever a runnable browser target exists: read [browser-qa.md](./references/browser-qa.md).

## Workflow

1. **Triage and baseline:** Pick mode and tier ceiling, confirm safe backend and test data before touching a browser, run the project's existing typecheck, lint, and tests, and capture baseline browser evidence if runnable.
2. **Read and contract:** Read routes, handlers, templates or components, tokens, and rendering model. On componentized apps, check P0/P1 structure before styling. Write the 5-line contract and pause if crossing an approval boundary.
3. **Behavior and structural accessibility:** Apply in-tier interaction and state repairs alongside structural accessibility (semantics, accessible names, keyboard reach, focus order), because both shape markup.
4. **Subtract, then craft:** Run Keep Test subtraction first, then layout, typography, color, and motion polish, so nothing gets polished and then deleted. Stop subtracting when every remaining element earns its place.
5. **Verify and report:** Re-run project checks, real-browser QA (including contrast, focus rings, targets, and layout stability), and visual PNG inspection. Run at most 2 additional fix-and-rerun rounds. If a regression remains after round 2, stop, revert only isolated self-authored edits proven not to discard user work or reintroduce a worse defect, and report remaining open items honestly.

## Output contract

1. **`Before / After / Why`** table covering meaningful behavior, structure, accessibility, and craft changes, plus any `Kept: <tell type>, <evidence>` lines.
2. **Verification results:** project checks run, viewports tested, console/page/network/overflow counts (separating `pre-existing` from `regression`), interactive flows verified, PNGs inspected, and per-check status (`PASS`, `FAIL`, `ADVISORY`, `SKIPPED`, or `BLOCKED`). Title the verification section `Static-only / Incomplete` if any required check was `BLOCKED` or unrunnable.
3. **Out-of-scope follow-ups and limits:** `Same issue elsewhere`, `Possibly unused, not removed`, `Proposed, not applied`, and any remaining limits with zero silent gaps.
