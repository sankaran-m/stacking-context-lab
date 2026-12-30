# AGENTS.md

Instructions for coding agents working in Stacking Context Lab. Read [`docs/conventions.md`](docs/conventions.md) for the full code, folder, style and test rules.

## Project overview

- Client-side interactive CSS playground for `z-index` and stacking contexts built with React, TypeScript, Vite and SCSS Modules.
- `src/engine/` is plain TypeScript (no DOM, no React, no packages). It imports only itself and types from `src/i18n/`.
- Work follows [OpenSpec](https://github.com/Fission-AI/OpenSpec). See [`openspec/ROADMAP.md`](openspec/ROADMAP.md) for changes and `openspec/specs/` for current specs.

## The one rule

Never create an accidental stacking context on a demo box or its ancestors.

- Stylelint blocks properties that can create a stacking context outside folders that never hold demo boxes. Any approved exception needs a `stylelint-disable` comment stating why.
- The Stage renders real CSS. The only rendering exception is the top layer (`dialog` and `popover`), which is drawn last inside the Stage frame and verified against real top-layer elements in `src/stage/top-layer.property.test.tsx`.
- Portaled children render at the end of the Stage canvas using real CSS, with no exception to the rule.

## Commands

```sh
npm run dev            # Development server
npm run format:check   # Prettier check (npm run format to fix)
npm run lint           # ESLint (--max-warnings 0) and Stylelint
npm run typecheck      # TypeScript checks for app, node and test configs
npm test               # Unit, SSR, component, touch and integration tests
npm run test:property  # Randomized checks against the browser
npm run test:e2e       # Playwright tests on the built app
npm run test:perf      # Drag benchmark on the built app
npm run screens        # Regenerate openspec/design/screens/*.png
npm run check          # All checks above (except screens)
```

Run `npm run screens` after visual changes and inspect the updated screenshots before committing.

## Key rules checked by tests and linters

- **Design contracts:** keep these pairs in sync when changing texts, colors or stacking rules:
  - `openspec/design/wording.md` and `src/i18n/en.json` (`src/i18n/en.test.ts`)
  - `openspec/design/visual-design.md` and `src/styles/_tokens.scss` (`src/styles/tokens.test.ts`)
  - `openspec/design/expected-results.jsonl` (`paint-order.test.ts`, `z-index-trap.test.ts`, `en.test.ts`, `recorded-cases.integration.test.tsx`)
- **Texts:** all visible and screen-reader strings come from `src/i18n/en.json`. No literal UI strings in JSX.
- **Writing:** no em dashes, emojis or filler characters in any tracked file (`tests/repo/writing.test.ts`).
- **TypeScript:** no non-null assertions (`!`) in shipped code (use narrowing or `assertDefined` from `src/engine/assert-defined.ts`); use explicit `window.innerWidth` and `window.matchMedia`.
- **Tests:** unit and component tests sit beside the file they test (no root tests, no `__tests__/`). Test titles start with a third-person verb ending in `s`.
- **File names:** avoid names in the same folder that differ only in letter case (`tests/repo/file-layout.test.ts`).
- **Styles:** SCSS Modules with camelCase class names and design tokens from `src/styles/_tokens.scss`.

## OpenSpec workflow

- Make scoped changes in a dedicated branch.
- When completing a change in `openspec/changes/<name>/`, check off its `tasks.md`, update the matching spec under `openspec/specs/`, and move the change folder into `openspec/changes/archive/YYYY-MM-DD-<name>/`.
- Do not push to a remote unless asked.
