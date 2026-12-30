# Design

## Context

The project has an empty React 19, Vite 8, TypeScript 6 and SCSS app with ESLint and Prettier. `openspec/design/` holds the visual design, the intended screens and the expected results. The finished app will be hosted on GitHub Pages.

## Goals / Non-Goals

**Goals:**

- Mistakes that affect stacking are caught by tools, not by reviewers.
- Every later change can add tests without more setup.

**Non-Goals:**

- Any visible feature.
- Publishing, which comes in `17-publish-to-github-pages`.

## Decisions

### 1. Layers with dependencies in one direction

```
src/
  engine/    Pure TypeScript, no DOM or React: rules, explanations, maths, export
  state/     Store, history, saving, commands
  stage/     Stage, boxes, overlays, 3D scene, toolbar, pointer gestures
  panels/    Layer tree, properties, explanation, scene introduction
  shell/     App layout, top bar, tabs, messages, help, shortcuts
  ui/        Shared controls, icons, rich text
  styles/    Tokens, reset, mixins
```

`engine` imports nothing from the other layers, so most behaviour can be tested without a browser. An ESLint rule enforces this.

### 2. Stylelint guards the Stage styles

These are blocked: `opacity`, `transform`, `translate`, `rotate`, `scale`, `filter`, `backdrop-filter`, `backface-visibility`, `transform-style`, `perspective`, `isolation`, `contain`, `container`, `container-type`, `content-visibility`, `will-change`, `mix-blend-mode`, `clip-path`, `mask`, `offset-path`, `view-transition-name`, `z-index`, `animation`, and `position: fixed` or `sticky`.

Every stylesheet is checked unless its folder can never contain a demo box: `panels/`, `ui/`, `shell/` apart from `AppShell`, and `overlay/`, `scene3d/` and `toolbar/` inside `stage/`. A new folder is therefore checked by default. An approved exception needs a comment in place that gives the reason.

_Alternative:_ code review alone. A single missed property would make the lab teach something false.

### 3. CSS build targets are set explicitly

With Vite's defaults, the production build rewrites `light-dark()` into a workaround that relies on matching `color-scheme` rules. In a trial build, targeting Chrome 123, Safari 17.5 and Firefox 128 left it untouched.

### 4. Tokens are CSS custom properties

SCSS variables are resolved at build time. Themes and zoom corrections must be resolved in the browser. SCSS is used for modules, mixins and nesting.

### 5. Expected results beside the scenarios

`openspec/design/expected-results.jsonl` holds 424 cases: scenes with their positions, paint order and explanations, and actions with the scene that follows. A runner loads each case and compares the app's result. Scenarios say what matters; the cases catch combinations that would be tedious to write out, such as every change from one position to another. If a case and a spec ever disagree, the spec wins and the case is corrected.

### 6. Asset paths are relative

GitHub Pages serves a project from a sub-folder, such as `/stacking-context-lab/`. In a trial build, Vite's default paths failed there with 404 errors, while `base: './'` loaded everything, including fonts. Relative paths also keep working if the repository is renamed or a custom domain is added. Browser tests serve the app from a sub-folder, so a broken path fails at once.

_Alternative:_ setting `base` to the repository name. It would have to change with every new address.

## Risks / Trade-offs

- [`light-dark()` excludes older browsers] → Accepted. The audience is web developers on current browsers.
- [The folder is not under version control] → Run `git init` first, so each change can be reverted separately.
