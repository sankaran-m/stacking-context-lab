# Proposal

## Why

Stacking depends on nesting and DOM order, and neither is visible on the Stage. A layer list shows both, and lets users change them.

## What Changes

- List every box in DOM order, with marks for stacking contexts and trapped boxes.
- Navigate, fold and rename by keyboard or mouse.
- Drag rows to reorder boxes or move them between parents, without moving them on screen.
- Find a box on the Stage from its row.

**Depends on:** `08-add-box-management`.

## Capabilities

### New Capabilities

- `layer-tree`: the layer list, its keyboard control, renaming, and drag and drop.

### Modified Capabilities

None.

## Impact

- **Code:** `src/panels/`, `src/state/` (re-parenting).
- **Dependencies:** none.
