# context-menu Specification

## Purpose

Defines right-click and keyboard context menus for boxes on the Stage, sheets in the 3D view, rows in the Layers tree and empty space on the Stage.

## Requirements

### Requirement: Opening a box context menu

Right-clicking a box on the Stage, a sheet in the 3D view, or a row in the Layers tree SHALL select that box and open a context menu at the pointer without showing the browser's default menu. Pressing `Shift+F10` or `ContextMenu` with focus on a box or layer row SHALL open the same menu anchored to that element. Pressing `Escape` SHALL close the menu and return focus to where it opened.

#### Scenario: Right-click a box on the Stage

- **WHEN** the user right-clicks Header on the Stage while Modal is selected
- **THEN** Header is selected, the browser menu does not open, and the box context menu appears with actions for Header

#### Scenario: Keyboard context menu

- **WHEN** Card has keyboard focus on the Stage and the user presses `Shift+F10`
- **THEN** the box context menu opens for Card, and pressing `Escape` closes it and returns focus to Card

#### Scenario: Behind a dialog backdrop

- **WHEN** Modal is opened as a `dialog` and the user right-clicks Header behind the backdrop
- **THEN** Header is selected and its context menu opens in front of Modal

### Requirement: Box menu actions

The box context menu SHALL reuse existing undoable commands for creating, reordering, reparenting, stacking, renaming and deleting boxes. Unavailable actions SHALL be disabled or omitted according to the box type and position.

#### Scenario: Parent actions

- **WHEN** the user opens the menu for Card (a parent with children)
- **THEN** "Add a child", "Duplicate", "Rename", "Top layer" and "Delete" are available, and "Move into" is disabled or omitted because Card has children

#### Scenario: Child actions

- **WHEN** the user opens the menu for Modal (a child of Card)
- **THEN** "Move to Stage", "Top layer" (`Off`, `dialog`, `popover`), "Portal", "Duplicate", "Rename" and "Delete" are available, and choosing "Move to Stage" moves Modal to the Stage as one undoable step

#### Scenario: Reorder boundaries

- **WHEN** the user opens the menu for the first box on the Stage
- **THEN** "Move earlier in the DOM" is disabled

### Requirement: Stage menu on empty space

Right-clicking empty space on the Stage SHALL open a menu with "Add a box", "Show stacking contexts", "Switch to 3D" (or "Switch to 2D") and "Reset the scene" without clearing the current selection. In the 3D view, "Show stacking contexts" SHALL be disabled.

#### Scenario: Empty canvas

- **WHEN** Modal is selected and the user right-clicks empty space on the Stage
- **THEN** Modal stays selected and the Stage menu opens

#### Scenario: Disabled outline toggle in 3D

- **WHEN** the user opens the Stage menu in the 3D view
- **THEN** "Show stacking contexts" is disabled

### Requirement: Context menu adds no stacking context

Opening or closing the context menu SHALL NOT add any stacking context to demo boxes or the Stage frame.

#### Scenario: Integrity check while open

- **WHEN** the box context menu is open for Card
- **THEN** the integrity check on the Stage frame reports only the approved ancestors and the scene's own stacking contexts
