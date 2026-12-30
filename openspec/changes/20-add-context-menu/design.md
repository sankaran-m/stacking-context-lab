# Design

## Context

The app already uses `@base-ui/react` for buttons, dialogs, selects, toolbars and tooltips, and already defines commands for every box and view action in `src/state/`. The Stage also guards `onPointerDown` with `event.button !== 0`, so secondary clicks never trigger drag or resize gestures.

## Goals / Non-Goals

**Goals:**

- Fast, discoverable access to common box and Stage actions from both the Stage and the Layers tree.
- Full keyboard accessibility (`Shift+F10`, `ContextMenu`, arrow keys, Escape returning focus).
- Zero stacking contexts added to demo boxes or the Stage frame.
- Consistent undo, messages and state updates by reusing existing commands.

**Non-Goals:**

- Replacing the Properties panel for numeric fields such as `left`, `top`, `width`, `height` or `z-index`.
- Custom long-press gesture handling on touch devices (touch users already have the toolbar and Properties panel, and long-press can conflict with scrolling and selection).
- Arbitrary user-configurable shortcuts or menu plugins.

## Decisions

### 1. Build on `@base-ui/react` Menu primitives

Use a thin shared wrapper in `src/ui/ContextMenu/` styled with the existing popover tokens (`--popover`, `--popover-foreground`, `--shadow`, `--accent`, `--destructive`). Base UI renders the popup in a portal attached to `document.body`, outside `.frame`, with built-in viewport collision handling, submenu support, roving focus and Escape handling.

### 2. One shared menu model for Stage, 3D sheets and Layer rows

Create a helper that builds the menu items for a target (`box` or `stage`):

- **Box menu:**
  - `Add child` (parent boxes only; creates and selects a new child inside it)
  - `Duplicate`
  - `Rename` (opens inline rename in Layers when triggered from Layers, or focuses the Name field in Properties when triggered from the Stage)
  - Separator
  - `Move earlier in the DOM` / `Move later in the DOM` (disabled at the start or end of its sibling list)
  - `Move to Stage` (children) / `Move into...` submenu (boxes without children, listing valid top-level parents)
  - `Top layer` submenu (`Off`, `dialog`, `popover`, current choice marked)
  - `Portal` checkbox item (children only; disabled when `topLayer !== null`)
  - Separator
  - `Delete` (destructive style)
- **Stage menu (empty area):**
  - `Add a box`
  - `Show stacking contexts` (checkbox item; disabled in 3D)
  - `Switch to 3D` / `Switch to 2D`
  - Separator
  - `Reset the scene`

Note: if `20-add-context-menu` is implemented before `19-add-portal`, omit the `Portal` item until `19-add-portal` lands.

### 3. Select the target when opening

Right-clicking a box on the Stage, a sheet in 3D, or a row in Layers selects that box immediately before opening the menu, so the Inspector, outline and menu always refer to the same box. Right-clicking empty space leaves the current selection alone.

### 4. Keyboard support and focus return

Pressing `Shift+F10` or `ContextMenu` while focus is on a box, layer row or the Stage scroller opens the menu anchored to that element. Pressing `Escape` closes the menu and restores focus to the element that opened it.

### 5. Top layer and integrity safety

Because the menu popup mounts outside `.shell` and `.frame`:

- It sits in front of top-layer boxes and dialog backdrops automatically.
- `findContexts(frame)` finds no extra stacking contexts while the menu is open or closed.
- Right-clicking a box behind a `dialog` backdrop still opens that box's menu, matching left-click behavior.

### 6. Reuse existing commands

Every item invokes the existing functions in `src/state/` (`addBox`, `addChild`, `duplicateBox`, `reorderBox`, `moveBox`, `setTopLayer`, `setPortal`, `deleteBox`, `toggleContexts`, `toggle3d`, `resetScene`), keeping history, saving, toast messages and `holdInPlace` behavior identical everywhere.

## Risks / Trade-offs

- [Right-click while dragging or resizing] -> Ignore `contextmenu` events while `store.get().session.gesture !== null`.
- [Rename from the Stage when the Properties tab is closed on narrow viewports] -> Switch to the Properties tab (or Layers) and focus the input once mounted.
- [Menu covers the Stage at 390px] -> Base UI collision handling flips and shifts the popup inside the viewport.
- [Texts must stay in sync with `openspec/design/wording.md`] -> Update `wording.md` and `src/i18n/en.json` together during implementation.
