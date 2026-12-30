# Proposal

## Why

In component frameworks such as React, Vue and Svelte, developers often keep a tooltip, menu or modal nested inside its parent component while rendering its DOM node into `document.body` with a portal. A portal escapes the parent's stacking context, `overflow: clip` and `transform` or `filter` containing block, yet unlike the top layer it still competes with normal page `z-index` values. Developers need to see how portals compare with normal nesting and with the top layer.

## What Changes

- Let any child box turn on "Portal", rendering its DOM element at the end of the Stage canvas while keeping it nested under its parent in the Layers tree.
- Keep `z-index` active on the Stage for portaled boxes, so a higher box on the page can still cover one.
- Keep the box in the same visual place when toggling Portal on or off, as one undoable step.
- Show portaled status clearly in Properties, Layers, Explanations, the CSS view and the 3D view.
- Emit portaled boxes at the end of the page container in the standalone HTML export.
- Add a scene showing when a portal fixes clipping and trapping, and when `z-index` or the top layer is still needed.

**Depends on:** `17-add-export`.

## Capabilities

### New Capabilities

- `portal`: child boxes rendered outside their logical parent on the Stage, how the lab draws and explains them, and a scene comparing portals with the top layer.

### Modified Capabilities

- `paint-order`: a portaled child competes on the Stage in DOM order after top-level boxes, ignoring its parent's stacking context.
- `stage-rendering`: where a portaled box sits in the DOM, and that it uses real CSS with no exception.
- `explanation-panel`: a portaled child is never trapped or cut off by its logical parent, and explains its portal placement.
- `layer-tree`: a portaled child stays under its logical parent with a portal indicator.
- `code-export`: the exported HTML page renders portaled boxes at the end of the page container.
- `scenarios`: one more scene in the menu.

## Impact

- **Code:** `src/engine/` (model, paint order, anchors, clipping, growth, explanations, CSS, export), `src/stage/`, `src/panels/`, `src/state/`, `src/scenes/`.
- **Dependencies:** none.
