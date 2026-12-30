# properties-panel Specification

## Purpose

Defines the Properties panel, where users edit every CSS value of the selected box or the Stage and see at once whether a value has any effect.

## Requirements

### Requirement: Stage properties

With nothing selected, the panel SHALL show the Stage's `display` choice (block or flex) and a short explanation of what flex changes.

#### Scenario: Nothing selected

- **WHEN** the selection is cleared
- **THEN** the panel is titled "Stage" and offers block and flex
- **AND** it reads "This is the page itself. Select a box to edit its CSS." and "With flex, z-index works even on static boxes."

### Requirement: Parent field

For a childless box, the panel SHALL offer a Parent field listing the Stage and every other top-level box. Choosing one SHALL follow the same rules as moving the box in the layer tree. For a box with children, the panel SHALL say how many it has instead.

#### Scenario: Move with the field

- **WHEN** Modal is selected and the user chooses Stage as its parent
- **THEN** Modal moves out of Card and keeps its place on screen

#### Scenario: Box with children

- **WHEN** Card, which contains Modal, is selected
- **THEN** there is no Parent field, and the panel reads "On the Stage, with 1 child"

### Requirement: Box identity

For a selected box, the panel SHALL offer its name, parent, seven colours, duplicate, delete, and moving earlier or later in the DOM. Moving SHALL be disabled at the ends of the list. On touch devices, colour swatches SHALL be 32px.

#### Scenario: First box

- **WHEN** Header, the first box, is selected
- **THEN** "Move earlier in the DOM" is disabled and "Move later in the DOM" is enabled

### Requirement: Stacking fields

The panel SHALL offer all five positions, a `z-index` field and an `auto` switch. Turning `auto` off SHALL restore the last number used, or 1. Isolation, opacity, transform and filter switches SHALL be offered for top-level boxes only, in a section that is closed at first unless one of them is on.

#### Scenario: Auto on and off

- **WHEN** Header has `z-index: 10` and the user turns `auto` on and then off
- **THEN** the value is `auto` and then 10

### Requirement: Notes on z-index

Below the field, a note SHALL say what the current `z-index` does: that it has no effect, that it counts only inside a named stacking context, its level on the Stage, or how `auto` behaves for that position.

#### Scenario: Value held by a parent

- **WHEN** Modal is selected in the starting scene
- **THEN** the note reads "Card is a stacking context, so 9999 only counts inside it."

#### Scenario: Value ignored

- **WHEN** a `static` box in a block container has a `z-index`
- **THEN** a warning reads "z-index has no effect on a static box. Change its position, or set the Stage to display: flex.", naming the parent instead of the Stage for a child

#### Scenario: Notes for other cases

- **WHEN** a box on the Stage is selected
- **THEN** with `z-index: 1` and `absolute` the note reads "Level 1 on the Stage."
- **AND** with `auto` and `relative` it reads "Level 0 on the Stage. On its own, auto doesn’t create a stacking context."
- **AND** with `auto` and `sticky` it reads "Level 0 on the Stage. A sticky box is always a stacking context, even with auto."
- **AND** with `auto` and `static` it reads "z-index has no effect on a static box, unless its container uses flex or grid."
- **AND** with `auto` and `static` on a flex Stage it reads "This flex item is stacked in the usual order. Enter a number to change that."
- **AND** with `z-index: 5` and `static` on a flex Stage it reads "Level 5 on the Stage. z-index works here because this is a flex item."
- **AND** for a child of a stacking context P with `auto`, "on the Stage" becomes "inside P"

### Requirement: Layout fields

The panel SHALL offer left, top, width and height. For `sticky` boxes the offsets SHALL be labelled `margin-x` and `margin-y` with an extra `top` field. For `static` boxes the offsets SHALL be disabled with a note. Top-level boxes SHALL also offer `display`.

#### Scenario: Sticky fields

- **WHEN** Card is changed to `sticky`
- **THEN** the fields are `margin-x`, `margin-y`, `width`, `height` and `top`
- **AND** a note reads "top sets where the box sticks. Dragging the box changes its margins."

#### Scenario: Static fields

- **WHEN** Section 1 (`static`) is selected
- **THEN** `left` and `top` are disabled, and a note reads "left and top have no effect on a static box."

### Requirement: Live and committed fields

Name and `z-index` SHALL apply on each key press. Other fields SHALL apply when the user commits them with Enter, Tab, a step control or a press elsewhere, which SHALL apply them to the box they were typed for. A half-typed value SHALL NOT be overwritten or change the scene. On commit the field SHALL show the value actually applied.

#### Scenario: Typing a negative number

- **WHEN** the user clears Card's `z-index`, types "-" and then "1"
- **THEN** the value is `auto` until "1" is typed and then -1, and the field keeps "-" in between

#### Scenario: Empty size

- **WHEN** the user clears the height field and presses Tab
- **THEN** the height is unchanged and the field shows it again

### Requirement: Value limits

Values SHALL be whole numbers. `z-index` SHALL be limited to ±2147483647 and the sticky `top` to between 0 and 1000. Sizes SHALL follow the box size limits, and offsets the same limits as dragging.

#### Scenario: Oversized values

- **WHEN** the user enters 99999999999 for `z-index` and 5000 for the width of Card
- **THEN** the applied values are 2147483647 and 1200

### Requirement: Dragging a label to change a value

Dragging a numeric field's label sideways by at least 3px SHALL change its value by 1 per pixel, or 1 per 8 pixels for `z-index`, and ten times faster with Shift. Releasing SHALL NOT move focus into the field.

#### Scenario: Scrub left and z-index

- **WHEN** Card is at left 0 with `z-index: 1`, and each label is dragged 30px to the right
- **THEN** left becomes 30 and `z-index` becomes 5

### Requirement: Typing and scrubbing in the undo history

Typing in a name or `z-index` field, and dragging a label, SHALL follow the same one-second grouping as other repeated changes.

#### Scenario: Undo a typed name

- **WHEN** the user types "Nav" as Header's name without pausing, and then undoes once
- **THEN** the name is "Header" again

### Requirement: Shortcuts while typing

While a text or number field is active, shortcuts with Ctrl or Cmd SHALL act on the lab, and single-key shortcuts SHALL be typed as text.

#### Scenario: Undo while typing

- **WHEN** the user is typing in the name or `z-index` field and presses Ctrl+Z
- **THEN** the lab's last change is undone, and the field shows the value from before

#### Scenario: Bracket in a name

- **WHEN** the user types "[" in the name field
- **THEN** the character is added to the name and the box is not reordered

### Requirement: Changing position keeps the box in place

Changing `position` SHALL adjust the offsets so the box stays where it was on screen, except when it becomes `static`. Changing back from `static` SHALL restore the earlier offsets if the box returns to the same kind of position, where `relative` and `sticky` count as one kind. The offsets SHALL be forgotten when a static box gets another parent. "Make it relative" in a message SHALL NOT restore them. A box that becomes `fixed` to the frame SHALL land inside the visible frame.

#### Scenario: Round trip

- **WHEN** Card is changed from `relative` at 0, 110 to `absolute`, `fixed`, `sticky`, `static`, and back to `sticky`
- **THEN** its offsets become 40, 150, then 40, 150, then 0, 110 without moving on screen; it moves into normal flow when `static`; and its offsets are 0, 110 again when it returns to `sticky`

### Requirement: Changing a parent keeps its children in place

When a change to a parent starts or stops it anchoring an `absolute` or `fixed` child, the child's offsets SHALL be adjusted so it does not move on screen, and a message SHALL name the new anchor. If children get different anchors, the message SHALL have one line for each.

#### Scenario: Transform on Card

- **WHEN** transform is turned on for Card
- **THEN** Modal's offsets change from 190, 74 to 148, -78, it does not move on screen, and the message reads "Modal is now positioned from Card"

#### Scenario: Transform off again

- **WHEN** transform is turned off
- **THEN** Modal's offsets return to 190, 74, and the message reads "Modal is now positioned from the viewport"

#### Scenario: Absolute child of a static parent

- **WHEN** transform is turned off for a `static` parent A that anchors the `absolute` child K
- **THEN** K does not move on screen, and the message reads "K is now positioned from the Stage"

### Requirement: Keep the grown size

When a parent has grown, the properties panel SHALL state the drawn size and offer a "Keep this size" button that makes it the stored size without moving the box or any child that has offsets.

#### Scenario: Keep

- **WHEN** Box A (200 × 200) has grown to 250 × 200 around Child 1 and the user presses "Keep this size"
- **THEN** the notice reads "Stretched to 250 × 200 to fit its children." before the button is pressed
- **AND** its stored size becomes 250 × 200, Child 1 does not move, and the notice disappears
