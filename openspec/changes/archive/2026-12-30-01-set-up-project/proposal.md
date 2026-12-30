# Proposal

## Why

The lab must never create a stacking context by accident, and that is easy to break with one line of CSS. The rules that prevent it need to exist before the first component is written, together with strict types and tests.

## What Changes

- Turn on strict TypeScript explicitly, with checked array access.
- Set the browsers that the CSS is built for, and build so the app works from any folder of a site.
- Add lint rules that block stacking-context properties in Stage styles and keep the calculation code independent of React.
- Add unit tests and browser tests, including a runner for the expected results in `openspec/design/`.
- Add colour and size tokens, a style reset and a self-hosted Inter font.

**Depends on:** nothing.

## Capabilities

### New Capabilities

None. This change adds tooling only, so it sets `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- **Code:** `src/styles/`, folder structure under `src/`, tests and config files. It builds on the empty Vite, React, TypeScript and SCSS project in this folder.
- **Runtime dependencies:** `@fontsource-variable/inter`.
- **Development dependencies:** Vitest, Playwright, and Stylelint with `postcss-scss`, which lets it read SCSS.
- **Browsers:** Chrome and Edge 123+, Safari 17.5+, Firefox 128+.
