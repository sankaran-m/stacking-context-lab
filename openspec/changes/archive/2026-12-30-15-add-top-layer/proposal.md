# Proposal

## Why

Browsers now have an answer to most trapped modals and menus: `<dialog>` and `popover` open a box in the top layer, in front of everything, whatever its parent does. Developers need to see what this changes, and when a `z-index` is still the better choice.

## What Changes

- Let any box open in the top layer, as `dialog` or as `popover`.
- Show such a box in front of everything on the Stage, but never over the panels of the lab.
- Say in the CSS view how a real page opens the box, and that the lab draws it in its own way.
- Compare the result with a real dialog and a real popover in an automatic test.
- Add the scene "Modal and menu".

**Depends on:** `14-add-clipping`.

## Capabilities

### New Capabilities

- `top-layer`: boxes that open in the top layer, how the lab draws and explains them, and a scene about when to use them.

### Modified Capabilities

- `paint-order`: the top layer is in front of every level, and ignores `z-index` and the parent.
- `stage-rendering`: where a box in the top layer is in the DOM, and what it shows.
- `explanation-panel`: a box in the top layer is never trapped, and has its own text.
- `layer-tree`: its row shows the top layer instead of the `z-index`.
- `scenarios`: one more scene in the menu.

## Impact

- **Code:** `src/engine/` (model, paint order, anchors, explanations, CSS), `src/stage/`, `src/panels/`, `src/state/`, `src/scenes/`.
- **Dependencies:** none.
