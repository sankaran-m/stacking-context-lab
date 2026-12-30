# history-and-persistence Specification

## Purpose

Defines how changes to the scene are undone and redone, and what is saved in the browser and restored on the next visit.

## Requirements

### Requirement: Undo and redo

Every change to boxes or the Stage's display SHALL be undoable and redoable, up to the last 200 steps. A new change SHALL clear the redo steps. Changing only the selection or the view SHALL NOT create a step.

#### Scenario: Undo and redo a move

- **WHEN** the user drags Card 40px right, undoes, and redoes
- **THEN** Card's left value is 40, then 0, then 40

#### Scenario: Selecting is not a step

- **WHEN** the user selects three boxes in turn
- **THEN** undo is still unavailable

### Requirement: Undo and redo controls

Top bar buttons SHALL undo and redo, and be disabled when there is nothing to undo or redo. Ctrl+Z SHALL undo, and Ctrl+Shift+Z or Ctrl+Y SHALL redo.

#### Scenario: Buttons follow the history

- **WHEN** the lab opens, the user nudges Card, and then presses Ctrl+Z
- **THEN** both buttons are disabled, then only undo is enabled, then only redo is enabled

### Requirement: Grouped steps

One drag or one resize SHALL be one step. Repeated changes of the same kind to the same box, each within one second of the last, SHALL be one step.

#### Scenario: Five nudges

- **WHEN** the user presses Right five times quickly on Card and then undoes once
- **THEN** Card is back where it started

### Requirement: Undo during a gesture

Undoing or redoing during a drag or resize SHALL end that gesture without leaving the box partly moved.

#### Scenario: Undo while dragging

- **WHEN** the user presses undo while dragging Card, and keeps moving the pointer
- **THEN** Card stops following the pointer, and the scene matches the restored step

### Requirement: Saving

The scene, the selection and every view setting SHALL be saved in the browser whenever they change. Undo history and scroll position SHALL NOT be saved.

#### Scenario: Reload after a change

- **WHEN** the user moves Card to left 50 and reloads
- **THEN** Card is at left 50, and undo is unavailable

#### Scenario: Reload after changing only the view

- **WHEN** the user selects Header, widens the inspector to 336px and reloads
- **THEN** Header is selected and the inspector is 336px wide

### Requirement: Checking saved data

Saved data SHALL be checked in full before use. A missing setting SHALL use its default. Unreadable or invalid data SHALL be ignored, and the starting scene SHALL load with default settings.

#### Scenario: Unknown panel name

- **WHEN** the saved settings name a panel that does not exist
- **THEN** the starting scene loads with default settings and no error

#### Scenario: Unreadable data

- **WHEN** the saved entry is cut off or is not valid JSON
- **THEN** the starting scene loads with default settings and no error

#### Scenario: Setting that was never saved

- **WHEN** the saved data is valid but lacks one view setting
- **THEN** everything else is restored and that setting has its default

### Requirement: Blocked storage

If the browser blocks storage, the lab SHALL work normally without saving.

#### Scenario: Storage throws

- **WHEN** reading or writing storage fails
- **THEN** the starting scene loads, editing works, and no error is shown
