<div align="center">
  <br />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="docs/logo-light.svg" />
    <img alt="Stacking Context Lab" src="docs/logo-light.svg" width="380" />
  </picture>

  <h3>See why <code>z-index</code> isn't doing what you expect.</h3>

  <p>
    An interactive CSS playground for stacking contexts, top layer, portals and paint order.
    Drag real CSS boxes around, inspect what covers what, and export clean HTML and CSS.
  </p>

  <p>
    <a href="https://github.com/sankaran-m/stacking-context-lab/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/sankaran-m/stacking-context-lab?style=flat&amp;color=3b82f6" /></a>
    <a href="https://prettier.io"><img alt="Code style: Prettier" src="https://img.shields.io/badge/code%20style-prettier-f7b93e?style=flat" /></a>
    <a href="CONTRIBUTING.md"><img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-22c55e?style=flat" /></a>
    <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8b5cf6?style=flat" /></a>
    <a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/types-TypeScript-3178c6?style=flat" /></a>
  </p>

  <br />

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="openspec/design/screens/desktop-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="openspec/design/screens/desktop-light.png" />
    <img alt="Stacking Context Lab interface showing the layer tree, interactive Stage, properties panel and paint-order explanation" src="openspec/design/screens/desktop-light.png" width="100%" />
  </picture>
</div>

<br />

## Features

- **Real CSS Stage** with drag, resize, nesting, zoom, context menu and keyboard support.
- **Plain-language explanations** for why a box is covered, trapped, cut off or behind normal flow, plus one-click fixes.
- **Stacking-context outlines and 3D view** to inspect paint order layer by layer.
- **Top layer and portals** for comparing `dialog`, `popover` and portaled children against normal `z-index`.
- **Undo/redo, local saving, dark mode and HTML/CSS export** with zero backend required.

<table>
  <tr>
    <td width="50%" align="center">
      <img alt="Dashed outlines highlighting every stacking context on the Stage" src="openspec/design/screens/outlines.png" />
      <br />
      <sub><b>Stacking-context outlines</b></sub>
    </td>
    <td width="50%" align="center">
      <img alt="Interactive 3D view showing each box raised by its paint order" src="openspec/design/screens/view-3d.png" />
      <br />
      <sub><b>Interactive 3D view</b></sub>
    </td>
  </tr>
</table>

## Getting started

Needs Node 26 or later.

```sh
npm ci
npx playwright install chromium --only-shell # once, for the tests
npm run dev
```

## Scripts

| Command                 | What it does                                                    |
| ----------------------- | --------------------------------------------------------------- |
| `npm run dev`           | Start the development server                                    |
| `npm run build`         | Check types and build into `dist/`                              |
| `npm run preview`       | Serve the build                                                 |
| `npm run check`         | Run every check below, as needed before a change is finished    |
| `npm run format:check`  | Check formatting. `npm run format` fixes it                     |
| `npm run lint`          | Run ESLint on scripts and Stylelint on styles                   |
| `npm run typecheck`     | Check the types of the app, the tests and the configuration     |
| `npm test`              | Run the unit, component and integration tests                   |
| `npm run test:property` | Compare the browser with our rules in 1,000 random scenes       |
| `npm run test:e2e`      | Build the app, serve it from a sub-folder and test in a browser |
| `npm run test:perf`     | Measure how long dragging takes in the built app                |
| `npm run screens`       | Take the images in `openspec/design/screens/` from the app      |

While working, `npm run test:watch` runs tests again as files change, and `npm run test:coverage` shows which code they reach.

## Structure

```
src/
  engine/       Plain TypeScript, no DOM or React: rules, explanations, export
  scenes/       The scenes the lab can show, one file each
  state/        Store, history, saving, commands
  stage/        Stage, boxes, overlays, 3D scene, toolbar
  panels/       Layer tree, properties, explanation, scene introduction
  shell/        App layout, top bar, help, shortcuts
  ui/           Shared controls and icons, one folder each
  styles/       Design tokens, reset, mixins
  i18n/         The catalogue of texts
  test/         Helpers for tests that render the app
tests/
  helpers/      Helpers that every kind of test can use
  repo/         Tests of the lint rules, the writing and the file layout
e2e/            Browser tests of the whole app
  helpers/      Helpers for these tests
  perf/         Benchmarks
  screens/      Takes the design images
docs/           Conventions and README assets
openspec/       Specs, design files and the roadmap
```

Unit and component tests sit next to the file they test. `*.test.ts` runs in Node, and `*.test.tsx` renders the component in a real browser. [`docs/conventions.md`](docs/conventions.md) describes the other kinds of tests, where files belong, how to name tests, and which rules are checked.
