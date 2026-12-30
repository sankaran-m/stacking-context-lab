# paint-order Specification

## Purpose

Defines which demo boxes create stacking contexts and which box paints above another. Every explanation, overlay, fix and 3D layer in the lab depends on these rules.

## Requirements

### Requirement: Where z-index applies

The system SHALL treat `z-index` as effective only when a box is not `static`, or when its container (the Stage or its parent box) uses `display: flex`. It SHALL NOT be effective for a box in the top layer. In every other case the stored value SHALL be kept but have no effect.

#### Scenario: Static box in a block container

- **WHEN** Section 1 is `static` with `z-index: 5` and the Stage uses `display: block`
- **THEN** Section 1 stays in normal flow and does not create a stacking context, and its stored value is still 5

#### Scenario: Static box as a flex item

- **WHEN** the Stage is switched to `display: flex`
- **THEN** the same box creates a stacking context at level 5, with `z-index: 5` given as the reason

#### Scenario: Box in the top layer

- **WHEN** Header has `z-index: 10` and is opened as a `popover`
- **THEN** its `z-index` has no effect, and its stored value is still 10

### Requirement: What creates a stacking context

The system SHALL treat a box as a stacking context when it is `sticky` or `fixed`, when it has an effective `z-index` other than `auto`, when it is in the top layer, or when any of its isolation, opacity, transform or filter options is on. It SHALL record the reasons: `dialog` or `popover` for a box in the top layer, the position for any other `sticky` or `fixed` box, otherwise an effective `z-index`, and then every option that is on.

#### Scenario: Fixed with auto

- **WHEN** a box is `fixed` with `z-index: auto`
- **THEN** it creates a stacking context at level 0, and the reason is `position: fixed`

#### Scenario: Relative with auto

- **WHEN** a box is `relative` with `z-index: auto` and no other option on
- **THEN** it does not create a stacking context

#### Scenario: Several reasons

- **WHEN** Card is `relative` with `z-index: 1` and transform is turned on
- **THEN** its reasons are `z-index: 1` and `transform: translateZ(0)`

#### Scenario: Fixed with a z-index

- **WHEN** Header is `fixed` with `z-index: 10`
- **THEN** its level is 10 and its only reason is `position: fixed`, because it would create a stacking context even with `auto`

#### Scenario: Popover

- **WHEN** a `fixed` box with opacity on is opened as a `popover`
- **THEN** its reasons are `popover` and `opacity: 0.95`

### Requirement: Paint levels

Within one stacking context, the system SHALL order boxes from bottom to top as negative levels, normal flow, level 0, then positive levels. Boxes on the same level SHALL be ordered by DOM position, with the later box on top. On the Stage, boxes in the top layer SHALL come after every positive level, ordered by DOM position among themselves.

#### Scenario: Tie on the same level

- **WHEN** two overlapping `absolute` boxes on the Stage both have `z-index: 1`
- **THEN** the box that comes later in the DOM is on top

#### Scenario: Auto against normal flow

- **WHEN** a `relative` box with `z-index: auto` overlaps a later `static` box
- **THEN** the `relative` box is on top

#### Scenario: Top layer against the largest number

- **WHEN** a `popover` overlaps a later `fixed` box with `z-index: 2147483647`
- **THEN** the `popover` is on top

#### Scenario: Two boxes in the top layer

- **WHEN** Modal is a `dialog` with `z-index: 9999` and Menu, which comes later in the DOM, is a `popover` with `auto`
- **THEN** Menu is on top where they overlap

### Requirement: Children of a stacking context move with it

The system SHALL compare boxes at the first point where their ancestors differ. A child of a stacking context SHALL be represented outside it by that parent. A child in the top layer SHALL stand for itself, whatever its parent is. A `static` child with no level of its own SHALL paint as part of a positioned parent.

#### Scenario: Trapped modal

- **WHEN** Modal (`z-index: 9999`) is inside Card (`z-index: 1`) and Header has `z-index: 10`
- **THEN** Header is on top of Modal, because Header is compared with Card

#### Scenario: Parent is not a stacking context

- **WHEN** Card is changed to `z-index: auto`
- **THEN** Modal is compared with Header directly and is on top

#### Scenario: Modal in the top layer

- **WHEN** Card has `z-index: 1` and Modal inside it is opened as a `dialog`
- **THEN** Modal is on top of Header, and Card is still beneath Header

### Requirement: Parent and child order

A child SHALL paint above its parent's background, unless the parent is not a stacking context and the child has a negative level.

#### Scenario: Negative child escapes behind its parent

- **WHEN** a child has `z-index: -1` inside a `relative` parent with `z-index: auto`
- **THEN** the child paints beneath its parent

#### Scenario: Negative child held by its parent

- **WHEN** isolation is turned on for that parent
- **THEN** the child paints above the parent's background
