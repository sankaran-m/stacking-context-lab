# Spec Delta

## MODIFIED Requirements

### Requirement: Summary of the selected box

The Explain view SHALL state whether the selected box is covered, and what its offsets are measured from. If its parent cuts off part of it, the title SHALL say that instead of naming covering boxes. A `fixed` child SHALL instead be described as trapped in its parent or not. With nothing selected, the view SHALL ask the user to select a box.

#### Scenario: Header selected

- **WHEN** Header is selected in the starting scene
- **THEN** the title is "Nothing covers Header" and the text is "Positioned from the viewport, so it stays put when you scroll."

#### Scenario: Modal selected

- **WHEN** Modal is selected in the starting scene
- **THEN** the title is "Modal is trapped in Card"

#### Scenario: Nothing selected

- **WHEN** the selection is cleared
- **THEN** the Explain view reads "Nothing selected" and "Select a box to see what’s covering it and why."
- **AND** the CSS view reads "Nothing selected" and "Select a box to see its CSS."

#### Scenario: Cut off

- **WHEN** Menu is selected in the scene "Cut-off menu"
- **THEN** the title is "Menu is cut off by Panel" and the text is "Positioned from its parent, Panel."

### Requirement: What covers what

The view SHALL list boxes that overlap the selected box by more than 1px, separated into those covering it and those it covers. Boxes that win or lose for the same reason SHALL share one entry. A child simply resting on its parent SHALL NOT be listed. Only the visible part of a box SHALL count, without what its parent cuts off.

#### Scenario: Modal in the starting scene

- **WHEN** Modal is selected
- **THEN** there is one "Covered by Header" entry, and Card is not listed as covered

#### Scenario: Nothing overlaps

- **WHEN** the selected box A overlaps nothing
- **THEN** the view reads "Nothing overlaps A at the moment. Drag it over another box, or scroll the Stage."

#### Scenario: Part that is cut off

- **WHEN** Menu is selected in the scene "Cut-off menu", where its missing part would reach over Details
- **THEN** Details is not listed

### Requirement: Fixes that work

The view SHALL offer one-click fixes for covered, trapped and cut-off boxes. Each SHALL be tested on a copy of the scene first and offered only if it works. Each covering entry SHALL show at most three, none of them twice, and SHALL leave out the fixes that are already offered for a trapped box. Applying one SHALL keep every box where it is on screen, as far as possible, and SHALL be one undoable step.

#### Scenario: Focus after a fix

- **WHEN** the user presses a fix with the keyboard, and the fix is not needed any more
- **THEN** keyboard focus moves to the view

#### Scenario: Fixes for Modal

- **WHEN** Modal is selected in the starting scene
- **THEN** the fixes are "Set Card to z-index: auto", "Move Modal to the Stage" and "Set Card to z-index: 11", and each one puts Modal above Header
