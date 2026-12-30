# Proposal

## Why

Common actions on a box, such as moving it out to the Stage, opening it in the top layer, toggling Portal, duplicating, reordering or deleting, are spread across the Properties panel, the Stage toolbar and drag-and-drop in Layers. A right-click menu on the Stage and on layer rows puts those actions right where the user is working, and also gives keyboard users a single menu for them.

## What Changes

- Add a right-click menu on demo boxes in the Stage (and sheets in the 3D view), on empty Stage space, and on rows in the Layers tree.
- Support opening the menu from the keyboard with `Shift+F10` or the `ContextMenu` key when a box or layer row has focus.
- Offer existing undoable commands: Add child, Duplicate, Rename, Move earlier or later in the DOM, Move to Stage / Move into parent, Top layer (`Off`, `dialog`, `popover`), Portal toggle (children), and Delete.
- Offer Stage-level actions on empty canvas space: Add a box, Show stacking contexts, Switch to 2D/3D, and Reset the scene.
- Keep the menu outside the Stage frame so it never adds a stacking context to demo boxes or gets clipped by the frame.

**Depends on:** `19-add-portal`.

## Capabilities

### New Capabilities

- `context-menu`: right-click and keyboard context menus for boxes, layer rows and the Stage.

### Modified Capabilities

- `box-management`: box commands can also be invoked from the context menu.
- `layer-tree`: layer rows open the same context menu and support inline rename from it.

## Impact

- **Code:** `src/ui/ContextMenu/` (wrapper around `@base-ui/react` menu/context-menu), `src/stage/`, `src/panels/layers/`, `src/shell/`, `src/i18n/en.json`, `openspec/design/wording.md`.
- **Dependencies:** none (`@base-ui/react` is already installed).
