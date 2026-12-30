# Spec Delta

## MODIFIED Requirements

### Requirement: Real CSS on every box

Each demo box SHALL be a real element whose `position`, `z-index`, offsets and size are the stored values. A box in the top layer SHALL leave out its `z-index`, because the top layer ignores it. When an option is on, the box SHALL carry its CSS: `isolation: isolate`, `opacity: 0.95`, `transform: translateZ(0)` or `filter: contrast(1)`. When it is off, the property SHALL be absent.

#### Scenario: Starting scene

- **WHEN** the starting scene is shown
- **THEN** Modal's computed style is `position: fixed` and `z-index: 9999`, and it is an element inside Card's element

#### Scenario: Turning an option off again

- **WHEN** opacity is turned on for Card and then off
- **THEN** Card's computed opacity is 0.95 and then 1

#### Scenario: Box in the top layer

- **WHEN** Modal, with `z-index: 9999`, is opened as a `dialog`
- **THEN** its computed `position` is `fixed` and its computed `z-index` is `auto`

### Requirement: Structure follows the scene

Top-level boxes SHALL be direct children of the Stage, and child boxes direct children of their parent's content slot, in scene order. The only exception SHALL be boxes in the top layer: they are direct children of the Stage frame, after the page that scrolls, in scene order. Between the boxes, there SHALL be only spacers and, before a `dialog`, its backdrop. No box SHALL have a wrapper element.

#### Scenario: Flex items stay flex items

- **WHEN** the Stage uses `display: flex`
- **THEN** every top-level `static` box is itself a flex item, and its `z-index` takes effect in the browser

#### Scenario: Out of a transformed parent

- **WHEN** Modal is opened as a `dialog` while its parent Card has transform and opacity on
- **THEN** its element is in the frame and not in Card, and neither property affects it

### Requirement: Fixed boxes anchor to the Stage frame

A `fixed` box SHALL anchor to the visible Stage frame and hold still while the Stage scrolls. If its parent has transform or filter on, and the box is not in the top layer, it SHALL anchor to that parent and scroll with it. Opacity and isolation SHALL NOT change the anchor.

#### Scenario: Scrolling past a fixed box

- **WHEN** the Stage is scrolled down by 100px
- **THEN** Header stays at the same place in the frame

#### Scenario: Parent with transform

- **WHEN** transform is on for Card and the Stage is scrolled down by 100px
- **THEN** Modal moves up by 100px with Card

### Requirement: Box labels

Each box SHALL show its name, a stacking-context icon when it creates one, its position and its `z-index`. Labels SHALL add "(no effect)" when the `z-index` has no effect. For a box in the top layer, they SHALL show "top layer" instead of the `z-index`. Labels SHALL NOT be positioned or catch pointer events.

#### Scenario: Labels in the starting scene

- **WHEN** the starting scene is shown
- **THEN** the labels read "Header, fixed · z 10", "Card, relative · z 1", "Modal, fixed · z 9999" and "Section 1, static · z auto"

#### Scenario: Ignored value

- **WHEN** Section 1 is `static` with `z-index: 5` in a block container
- **THEN** its label reads "Section 1, static · z 5 (no effect)"

#### Scenario: Box in the top layer

- **WHEN** Modal is opened as a `dialog`
- **THEN** its label reads "Modal, fixed · top layer"

### Requirement: Boxes are reachable by keyboard and screen reader

Each box SHALL be focusable, in scene order with boxes in the top layer last, with an accessible name that states its name, position, `z-index` and whether it creates a stacking context. The scrolling Stage SHALL be a labelled, focusable region.

#### Scenario: Accessible name

- **WHEN** Header receives focus
- **THEN** its accessible name is "Header, fixed, z-index 10, stacking context"
- **AND** the Stage region is named "Stage. Press Tab to reach a box, then use the arrow keys to move it."

#### Scenario: Accessible name in the top layer

- **WHEN** Modal is a `dialog` and receives focus
- **THEN** its accessible name is "Modal, fixed, top layer, stacking context"
