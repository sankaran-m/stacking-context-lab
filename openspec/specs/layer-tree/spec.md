# layer-tree Specification

## Purpose

Defines the Layers panel: a list of all boxes in DOM order that users can navigate, fold, rename, reorder and re-parent by mouse or keyboard.

## Requirements

### Requirement: Layer list

The panel SHALL list the Stage first, then every box in DOM order with children indented under their parent. Each row SHALL show the box's colour, name, position and `z-index`, except that a `static` box with `auto` shows only its position, and a box in the top layer shows "top layer" instead of the `z-index`. A child in the top layer SHALL stay under its parent.

#### Scenario: Starting scene

- **WHEN** the starting scene is shown
- **THEN** the rows are Stage "block", Header "fixed 10", Card "relative 1", Modal "fixed 9999", Section 1 "static" and Section 2 "static"

#### Scenario: Modal as a dialog

- **WHEN** Modal is opened as a `dialog`
- **THEN** its row is still under Card and reads "fixed top layer", without a lock

### Requirement: Layer status marks

A row SHALL show a stacking-context icon when its box creates one, a lock when the box is a `fixed` child trapped by its parent, and a highlighted rail when its parent is a stacking context. A key below the list SHALL explain the icons and the row order.

#### Scenario: Freeing Modal

- **WHEN** Card has `z-index: auto` instead of 1
- **THEN** Modal's row has no lock and no highlighted rail, and still has its stacking-context icon

### Requirement: Keyboard navigation

Up, Down, Home and End SHALL move selection and focus through visible rows. Right SHALL open a folded box or move to its first child. Left SHALL fold an open box, move from a child to its parent, or move to the Stage. Only the selected row SHALL be a Tab stop.

#### Scenario: Walking the tree

- **WHEN** Card's row has focus and the user presses Right, Left, Left, Left
- **THEN** the selection is Modal, then Card, then Card folded, then the Stage

### Requirement: Folding

Boxes with children SHALL be foldable. Folding a parent whose child is selected SHALL select the parent. Selecting a hidden child SHALL open its parent.

#### Scenario: Fold with a selected child

- **WHEN** Modal is selected and the user folds Card
- **THEN** Card is selected and Modal's row is hidden

#### Scenario: Folds are kept

- **WHEN** the user folds Card and reloads
- **THEN** Card is still folded

### Requirement: Renaming

Double-clicking a row, or pressing F2 or Enter on it, SHALL open a name field with its text selected. Names SHALL update everywhere on each key press, up to 40 characters, and an empty name SHALL become "Untitled". Enter, Escape or leaving the field SHALL close it and keep the typed name.

#### Scenario: Rename by keyboard

- **WHEN** the user presses F2 on Header, types "Nav" and presses Enter
- **THEN** the box is named "Nav" in every panel, and its row has focus

#### Scenario: Empty name

- **WHEN** the user clears the name and presses Enter
- **THEN** the box is named "Untitled"

### Requirement: Drag and drop

Dragging a row SHALL show whether it will land before, after or inside the target. A childless box dropped on the middle half of a top-level row SHALL become its child. A box with children SHALL only be reordered on the Stage. Dropping on the Stage row SHALL move the box to the end of the Stage.

#### Scenario: Drop inside

- **WHEN** Section 2 is dropped on the middle of Section 1's row
- **THEN** Section 2 becomes a child of Section 1

#### Scenario: Box with children

- **WHEN** Card, which contains Modal, is dragged over the middle of Header's row
- **THEN** only a position before or after Header is offered

### Requirement: Moving between parents

Users SHALL be able to move a childless box into another top-level box or out to the Stage. A `relative`, `absolute` or `fixed` box SHALL stay where it was on screen. A `static` or `sticky` box SHALL keep its offsets and take its place in the new container. A message with Undo SHALL name the new parent. Boxes SHALL nest one level deep only.

#### Scenario: Move Modal out

- **WHEN** Modal is moved out of Card to the Stage
- **THEN** it is last in the layer list, keeps its place on screen, and the message reads "Modal moved to the Stage"

#### Scenario: Nesting too deep

- **WHEN** an attempt is made to move Card, which contains Modal, into Header
- **THEN** nothing changes, and the message reads "Card has children of its own, so it can’t go inside another box"

### Requirement: Changing between box and child

A child moved out to the Stage SHALL become a top-level box of at least 120 × 80 and keep its solid colour. A top-level box moved into a parent SHALL lose its isolation, opacity, transform, filter, `overflow` and `display` settings, because children do not have them.

#### Scenario: Small child moved out

- **WHEN** a child of 48 × 40 is moved out to the Stage
- **THEN** it becomes 120 × 80

#### Scenario: Box with opacity moved in

- **WHEN** a childless box with opacity on is moved into another box
- **THEN** its opacity is 1, and the panel offers no option switches for it

### Requirement: Finding a box from its row

Pointing at a row SHALL outline its box on the Stage. Selecting a row SHALL scroll the Stage to its box if needed, leaving 40px above and to the left. Selecting a box on the Stage SHALL scroll its row into view. If no part of the box is inside the visible frame and scrolling cannot reach it, a message SHALL offer "Bring it back". For a child that its parent holds, the message SHALL name the parent and bring that back.

#### Scenario: Fixed box out of view

- **WHEN** Modal is outside the frame and the user selects its row and presses "Bring it back"
- **THEN** the message reads "Modal is out of view", and Modal then moves fully inside it

### Requirement: Row actions and spoken names

The panel SHALL offer an "Add a box" button, and rows for top-level boxes "Add a child". The tree SHALL expose tree roles, levels, selection and folded state, and each row's name SHALL include position, `z-index`, stacking context and trapped status.

#### Scenario: Spoken name

- **WHEN** Modal's row is focused in the starting scene
- **THEN** its accessible name is "Modal, fixed, z-index 9999, stacking context, trapped in Card"

### Requirement: Shortcuts on rows

Delete or Backspace on a row SHALL delete the box and move focus to the newly selected row. `[` and `]` SHALL reorder the box and keep focus on its row. After Ctrl+D, focus SHALL move to the row of the copy.

#### Scenario: Delete from the tree

- **WHEN** Section 1's row has focus and the user presses Delete
- **THEN** Section 1 is removed, and Section 2's row is selected and has focus

#### Scenario: Reorder from the tree

- **WHEN** Header's row has focus and the user presses `]` twice
- **THEN** Header moves two places later, and its row still has focus
