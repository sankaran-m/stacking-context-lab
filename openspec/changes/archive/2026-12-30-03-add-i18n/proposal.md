# Proposal

## Why

The lab explains itself in words, so the words matter as much as the CSS. Keeping them in one catalogue, apart from the code, lets anyone improve or translate them without touching a component. Doing this before the first text is built is much cheaper than pulling text out of components later.

## What Changes

- Add an English catalogue with the text from `openspec/design/wording.md`.
- Show text with bold names and CSS as code, without inserting HTML.
- Follow each language's own rules for plurals and lists.
- Block text written directly in components with a lint rule.
- Add a made-up test language that shows any text missing from the catalogue.

**Depends on:** `02-add-paint-order`.

## Capabilities

### New Capabilities

- `localization`: where text comes from, what is never translated, and how languages are handled.

### Modified Capabilities

None.

## Impact

- **Code:** `src/i18n/`, `src/ui/` (rich text), and a lint rule.
- **Runtime dependencies:** `i18next` and `react-i18next`, about 22 KB compressed.
