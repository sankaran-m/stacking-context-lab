# Tasks

## 1. Shared menu component

- [x] 1.1 Add `src/ui/ContextMenu/` wrapping `@base-ui/react` menu primitives with popover tokens, submenus, checkbox items, destructive item styling and unit tests
- [x] 1.2 Add a shared menu item builder that reuses existing undoable commands from `src/state/` for box and Stage targets

## 2. Stage, 3D and Layers integration

- [x] 2.1 Wire right-click and `Shift+F10` / `ContextMenu` on the 2D Stage boxes, empty Stage space and 3D sheets; ignore `contextmenu` during active drag/resize gestures
- [x] 2.2 Wire right-click and keyboard context menu on Layers tree rows, reusing inline rename
- [x] 2.3 Update `src/i18n/en.json` and `openspec/design/wording.md` together; verify `en.test.ts` passes

## 3. Checks

- [x] 3.1 Add component/integration tests covering selection on open, Escape focus return, top-layer backdrop access, disabled boundaries, undo and `findContexts` while open
- [x] 3.2 Add Playwright end-to-end tests for right-clicking boxes, Stage empty space, Layer rows and keyboard opening
