# clipping Specification

## Purpose

Defines boxes that cut off their content, which children that affects, and how the lab tells "cut off" from "covered".

## Requirements

### Requirement: Cutting off content

A box on the Stage SHALL have a switch that adds `overflow: clip`. It SHALL be off for new boxes, and the property SHALL be absent while it is off. Children SHALL NOT have this switch. It SHALL NOT create a stacking context or change what a child is positioned from.

#### Scenario: Turned on

- **WHEN** the switch is turned on for a `relative` box A with `z-index: auto`, whose child C has `z-index: 5` and overlaps a box B with `z-index: 3`
- **THEN** A's computed `overflow` is `clip`, A creates no stacking context, and C is still in front of B

### Requirement: Which children are cut off

A child SHALL be cut off at the inner edge of its parent's border when the parent contains it. An `absolute` or `fixed` child that is positioned from the Stage or the viewport SHALL be drawn in full.

#### Scenario: Children of a plain parent

- **WHEN** a `relative` parent cuts off its content, and each of its children reaches past its right edge
- **THEN** the `static`, `relative`, `absolute` and `sticky` children are cut off, and the `fixed` child is not

#### Scenario: Static parent

- **WHEN** the parent is changed to `static`
- **THEN** its `absolute` child is drawn in full

#### Scenario: Fixed child of a parent with an effect

- **WHEN** the parent has transform or filter on, and then only opacity or isolation
- **THEN** its `fixed` child is cut off in the first two cases, and drawn in full in the last two

#### Scenario: Sticky child

- **WHEN** a `sticky` child with `top: 20` is in a parent that cuts off its content, and the Stage is scrolled down by 200px
- **THEN** the child sticks 20px from the top of the frame, as it does without the switch

#### Scenario: Focus on a child out of sight

- **WHEN** a child is completely cut off and receives keyboard focus
- **THEN** nothing inside the parent moves

### Requirement: Turning it on and off

Turning the switch on SHALL draw the box at its stored size. Turning it off SHALL make room on every side for the children it contains. In both cases, no child SHALL move on screen.

#### Scenario: Parent that had grown

- **WHEN** Box A (200 × 200) has grown to 250 × 200 around Child 1, and the switch is turned on and then off
- **THEN** Box A is drawn at 200 × 200, then at 250 × 200, and Child 1 does not move

#### Scenario: Room on the left

- **WHEN** Child 1 has pushed the left edge of Box A from 256 to 206, and the switch is turned on
- **THEN** the left edge is at 256 again, and part of Child 1 is cut off

### Requirement: Clipping in the properties panel

For a box on the Stage, the properties panel SHALL offer the switch as `overflow` with its other layout fields. While it is on, a note SHALL say what it does, and name any child it does not affect.

#### Scenario: Note

- **WHEN** Panel is selected in the scene "Cut-off menu"
- **THEN** the note reads "Cuts off everything outside Panel, so Panel doesn’t grow. This doesn’t create a stacking context."

#### Scenario: Children that are not cut off

- **WHEN** Menu is changed to `fixed`, and then Photo as well
- **THEN** the note adds "Menu isn’t cut off, because it isn’t positioned from Panel.", and then "Photo and Menu aren’t cut off, because they aren’t positioned from Panel."

### Requirement: Explaining a cut-off box

When a box is cut off, the Explain view SHALL list this first, with the parent that does it, and say that a `z-index` cannot change it. Covering boxes SHALL stay in entries of their own.

#### Scenario: Partly cut off

- **WHEN** Menu is selected in the scene "Cut-off menu"
- **THEN** there is one entry, titled "Cut off by Panel"
- **AND** its reason is "Panel has overflow: clip, so the part of Menu outside it isn’t drawn. A z-index can’t bring it back."

#### Scenario: Completely cut off

- **WHEN** Menu is moved so far right that nothing of it is inside Panel
- **THEN** the reason is "Panel has overflow: clip, and Menu is completely outside it, so none of it is drawn. A z-index can’t bring it back."

#### Scenario: Cut off and covered

- **WHEN** Panel cuts off Menu, and a box B covers part of what is left
- **THEN** the title is "Menu is cut off by Panel", and the entries are "Cut off by Panel" and "Covered by B"

#### Scenario: Parent

- **WHEN** Panel is selected
- **THEN** the title is "Nothing covers Panel", and no entry says that something is cut off

### Requirement: Fixes for a cut-off box

Fixes for a cut-off box SHALL be considered in this order: removing `overflow: clip` from the parent, moving the box out to the Stage, and making it `fixed`. Each SHALL be offered only if the box is then no longer cut off, and SHALL keep the box in its place on screen.

#### Scenario: Fixes for Menu

- **WHEN** Menu is selected in the scene "Cut-off menu"
- **THEN** the fixes are "Remove overflow: clip from Panel", "Move Menu to the Stage" and "Set Menu to position: fixed"

#### Scenario: Parent with an effect

- **WHEN** transform is on for Panel
- **THEN** "Set Menu to position: fixed" is not offered, because Panel would still cut off Menu

### Requirement: Missing part on the Stage

The part of the selected box that is cut off SHALL be shown with a dashed outline and the label "Cut off". It SHALL NOT be hatched, because hatching marks covered areas.

#### Scenario: Menu selected

- **WHEN** Menu is selected in the scene "Cut-off menu"
- **THEN** a dashed outline spans the area from the right edge of Panel to the right edge of Menu, and nothing is hatched

### Requirement: Clipping in the CSS view

The CSS view SHALL show `overflow: clip;` for a box that cuts off its content, after its size.

#### Scenario: Panel

- **WHEN** Panel is selected in the scene "Cut-off menu"
- **THEN** the lines are `position: relative;`, then `z-index: auto;`, then `left: 0px;  top: 0px;`, then `width: 320px;  height: 240px;`, then `overflow: clip;`

### Requirement: Cut-off menu

This scene SHALL show how to tell "cut off" from "covered". Panel is `relative`, cuts off its content, and holds Photo and Menu, which has `z-index: 10`. Details is beside Panel. It SHALL be solved when nothing cuts off Menu, Menu is in front of Panel and Details, and Panel still cuts off Photo.

#### Scenario: Higher number

- **WHEN** Menu is set to `z-index: 9999`
- **THEN** it still ends at the edge of Panel, and the scene is not solved

#### Scenario: Without overflow

- **WHEN** the user presses the fix "Remove overflow: clip from Panel"
- **THEN** all of Menu can be seen, but Photo is no longer cut off, and the scene is not solved

#### Scenario: Out of the panel

- **WHEN** the user presses "Move Menu to the Stage" or "Set Menu to position: fixed"
- **THEN** all of Menu can be seen in front of Details, Photo is still cut off, and the scene is solved
