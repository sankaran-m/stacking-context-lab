# Proposal

## Why

Many stacking bugs come from values that do nothing, such as `z-index` on a `static` box. The panel lets users change every value, and says at once when one is ignored.

## What Changes

- Edit name, parent, colour, position, `z-index`, stacking options, offsets, size and display.
- Explain what the current `z-index` does, or why it does nothing.
- Keep boxes and their children in place when a change moves their anchor.
- Type values, or drag a label to change them.

**Depends on:** `08-add-layer-tree`.

## Capabilities

### New Capabilities

- `properties-panel`: fields, limits, value scrubbing, inline notes, and changes that keep boxes in place.

### Modified Capabilities

None.

## Impact

- **Code:** `src/panels/`, `src/ui/` (form controls), `src/state/` (position and option changes).
- **Dependencies:** none.
