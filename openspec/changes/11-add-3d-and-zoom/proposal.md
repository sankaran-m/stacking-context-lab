# Proposal

## Why

Paint order is a stack, but a flat Stage hides it. A 3D view shows the order at a glance, outlines show where each stacking context begins, and zoom makes room for larger scenes.

## What Changes

- Add a 3D view that lifts each box by its place in the paint order.
- Add outlines around every stacking context.
- Zoom the Stage from 50% to 200%, or fit it to the window.

**Depends on:** `10-add-explanations`.

## Capabilities

### New Capabilities

- `stage-views`: stacking-context outlines, the 3D view and zoom.

### Modified Capabilities

None.

## Impact

- **Code:** `src/stage/`.
- **Dependencies:** none.
