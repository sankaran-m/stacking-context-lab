# Design

## Context

Boxes nest one level deep. An `absolute` child only makes sense if its parent can anchor it.

## Goals / Non-Goals

**Goals:**

- New boxes appear where the user is looking, with useful defaults.

**Non-Goals:**

- Moving boxes between parents, which comes in `09-add-layer-tree`.
- View controls in the toolbar, which come in `12-add-3d-and-zoom`.

## Decisions

### 1. Undo messages belong to one history step

The message remembers the step it describes and closes as soon as history moves on. Its Undo button can therefore never reverse a different change.

### 2. Reordering keeps the element

Boxes keep their React keys, so a reordered box is the same element. In a trial, React kept keyboard focus on an element that it moved.

### 3. The toolbar is outside the Stage frame

It is a sibling of the frame, which contains its own stacking, so no demo `z-index` can cover the toolbar.

## Risks / Trade-offs

- [Many boxes could slow the Stage] → The 40-box budget from `06-add-box-movement` still applies.
