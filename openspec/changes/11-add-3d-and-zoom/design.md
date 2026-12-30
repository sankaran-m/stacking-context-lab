# Design

## Context

Zoom scales the Stage frame with `transform`, which creates a stacking context. The frame is already an approved exception, because `contain` creates one anyway.

## Goals / Non-Goals

**Goals:**

- Neither view changes how demo boxes stack on the 2D Stage.

**Non-Goals:**

- Editing boxes in 3D, beyond selecting them.
- Zooming towards the pointer.

## Decisions

### 1. The 3D view is a separate scene

It draws its own sheets from the stored rectangles and paint order, over the 2D Stage. Applying 3D transforms to the real boxes would create stacking contexts on them.

### 2. Zoom scales the frame, not the boxes

One `transform` on the frame scales everything together, as browser zoom does, and fixed boxes stay anchored. Pointer distances are divided by the zoom level, and outlines and handles are scaled back so they keep their size.

_Alternative:_ the CSS `zoom` property. It avoids the transform, but changes how rectangles are measured.

### 3. The 3D sheets are hidden from screen readers

The same information is in the layer tree and the explanation, which are easier to follow without sight.

## Risks / Trade-offs

- [Zoom could make measurements inexact] → Rectangles are rounded to 0.01px, and the integrity and random-scene tests also run at 125%.
