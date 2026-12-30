# Design

## Context

The Layers panel from `06-add-app-shell` has only its heading.

## Goals / Non-Goals

**Goals:**

- Everything in the tree works from the keyboard except dragging. The Parent field in `11-add-properties-panel` covers that case.

**Non-Goals:**

- Nesting deeper than one level.
- Dragging rows on touch screens, where the browser's drag and drop does not work.

## Decisions

### 1. A flat list with levels

Rows are siblings with `aria-level`, not nested lists. Keyboard movement and drop positions then follow the visible order directly.

### 2. Re-parenting measures before and after

The command records where the box is on screen, moves it in the scene, probes the new position, and corrects the offsets by the difference.

### 3. The browser's own drag and drop

It gives a drag image, scrolling and cancelling for free. Drop rules are pure functions, so they can be unit tested.

### 4. Drop places belong to rows, not to gaps

The upper and lower quarter of a row mean before and after it, and the middle means inside. After an open box, the line is drawn under its last child, because that is where the box will be.

### 5. "Add a child" is at the edge of its row

It appears under the pointer. In the middle of the row, a click meant to select the box would add a child instead.

## Risks / Trade-offs

- [Renaming updates on every key press, which could steal focus] → The rename field keeps its own identity while its row updates. A test types a full name.
