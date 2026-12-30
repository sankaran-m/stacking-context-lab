# Spec Delta

## MODIFIED Requirements

### Requirement: Summary of the selected box

The Explain view SHALL state whether the selected box is covered, and what its offsets are measured from. If its parent cuts off part of it, the title SHALL say that instead of naming covering boxes. A `fixed` child SHALL instead be described as trapped in its parent or not, unless it is in the top layer. A box in the top layer SHALL be described as being there, before the text about its offsets. With nothing selected, the view SHALL ask the user to select a box.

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

#### Scenario: Box in the top layer

- **WHEN** Modal is opened as a `dialog` in the starting scene
- **THEN** the title is "Nothing covers Modal"
- **AND** the text is "Modal is in the top layer, so its parent and its z-index don’t matter. Positioned from the viewport, so it stays put when you scroll."

#### Scenario: Box on the Stage in the top layer

- **WHEN** Header is opened as a `popover`
- **THEN** the text begins "Header is in the top layer, so its z-index doesn’t matter."

### Requirement: Trapped fixed boxes

For a `fixed` child that is not in the top layer, the view SHALL report separately whether it is still anchored to the viewport and whether its `z-index` counts on the Stage, with the cause of each failure.

#### Scenario: Transform on the parent

- **WHEN** transform is on for Card and Modal is selected
- **THEN** both checks fail: "No longer fixed to the viewport", because Card uses transform, and "z-index: 9999 only counts inside Card"

#### Scenario: Freed

- **WHEN** Card is a plain `relative` box with `z-index: auto`
- **THEN** both checks pass and the title is "Modal isn’t trapped in Card"

#### Scenario: Wording of the checks

- **WHEN** Modal is selected, first in the starting scene, then with transform also on for Card, then with Card on `auto` and no transform
- **THEN** the anchor check reads "Fixed to the viewport. It stays put when you scroll.", then "No longer fixed to the viewport. Card uses transform, so Modal is positioned from Card and scrolls with it.", then the first text again
- **AND** the level check reads "z-index: 9999 only counts inside Card. Card is a stacking context because of z-index: 1. To the rest of the page, everything in Card is at level 1.", then the same with "z-index: 1 and transform: translateZ(0)", then "z-index: 9999 counts on the whole Stage. Card isn’t a stacking context, so it doesn’t hold anything back."

#### Scenario: Child of a box in the top layer

- **WHEN** K is a `fixed` child with `z-index: 5` of A, which is a `popover`
- **THEN** the level check reads "z-index: 5 only counts inside A. A is a stacking context because of popover. To the rest of the page, everything in A is in the top layer."
