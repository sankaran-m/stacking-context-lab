# Design

## Context

Some actions must measure the page before they can finish. For example, giving back unused parent size needs the browser's real layout. A reducer that only maps state to state cannot do this.

## Goals / Non-Goals

**Goals:**

- Dragging back always undoes the drag exactly.
- One writer for each style property.

**Non-Goals:**

- Undo, which comes in `08-add-history-and-saving`.
- Zoom correction, which comes in `15-add-3d-and-zoom`.

## Decisions

### 1. Commands can measure in the middle of an action

`probe(draft)` puts a draft in the store inside `flushSync`. React updates the DOM, the geometry pass runs, and `probe` returns the measured rectangles before the browser paints. `commit()` then finishes the change.

I tested this in a throwaway build with StrictMode on, and measurements were correct in the middle of an action. `flushSync` must not run inside an effect or during rendering, so commands are called only from event handlers and animation frames.

_Alternatives:_ drawing the Stage outside React would leave two rendering systems. Calculating layout in JavaScript would mean reimplementing flex wrapping and sticky positioning.

### 2. Only the geometry pass writes a parent's size

React writes every other style on a box. The geometry pass sets the stored size, measures what the children need, applies the final size, and animates from the previous one. Two writers for one property would undo each other's work.

### 3. Gestures work from a snapshot

Moves and resizes are calculated from the state at the start of the gesture, once per animation frame. Resizing captures the pointer on the Stage frame, because the handles are redrawn as the box changes.

## Risks / Trade-offs

- [Measuring on every drag frame could be slow] → A budget of 8 ms per update with 40 boxes, half of a 60 Hz frame, is checked in the tasks.
