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
docs/           Conventions for code and tests
openspec/       Specs, design files and the roadmap
```

Unit and component tests sit next to the file they test. `*.test.ts` runs in Node, and `*.test.tsx` renders the component in a real browser. [`docs/conventions.md`](docs/conventions.md) describes the other kinds of tests, where files belong, how to name tests, and which rules are checked.

## The one rule

The app must never create a stacking context by accident, or the lab would teach something false. Stylelint blocks every property that can create one, except in folders that never contain a demo box. An approved exception needs a `stylelint-disable` comment that gives the reason.

The Stage shows real CSS, painted by the browser, with one exception: the top layer. A real dialog or popover covers the whole window, so it would cover the panels of the lab too. The lab draws such a box last in the frame of the Stage instead. `src/stage/top-layer.property.test.tsx` opens the same boxes for real in an `iframe` and checks that places, order and pixels are the same. The design of the change `15-add-top-layer` says when to replace this with an `iframe`.

## Specs

Work follows [OpenSpec](https://github.com/Fission-AI/OpenSpec). [`openspec/ROADMAP.md`](openspec/ROADMAP.md) lists the changes in order.

## Publishing

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs `npm run check`, builds `dist/`, and publishes to GitHub Pages on pushes to `main` or when started manually from the Actions tab. A failing check skips publishing.

To enable it in a GitHub repository:

1. Open **Settings -> Pages -> Source** and select **GitHub Actions**.
2. Push to `main` (or trigger **Publish to GitHub Pages** manually).
3. Copy the published URL from the workflow run summary into this section once the first deploy succeeds.

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for setup, workflow and pull request checks, [`AGENTS.md`](AGENTS.md) for coding agent instructions (with [`CLAUDE.md`](CLAUDE.md) pointing to it), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) for community expectations, and [`SECURITY.md`](SECURITY.md) for reporting security issues via GitHub Issues.

## License

Free to use, modify and share under the [MIT License](LICENSE).
