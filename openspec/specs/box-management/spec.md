# box-management Specification

## Purpose

Defines how users add, duplicate, delete and reorder demo boxes, and the Stage toolbar that offers these actions.

## Requirements

### Requirement: Stage toolbar

A toolbar over the Stage SHALL offer "Box" to add a box and "Child" to add a child. "Child" SHALL be unavailable when nothing is selected. The toolbar SHALL paint above every demo box.

#### Scenario: Nothing selected

- **WHEN** the selection is cleared
- **THEN** "Child" is disabled, its tooltip reads "Select a box first", and screen readers get the same reason

#### Scenario: Box under the toolbar

- **WHEN** a box with `z-index: 2147483647` is under the toolbar
- **THEN** the toolbar is fully visible and its buttons can be clicked

### Requirement: Adding boxes

Adding a box SHALL place a 200 × 200 `absolute` box with `z-index: 1` in the visible part of the Stage and select it. Names SHALL use the first free of Box A to Box Z, then Box 27 onward. Adding a child SHALL target the selected box, or its parent if a child is selected. A new box SHALL follow the same limits as a box that is moved, so it never starts outside the Stage canvas.

#### Scenario: Add a box, then two children

- **WHEN** the user adds a box and presses "Child" twice in the starting scene
- **THEN** Box A is at 256, 204, with Child 1 at 16, 48 and Child 2 at 52, 80, both 112 × 112

#### Scenario: Child of a static parent

- **WHEN** a child is added to Section 1
- **THEN** the child is `relative` at 0, 0, because Section 1 cannot anchor an `absolute` child

### Requirement: Placing new boxes

A new box SHALL be placed 80px right and 60px down from the visible corner of the Stage, plus 44px and 36px for each box already on the Stage, starting over after every sixth. A new child SHALL be placed at 16, 48, plus 36px and 32px for each child already there. A new box SHALL take the palette colour one place after the number of boxes on the Stage, and a new child the colour two places after its parent's, plus one for each child already there.

#### Scenario: Three boxes in a row

- **WHEN** the user adds three boxes in the starting scene
- **THEN** Box A is purple at 256, 204, Box B is teal at 300, 240, and Box C is gray at 80, 60

### Requirement: Duplicating

Duplicating SHALL insert a copy directly after the original, with its children, a "copy" suffix, a name cut to 40 characters, and an offset of 24px right and down unless it is `static`, or less where a movement limit stops it. A long name SHALL be shortened before the suffix, so that "copy" stays readable. The copy SHALL be selected. Ctrl+D SHALL duplicate the selected box once for each key press. If the original has keyboard focus on the Stage, the copy SHALL take it over.

#### Scenario: Duplicate Card

- **WHEN** Card at 0, 110 is duplicated
- **THEN** "Card copy" follows Card in the DOM, at 24, 134 and contains a copy of Modal

#### Scenario: Move the copy

- **WHEN** Card has focus on the Stage and the user presses Ctrl+D and then Right
- **THEN** "Card copy" moves by 4px, and Card stays in place

#### Scenario: Undo a focused copy

- **WHEN** the user then undoes both changes, which removes the copy
- **THEN** focus moves to the Stage region

### Requirement: Deleting

Delete or Backspace on a focused box SHALL remove it with its children and show a message with Undo. Afterwards the parent SHALL be selected, or for a box on the Stage, the next box, or the previous one if there is no next.

#### Scenario: Selection after deleting

- **WHEN** the user deletes Modal, and later deletes Section 2, the last box
- **THEN** Card is selected after the first deletion and Section 1 after the second

#### Scenario: Focus after deleting

- **WHEN** the user presses Delete on a focused box on the Stage
- **THEN** focus moves to the Stage region

#### Scenario: Room given back

- **WHEN** a child that made its parent grow to the left is deleted
- **THEN** the parent returns to its earlier size and place

### Requirement: Undo from a message

Undo in a message SHALL reverse the change that message describes. The message SHALL close as soon as any other change is made, undone or redone.

#### Scenario: Another change after deleting

- **WHEN** the user deletes Section 2 and then nudges Card
- **THEN** the "Section 2 deleted" message closes, and Ctrl+Z reverses the nudge first

### Requirement: Reordering

`[` and `]` SHALL move the selected box one place earlier or later among its siblings. Keyboard focus SHALL stay on the moved item.

#### Scenario: Two key presses in a row

- **WHEN** Header has focus on the Stage and the user presses `]` twice
- **THEN** Header moves two places later, and still has focus
