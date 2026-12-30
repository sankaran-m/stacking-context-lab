# Contributing

Thanks for contributing to Stacking Context Lab. All participants are expected to follow the [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

## Before you start

Read [`docs/conventions.md`](docs/conventions.md). It is the single source of truth for:

- Folder layout and import boundaries
- Test types, naming and placement
- TypeScript, styling and lint rules
- Design files that must stay in sync with code and tests

## Local setup

Needs Node 26 or later.

```sh
npm ci
npx playwright install chromium --only-shell # once, for browser and e2e tests
npm run dev
```

## Making a change

1. Open a [GitHub issue](https://github.com/sankaran-m/stacking-context-lab/issues) to report a bug or propose a larger change.
2. Create a branch for your change.
3. Keep user-facing text in `src/i18n/en.json` and update `openspec/design/wording.md` together.
4. Keep changes aligned with "The one rule" in [`docs/conventions.md`](docs/conventions.md) so the app never creates accidental stacking contexts.
5. Follow the [OpenSpec](https://github.com/Fission-AI/OpenSpec) workflow for planned changes in `openspec/changes/`.

## Checks before opening a pull request

Run the full check suite:

```sh
npm run check
```

If your change affects how the app looks, also run:

```sh
npm run screens
```

Inspect every updated image in `openspec/design/screens/` before committing.

## Reporting issues

Use [GitHub Issues](https://github.com/sankaran-m/stacking-context-lab/issues) for bugs, feature requests and documentation updates. Include steps to reproduce, expected behavior and what you saw instead.
