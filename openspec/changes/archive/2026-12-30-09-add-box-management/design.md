# Design

## Context

Boxes nest one level deep. An `absolute` child only makes sense if its parent can anchor it.

## Goals / Non-Goals

**Goals:**

- New boxes appear where the user is looking, with useful defaults.

**Non-Goals:**

- Moving boxes between parents, which comes in `10-add-layer-tree`.
- View controls in the toolbar, which come in `16-add-3d-and-zoom`.

## Decisions

### 1. Undo messages belong to one history step

The message remembers the step it describes and closes as soon as history moves on. Its Undo button can therefore never reverse a different change.

### 2. Reordering keeps the element

Boxes keep their React keys, so a reordered box is the same element. In a trial, React kept keyboard focus on an element that it moved.

### 3. The toolbar is outside the Stage frame

It is a sibling of the frame, which contains its own stacking, so no demo `z-index` can cover the toolbar.

### 4. New boxes are placed by moving them

A new box is drawn at the visible corner, in its parent or over its original, and then moved by its offset with the same function that dragging uses. Limits and room in the parent therefore work the same everywhere.

### 5. Focus never gets lost with a box

The Stage remembers which box has focus. When that box is gone, whether deleted or undone, focus moves to the Stage region. After Ctrl+D it moves to the copy, because the copy is selected and the next key should act on it.

## Risks / Trade-offs

- [Many boxes could slow the Stage] → The 40-box budget from `07-add-box-movement` still applies.
