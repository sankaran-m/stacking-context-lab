# Proposal

## Why

This is the point of the lab. Seeing that a header covers a modal is not enough: users need to read why, and try a fix that works.

## What Changes

- Explain what covers the selected box and what it covers, naming the two boxes that are really compared.
- Show when a `fixed` box is trapped by its parent, and why.
- Offer one-click fixes that have been tested on a copy of the scene.
- Hatch covered areas on the Stage and show what a box is anchored to.
- Show the CSS of the selected box.
- Add a short introduction to the scene, and a reset button.

**Depends on:** `09-add-properties-panel`.

## Capabilities

### New Capabilities

- `explanation-panel`: why boxes cover each other, trapped fixed boxes, tested fixes, and hints on the Stage.
- `scene-intro`: the text that introduces the scene, and reset.

### Modified Capabilities

None.

## Impact

- **Code:** `src/engine/` (explanations, fixes), `src/panels/`, `src/stage/` (hatching and hints).
- **Dependencies:** none.
