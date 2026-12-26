# deslop-ui (fix-ui skill)

An agent skill for fixing clunky, generic, or AI-generated web interfaces. It starts with broken interaction flows, cuts extra chrome and copy, tightens layout and visual details, and checks the result in a real browser with Playwright screenshots.

If a project already has its own design rules, follow those first.

## What it does

The skill runs in five steps:

1. Diagnose real interaction friction before touching CSS, and fix component or data shape before styling.
2. Replace full-page reloads on routine actions with optimistic JSON updates and an Undo toast (`Z`). Keep tabs and filters in the URL, use one layout-matching skeleton, avoid nested modals, and put primary work above the fold on a 14-inch laptop and mobile.
3. Cut copy and chrome the user does not need to act. Keep one label per input, one fact per page, exact action verbs on buttons, and one filled primary button per view. Strip emojis, sparkle icons, colored left borders, nested cards, eyebrows, all-caps labels, separator-joined strings (`·`, `|`), and invented placeholder stats.
4. Enforce accessibility and layout stability: `scrollbar-gutter: stable`, `tabular-nums`, keyboard shortcut safety inside inputs, visible focus rings, `44x44px` mobile touch targets, `prefers-reduced-motion`, and selection states that do not shift font weight.
5. Verify desktop (`1280x840`) and mobile (`390x844`) views in Playwright for zero console errors, zero failed requests, zero horizontal overflow, working in-place updates, URL state persistence, and visually inspected screenshots.

## Sources combined

- [Impeccable](https://github.com/pbakaus/impeccable) ([impeccable.style](https://impeccable.style))
- [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- [Anti UI Slop](https://uizze.com)
- [Make Interfaces Feel Better](https://github.com/jakubkrehel/make-interfaces-feel-better) ([article](https://jakub.kr/writing/details-that-make-interfaces-feel-better))
- [Taste Skill](https://github.com/Leonxlnx/taste-skill) ([tasteskill.dev](https://tasteskill.dev))
- [Emil Design Engineering](https://github.com/emilkowalski/skills)
- [affectUI](https://affectui.com)
- [gwevans/deslop-ui](https://github.com/gwevans/skills/blob/main/skills/deslop-ui/SKILL.md)
- Self-contained Motivated Move UI smell checks and P0/P1/P2 frontend structural audit rules in [`references/frameworks.md`](./references/frameworks.md)

## Install

With the `skills` CLI:

```bash
npx skills add vtsrpkn/deslop-ui
```

Or clone directly into your skills directory:

```bash
git clone https://github.com/vtsrpkn/deslop-ui.git ~/.agents/skills/fix-ui
```

Then symlink `~/.agents/skills/fix-ui` into whichever agent tool you use (`~/.claude/skills/fix-ui`, `~/.codex/skills/fix-ui`, `~/.gemini/config/skills/fix-ui`, `~/.pi/agent/skills/fix-ui`).

## Files

- [`SKILL.md`](./SKILL.md): main workflow, branches, and output contract.
- [`references/frameworks.md`](./references/frameworks.md): per-source rules and CSS recipes.
- [`references/browser-qa.md`](./references/browser-qa.md): Playwright verification script and screenshot checklist.
