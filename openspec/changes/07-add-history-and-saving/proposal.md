# Proposal

## Why

People learn by trying things that might break the scene. They need to go back safely, and to find their work again later.

## What Changes

- Undo and redo up to 200 steps, with quick repeated changes grouped into one.
- Save the scene, selection and view settings whenever they change.
- Check saved data before using it, and keep working if the browser blocks storage.

**Depends on:** `06-add-box-movement`.

## Capabilities

### New Capabilities

- `history-and-persistence`: undo, redo and saving in the browser.

### Modified Capabilities

None.

## Impact

- **Code:** `src/state/`, top bar buttons in `src/shell/`.
- **Data:** one entry in the browser's local storage. Nothing leaves the device.
- **Dependencies:** none.
