# Stacking Context Lab

An interactive CSS playground for `z-index` and stacking contexts. Arrange boxes that the browser paints with real CSS, and see which one is on top, why, and how to change it.

It runs entirely in the browser. Built with React, TypeScript, Vite and SCSS Modules.

## Getting started

Needs Node 26 or later.

```sh
npm ci
npx playwright install chromium --only-shell # once, for the tests
npm run dev
```

## Scripts

| Command                | What it does                                                    |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Start the development server                                    |
| `npm run build`        | Check types and build into `dist/`                              |
| `npm run preview`      | Serve the build                                                 |
| `npm run check`        | Run every check below, as needed before a change is finished    |
| `npm run format:check` | Check formatting. `npm run format` fixes it                     |
| `npm run lint`         | Run ESLint on scripts and Stylelint on styles                   |
| `npm test`             | Run the unit and component tests                                |
| `npm run test:e2e`     | Build the app, serve it from a sub-folder and test in a browser |

## Structure

```
src/
  engine/    Plain TypeScript, no DOM or React: rules, explanations, export
  scenes/    The scenes the lab can show, one file each
  state/     Store, history, saving, commands
  stage/     Stage, boxes, overlays, 3D scene, toolbar
  panels/    Layer tree, properties, explanation, scene introduction
  shell/     App layout, top bar, messages, help, shortcuts
  ui/        Shared controls and icons
  styles/    Design tokens, reset, mixins
e2e/         Browser tests of the whole app
openspec/    Specs, design files and the roadmap
```

Unit and component tests sit next to the file they test. `*.test.ts` runs in Node, and `*.test.tsx` renders the component in a real browser. Helpers for tests are in `__tests__/` folders.

## The one rule

The app must never create a stacking context by accident, or the lab would teach something false. Stylelint blocks every property that can create one, except in folders that never contain a demo box. An approved exception needs a `stylelint-disable` comment that gives the reason.

## Specs

Work follows [OpenSpec](https://github.com/Fission-AI/OpenSpec). [`openspec/ROADMAP.md`](openspec/ROADMAP.md) lists the changes in order.
