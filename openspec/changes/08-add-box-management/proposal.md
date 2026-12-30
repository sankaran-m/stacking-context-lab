# Proposal

## Why

The starting scene shows one problem. To explore their own, users need to build scenes, and to change the DOM order that decides ties.

## What Changes

- Add a Stage toolbar for new boxes and children.
- Duplicate, delete and reorder boxes from the keyboard.
- Offer Undo in the message after deleting, tied to that change only.

**Depends on:** `07-add-history-and-saving`.

## Capabilities

### New Capabilities

- `box-management`: adding, duplicating, deleting and reordering boxes, and the Stage toolbar.

### Modified Capabilities

None.

## Impact

- **Code:** `src/stage/` (toolbar), `src/state/` (commands).
- **Dependencies:** none.
