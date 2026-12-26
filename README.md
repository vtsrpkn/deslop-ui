# deslop-ui (`fix-ui` skill)

An agent skill for auditing, polishing, fixing, and redesigning clunky, generic, or AI-generated web interfaces. It gates edits by scope and change tier, protects existing server contracts and accessibility, cuts unmotivated chrome without replacing brand identity, and verifies results in a real browser with Playwright.

## How it works

1. **Triage and baseline:** Choose the narrowest mode (`audit`, `polish`, `fix`, or `redesign`) with deterministic Tier A/B/C edit ceilings, run project checks, and capture baseline browser state when runnable.
2. **Read and contract:** Inspect routes, handlers, templates or components, tokens, and rendering model; pause with a 5-line contract before Tier C changes, brand changes, or unapproved redesign pivots.
3. **Behavior and structural accessibility:** Repair in-tier flows, error recovery, focus management, and semantic markup while preserving the project's rendering model and confirmations on irreversible actions.
4. **Subtract, then craft:** Cut fabrication and unmotivated AI tells using the closed Keep Test (`Remove, do not restyle`), then refine layout, typography, and theme-safe tactile details.
5. **Verify and report:** Re-run project checks, execute the read-only Playwright QA collector (`scripts/qa.mjs`) with baseline regression diffing, inspect PNG screenshots visually, and report explicit `PASS / FAIL / ADVISORY / SKIPPED / BLOCKED` statuses.

## Install

With the `skills` CLI:

```bash
npx skills add vtsrpkn/deslop-ui
```

Or clone directly into your canonical skills directory:

```bash
git clone https://github.com/vtsrpkn/deslop-ui.git ~/.agents/skills/fix-ui
```

Then symlink `~/.agents/skills/fix-ui` into whichever agent harness you use (`~/.claude/skills/fix-ui`, `~/.codex/skills/fix-ui`, `~/.gemini/config/skills/fix-ui`, `~/.pi/agent/skills/fix-ui`).

## Files

- [`SKILL.md`](./SKILL.md): core modes, Tier A/B/C rules, priority order, Keep Test, 5-step workflow, and output contract.
- [`references/behavior.md`](./references/behavior.md): rendering models, mutation safety ladder, confirmations, Undo, focus recovery, URL state, keyboard rules, structural audit, edge states, and AI/agent UI patterns.
- [`references/visual.md`](./references/visual.md): fabrication bans, AI UI smells, Keep Test clash rules, layout and copy hygiene, and token-safe CSS fallbacks.
- [`references/browser-qa.md`](./references/browser-qa.md): project checks, backend safety gate, Playwright QA protocol, status taxonomy, and PNG visual review checklist.
- [`scripts/qa.mjs`](./scripts/qa.mjs): read-only Node ESM Playwright collector (zero bundled dependencies; resolves Playwright from the project or `FIX_UI_QA_MODULES`).

## Sources

These sources informed this skill. When their recommendations conflict, follow the priority order in [`SKILL.md`](./SKILL.md).

- [Impeccable](https://github.com/pbakaus/impeccable) ([impeccable.style](https://impeccable.style)): product framing, refinement lenses (critique, distill, polish, quieter, bolder, typeset), AI-slop floor.
- [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines): accessibility, keyboard and form discipline, `scrollbar-gutter`, `tabular-nums`, `file:line` audit format.
- [Anti UI Slop](https://uizze.com): real-world pattern grounding, upfront design contract, full edge-state matrix, finish gate.
- [Make Interfaces Feel Better](https://github.com/jakubkrehel/make-interfaces-feel-better) ([article](https://jakub.kr/writing/details-that-make-interfaces-feel-better)): concentric radii, optical alignment, layered hairline surfaces, tactile press, borderless inline edits, touch hit areas.
- [Taste Skill](https://github.com/Leonxlnx/taste-skill) ([tasteskill.dev](https://tasteskill.dev)): macro art direction, 3-second clarity, deliberate hierarchy, real desktop and mobile browser checks.
- [Emil Design Engineering](https://github.com/emilkowalski/skills): purposeful ease-out motion (`150-250ms`), origin-aware scaling, inline confirmation morphs, `Before / After / Why` reporting.
- [affectUI](https://affectui.com): AI- and agent-native UI patterns beyond chat bubbles (review queues, streaming states, inline warning/confidence chips, tool-call traces, autonomy controls).
- [gwevans/deslop-ui](https://github.com/gwevans/skills/blob/main/skills/deslop-ui/SKILL.md): deletion-first copy and chrome minimalism, proximity, URL-backed view state, single skeleton, no nested modals, zombie-code hygiene.
- Synthesized checklists folded directly into the references: Motivated Move and the 8 LLM UI smells (`references/visual.md`), and P0/P1/P2 frontend structural audit (`references/behavior.md`).
