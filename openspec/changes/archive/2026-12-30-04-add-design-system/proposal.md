# Proposal

## Why

Every screen from here on needs buttons, fields, menus and messages. With one set of shared parts and one palette, the app looks consistent, works with a keyboard everywhere, and has less code of its own to maintain.

## What Changes

- Use Vercel's Geist palette in OKLCH, for the interface and for demo boxes.
- Build the shared controls in the style of shadcn/ui, on top of Base UI.
- Block colors written outside the theme.
- Check contrast in both themes.

**Depends on:** `03-add-i18n`.

## Capabilities

### New Capabilities

- `design-system`: colors, contrast, keyboard use of shared controls, and what popups may not affect.

### Modified Capabilities

None.

## Impact

- **Code:** `src/styles/`, `src/ui/`. Demo box colors get new names in the engine, the catalogue and the expected results.
- **Dependencies:** `@base-ui/react` (MIT), about 70 KB compressed with every control in use.
