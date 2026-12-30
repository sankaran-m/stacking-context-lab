# Proposal

## Why

Moving boxes over each other is how users discover what covers what. Parents grow around their children so that experimenting never pushes a box out of its container.

## What Changes

- Select boxes by pointer or keyboard, with an outline that is always visible.
- Drag boxes, or move them with the arrow keys, within sensible limits.
- Resize from eight handles, with snapping and kept proportions.
- Grow parents to contain their children, and shrink them back.
- Explain why `static` boxes do not move, and offer to change them.

**Depends on:** `06-add-app-shell`.

## Capabilities

### New Capabilities

- `box-movement`: selecting, moving and resizing boxes, and their limits.
- `parent-auto-expansion`: how a parent grows and shrinks around its children.

### Modified Capabilities

None.

## Impact

- **Code:** `src/engine/` (move, growth and resize maths), `src/state/` (commands), `src/stage/` (gestures, outline, handles).
- **Dependencies:** none.
