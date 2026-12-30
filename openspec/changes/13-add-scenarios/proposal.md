# Proposal

## Why

The starting scene teaches one trap. Developers meet many more, and in each of them the change they try first is often the wrong one. A scene for each case lets them see the problem, find out why with the panels they already know, and learn which change is right.

## What Changes

- Add eight scenes, each about one stacking or positioning choice.
- Add a menu to the introduction strip to pick a scene.
- Say when a scene is solved, whichever way the user solved it, and what to remember from it.
- Make opening a scene one undoable step, so no change is lost without a way back.
- Reset the scene that is open, instead of always the starting scene.

**Depends on:** `12-add-explanations`.

## Capabilities

### New Capabilities

- `scenarios`: the scenes, the menu to pick one, and how the lab knows that one is solved.

### Modified Capabilities

- `scene-intro`: the strip also holds the menu and the text of a solved scene, and reset returns to the start of the open scene.

## Impact

- **Code:** `src/scenes/` (one file for each scene), `src/engine/` (the open scene in `Scene`, and questions about a scene), `src/state/` (opening, saving), `src/panels/` (strip), `src/i18n/`.
- **Dependencies:** none.
