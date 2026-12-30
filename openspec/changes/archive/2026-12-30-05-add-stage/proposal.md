# Proposal

## Why

The lab is only convincing if the browser itself decides what covers what. This change draws the scene with real CSS and proves that the app does not interfere.

## What Changes

- Show the starting scene: a header, a card with a trapped modal, and two sections.
- Render every box as a real element with its own `position`, `z-index` and options.
- Make fixed, absolute and sticky boxes anchor and scroll as they do on a real page.
- Label each box, and make it reachable by keyboard and screen reader.
- Check in a browser that only the user's own settings, and three approved ancestors, create stacking contexts.
- **Approve three ancestors that do create one:** the app shell (`isolation`) keeps messages above everything else; the Stage frame (`contain`, plus a scale when zoomed) makes `position: fixed` anchor to the Stage; the Stage (`isolation`) keeps outlines above demo boxes.

**Depends on:** `04-add-design-system`.

## Capabilities

### New Capabilities

- `stage-rendering`: real CSS on real elements, containing blocks, and the stacking integrity rules.

### Modified Capabilities

None.

## Impact

- **Code:** `src/state/` (store), `src/stage/`, `src/engine/` (box CSS, containing blocks).
- **Dependencies:** none.
