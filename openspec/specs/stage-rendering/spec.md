# stage-rendering Specification

## Purpose

Defines how the 2D Stage shows the scene with real CSS on real elements, so the browser itself decides what covers what, and how the app avoids disturbing that result.

## Requirements

### Requirement: Starting scene

On first use the system SHALL load a block Stage holding, in order: Header, Card containing Modal, Section 1 and Section 2. Modal SHALL be selected.

#### Scenario: First visit

- **WHEN** the lab opens with nothing saved
- **THEN** Header is `fixed`, `z-index: 10`, 600 × 96 at 40, 24
- **AND** Card is `relative`, `z-index: 1`, 350 × 290 at 0, 110
- **AND** Modal is `fixed`, `z-index: 9999`, 260 × 190 at 190, 74
- **AND** both sections are `static`, `z-index: auto`, 600 × 240

### Requirement: Stage geometry

The Stage canvas SHALL be at least 1600 × 1500px, with 40px of padding. In a block container, each box in normal flow SHALL be followed by a gap of 24px on the Stage, or 10px inside a parent. In a flex container, the same 24px and 10px SHALL separate items, items SHALL keep their own size and line up at the start, and items on the Stage SHALL wrap. A parent's content slot SHALL fill the parent, so a `sticky` child can travel its full height.

#### Scenario: Starting positions

- **WHEN** the starting scene is shown in a frame at least 880px wide
- **THEN** Header spans 40, 24 to 640, 120, and Card spans 40, 150 to 390, 440
- **AND** Modal spans 190, 74 to 450, 264
- **AND** Section 1 starts at 40, 354 and Section 2 at 40, 618

#### Scenario: Flex Stage

- **WHEN** the Stage is switched to `display: flex` in the starting scene
- **THEN** Section 1 starts at 414, 40, beside Card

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

### Requirement: No accidental stacking context on demo boxes

A demo box SHALL create a stacking context only when its own state calls for one. No class, wrapper, label, animation, or selected, hovered, focused, dragged or resizing state SHALL add a property that creates one.

#### Scenario: Every box is checked

- **WHEN** the integrity check reads the computed style of every demo box, slot, spacer and label
- **THEN** the boxes that create stacking contexts are exactly those the paint-order rules list, and no slot, spacer or label creates one

#### Scenario: Plain box

- **WHEN** a `relative` box with `z-index: auto` and no options is shown, hovered and focused
- **THEN** its computed style never creates a stacking context

### Requirement: Approved ancestors only

Outside the demo boxes, only three ancestors SHALL create a stacking context: the app shell (`isolation: isolate`), the Stage frame (`contain: layout paint`, plus a scale transform when zoom is not 100%), and the Stage (`isolation: isolate`).

#### Scenario: Ancestor check

- **WHEN** the integrity check walks from the Stage up to the document root at 100% zoom
- **THEN** it finds exactly those three ancestors, each with only its approved properties

#### Scenario: Disallowed property in Stage styles

- **WHEN** a developer adds `will-change`, `filter` or another disallowed property to the Stage styles
- **THEN** the lint check fails and names the property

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

### Requirement: Absolute boxes anchor to the nearest containing block

An `absolute` child SHALL anchor to its parent when the parent is not `static` or has transform or filter on. Otherwise it SHALL anchor to the Stage canvas.

#### Scenario: Static parent

- **WHEN** an `absolute` child with `left: 0` and `top: 0` is inside a plain `static` parent
- **THEN** it sits at the top-left corner of the Stage canvas

### Requirement: Sticky boxes

A `sticky` box SHALL use its horizontal and vertical offsets as margins that do not move its siblings, and a separate `top` value as the point where it sticks. That value SHALL count from the top of the Stage frame, also inside a parent that is anchored to the frame. Nothing SHALL be able to scroll the frame itself.

#### Scenario: Card sticks while scrolling

- **WHEN** Card is `sticky` with a vertical margin of 110px and `top: 0`, and the Stage is scrolled down by 300px
- **THEN** Card's top edge is at the top of the visible frame, and Section 1 has not moved within the canvas

#### Scenario: Sticky child of a fixed parent

- **WHEN** a `sticky` child with `top: 90px` is inside a `fixed` parent that starts 20px from the top of the frame
- **THEN** the child is 90px from the top of the frame, wherever the Stage is scrolled to

#### Scenario: Focus on a box outside the frame

- **WHEN** a `fixed` box that is partly outside the frame, or its child, receives focus
- **THEN** no box on the Stage moves

### Requirement: Scrolling over fixed boxes

Turning the wheel over a box that holds still SHALL scroll the Stage beneath it.

#### Scenario: Wheel over Header

- **WHEN** the pointer is over Header and the wheel is turned by 120px
- **THEN** the Stage scrolls down by 120px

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

### Requirement: Agreement with the browser

The calculated paint order SHALL match what the browser actually paints for every scene a user can build.

#### Scenario: Random scenes

- **WHEN** at least 1,000 random scenes covering every position, option and display value are rendered on the Stage
- **THEN** for every overlapping pair, the calculated top box is the one the browser hit-tests first, with no mismatches
