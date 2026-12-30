# Proposal

## Why

A menu that ends at the edge of its panel looks covered, so developers raise its `z-index`, and nothing happens. The panel cuts it off with `overflow`, which no `z-index` can change. The lab has to show both cases, and say which one it is.

## What Changes

- Let a box on the Stage cut off its content with `overflow: clip`.
- Keep such a box at its own size, instead of growing around its children.
- Say when a box is cut off, by which parent, and offer fixes that work.
- Mark the missing part on the Stage in a different way than a covered part.
- Add the scene "Cut-off menu".

**Depends on:** `13-add-scenarios`.

## Capabilities

### New Capabilities

- `clipping`: boxes that cut off their content, how the lab explains it, and a scene about it.

### Modified Capabilities

- `parent-auto-expansion`: a parent that cuts off its content does not grow.
- `box-movement`: such a parent can be made smaller than its children need.
- `explanation-panel`: only the visible part of a box covers something or is covered, and a cut-off box has its own title and fixes.
- `layer-tree`: a box that moves into another one loses this setting too.
- `scenarios`: one more scene in the menu.

## Impact

- **Code:** `src/engine/` (model, growth, explanations, CSS), `src/stage/`, `src/panels/`, `src/state/`, `src/scenes/`.
- **Dependencies:** none.
