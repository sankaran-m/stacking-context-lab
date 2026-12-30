# Proposal

## Why

Everything the lab teaches rests on one question: which box is on top, and why? This change answers it in code that can be tested completely before anything is drawn.

## What Changes

- Decide when `z-index` applies and what creates a stacking context, with every reason recorded.
- Order boxes by CSS paint levels and DOM position.
- Compare two boxes at the point where their ancestors differ, so a trapped child is represented by its parent.

**Depends on:** `01-set-up-project`.

## Capabilities

### New Capabilities

- `paint-order`: which boxes create stacking contexts, and which box paints above another.

### Modified Capabilities

None.

## Impact

- **Code:** `src/engine/`. No interface changes.
- **Dependencies:** none.
