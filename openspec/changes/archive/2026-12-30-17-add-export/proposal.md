# Proposal

## Why

Users want to try what they learned in their own code, or share a scene in a bug report. This change lets them copy it, and then checks the finished app as a whole.

## What Changes

- Copy the CSS of the selected box.
- Copy the whole scene as one HTML page that behaves the same without the lab.
- Run the final checks on the complete app.

**Depends on:** `16-add-3d-and-zoom`.

## Capabilities

### New Capabilities

- `code-export`: copying CSS and a standalone HTML page.

### Modified Capabilities

- `stage-rendering`: a sticky box inside a fixed one sticks to the Stage frame, as it sticks to the window on a real page.

## Impact

- **Code:** `src/engine/` (export), `src/shell/` (top bar), `src/panels/`.
- **Dependencies:** none.
