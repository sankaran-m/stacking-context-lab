# Spec Delta

## Purpose

Defines the Explain and CSS views and the hints drawn on the Stage, which show what covers the selected box, why, and which changes would fix it.

## ADDED Requirements

### Requirement: Summary of the selected box

The Explain view SHALL state whether the selected box is covered, and what its offsets are measured from. A `fixed` child SHALL instead be described as trapped in, or free of, its parent. With nothing selected, the view SHALL ask the user to select a box.

#### Scenario: Header selected

- **WHEN** Header is selected in the starting scene
- **THEN** the title is "Nothing covers Header." and the text says it is anchored to the viewport and does not scroll

#### Scenario: Modal selected

- **WHEN** Modal is selected in the starting scene
- **THEN** the title is "Modal is trapped in Card"

#### Scenario: Nothing selected

- **WHEN** the selection is cleared
- **THEN** the Explain view reads "Nothing selected" and "Select a box to see what covers it, and why."
- **AND** the CSS view reads "Nothing selected" and "Select a box to see its CSS."

### Requirement: What covers what

The view SHALL list boxes that overlap the selected box by more than 1px, separated into those covering it and those it covers. Boxes that win or lose for the same reason SHALL share one entry. A child simply resting on its parent SHALL NOT be listed.

#### Scenario: Modal in the starting scene

- **WHEN** Modal is selected
- **THEN** there is one "Covered by Header" entry, and Card is not listed as covered

#### Scenario: Nothing overlaps

- **WHEN** the selected box A overlaps nothing
- **THEN** the view reads "Nothing overlaps A right now. Drag it over another box, or scroll the stage."

### Requirement: Reasons

Each entry SHALL show the two boxes that are really compared, the level each brings, which box each one carries, and a plain-language reason. When the checks for a trapped box already explain part of it, the reason SHALL give only the final comparison.

#### Scenario: Header over Modal

- **WHEN** Modal is selected in the starting scene
- **THEN** the entry shows "Header 10" against "Card carries Modal 1", and the reason is only "On the Stage, Header (z-index: 10) is compared with Card (z-index: 1). The higher level wins."

### Requirement: Wording of reasons

A reason SHALL first say which box stands in for another, if any, and then name the context where the two are compared, the level of each, and the rule that decides.

#### Scenario: Tie

- **WHEN** A and B are both `absolute` with `z-index: 1`, B comes later, and A is selected
- **THEN** the reason is "On the Stage, B and A tie at level 1. Ties go to the later box in the DOM, which is B."

#### Scenario: Positioned box over normal flow

- **WHEN** A is `relative` with `auto` and covers the `static` box B
- **THEN** the reason is "On the Stage, A (z-index: auto, so level 0) beats B, which is in normal flow. Flow content paints below level 0."

#### Scenario: Negative level

- **WHEN** A has `z-index: -1` and is covered by the `static` box B
- **THEN** the reason is "On the Stage, A has z-index: -1, and negative levels paint beneath normal flow."

#### Scenario: Child behind its own parent

- **WHEN** C has `z-index: -1` inside A, a `relative` box with `auto`
- **THEN** the reason is "A does not create a stacking context, so C’s z-index: -1 counts on the Stage and it paints beneath its own parent."

#### Scenario: Static child

- **WHEN** C is a `static` child of A, a `relative` box with `auto`, and is covered by B with `z-index: 1`
- **THEN** the reason is "C is static, so it paints as part of A. On the Stage, B (z-index: 1) is compared with A (z-index: auto, so level 0). The higher level wins."

#### Scenario: Level from another property

- **WHEN** A is `static` with opacity on, and is covered by B with `z-index: 2`
- **THEN** the reason is "On the Stage, B (z-index: 2) is compared with A (level 0 from opacity: 0.95). The higher level wins."

#### Scenario: Boxes that stand in for others

- **WHEN** the compared boxes are not the ones that overlap
- **THEN** a covered child of a stacking context A gives "A creates a stacking context via z-index: 1, so C’s z-index: 5 cannot rise above B."
- **AND** without an effective `z-index` of its own it gives "A creates a stacking context via z-index: 1, so everything inside it, including C, moves as one layer."
- **AND** a covering child D of a stacking context B gives "D is carried by its parent B, whose stacking context speaks for it."
- **AND** a tie between boxes in normal flow says they "tie in normal flow"

#### Scenario: Child held in front of its parent

- **WHEN** boxes are compared inside a stacking context A
- **THEN** the reason begins "Inside A," instead of "On the Stage,"

### Requirement: Anchor text

For a box that is not a `fixed` child, the view SHALL state in one sentence what its offsets are measured from.

#### Scenario: Each position

- **WHEN** a box of each kind is selected
- **THEN** `static` reads "Placed by normal flow. left and top are ignored."
- **AND** `relative` reads "Offset from its own slot in normal flow."
- **AND** `sticky` on the Stage with `top: 0` reads "In normal flow until it sticks to the top of the scrolling stage."
- **AND** a `sticky` child with `top: 20` reads "In normal flow until it sticks to 20px below the top of the scrolling stage, and never leaves its parent."
- **AND** `absolute` in a containing parent A reads "Anchored to A.", and on the Stage "Anchored to the Stage canvas, so it scrolls."
- **AND** `fixed` on the Stage reads "Anchored to the viewport (the stage frame), so it does not scroll."

### Requirement: Trapped fixed boxes

For a `fixed` child, the view SHALL report separately whether it is still anchored to the viewport and whether its `z-index` counts on the Stage, with the cause of each failure.

#### Scenario: Transform on the parent

- **WHEN** transform is on for Card and Modal is selected
- **THEN** both checks fail: "Lost its viewport anchor", because Card has transform, and "z-index: 9999 stays inside Card"

#### Scenario: Freed

- **WHEN** Card is a plain `relative` box with `z-index: auto`
- **THEN** both checks pass and the title is "Modal is free of Card"

#### Scenario: Wording of the checks

- **WHEN** Modal is selected, first in the starting scene, then with transform also on for Card, then with Card on `auto` and no transform
- **THEN** the anchor check reads "Anchored to the viewport. It holds still while the page scrolls.", then "Lost its viewport anchor. Card has transform, so Modal is positioned against it and scrolls away.", then the first text again
- **AND** the level check reads "z-index: 9999 stays inside Card. Card is a stacking context via z-index: 1. The Stage only sees level 1.", then the same with "z-index: 1 and transform: translateZ(0)", then "z-index: 9999 counts on the Stage. Card is not a stacking context."

### Requirement: Fixes that work

The view SHALL offer one-click fixes for covered and trapped boxes. Each SHALL be tested on a copy of the scene first and offered only if it works. At most three SHALL be shown per covering entry, and the same fix SHALL NOT appear twice.

#### Scenario: Fixes for Modal

- **WHEN** Modal is selected in the starting scene
- **THEN** the fixes are "Card: set z-index: auto", "Move Modal out to Stage" and "Card: z-index: 11", and each one puts Modal above Header

### Requirement: Kinds of fix

Fixes SHALL be considered in this order: isolating a parent whose child paints behind it; removing what makes a parent a stacking context; moving the box out to the Stage; and giving the compared box a level one above its rival, making it `relative` first if its `z-index` would not apply.

#### Scenario: Child behind its parent

- **WHEN** C has `z-index: -1` inside A, a `relative` box with `auto`
- **THEN** the fixes are "Isolate A" and "C: z-index: 1"

#### Scenario: Static box

- **WHEN** the `static` box B is covered by the `relative` box A with `auto`
- **THEN** the fix is "B: position: relative, z-index: 1"

#### Scenario: Several causes

- **WHEN** Card has `z-index: 1` and transform on, and Modal is selected
- **THEN** one fix is "Card: remove transform, set z-index: auto"

### Requirement: CSS view

The CSS view SHALL list the selected box's CSS with its drawn size, and mark values that have no effect with "/* ignored */". The choice between Explain and CSS SHALL be saved.

#### Scenario: Static box with a z-index

- **WHEN** Section 1 is `static` with `z-index: 5` in a block container
- **THEN** the lines for `z-index` and for `left` and `top` end with "/* ignored */"

#### Scenario: Exact text

- **WHEN** Section 1 is `static` with `z-index: 5` in a block container
- **THEN** the lines are `position: static;`, then `z-index: 5; /* ignored */`, then `left: 0px;  top: 0px; /* ignored */`, then `width: 600px;  height: 240px;`

#### Scenario: Sticky box with an option

- **WHEN** Card is `sticky` at 0, 110 with `top: 0` and filter on
- **THEN** the CSS has `top: 0px;` and `margin: 110px 0px -110px 0px;` instead of `left` and `top`, and ends with `filter: contrast(1);`

### Requirement: Up to date while things move

Explanations SHALL update during dragging, resizing and panel edits, and when scrolling moves `fixed` or `sticky` boxes over others.

#### Scenario: Scrolling changes an overlap

- **WHEN** scrolling moves Section 2 under Header while Header is selected
- **THEN** Section 2 is added to the boxes Header covers

### Requirement: Screen reader announcements

When the summary changes, the system SHALL announce one short sentence, and never during a drag or resize.

#### Scenario: After a drag

- **WHEN** the user drags Card up until Header covers part of it, and releases it
- **THEN** "Card is covered by Header." is announced once, after release

### Requirement: Covered areas

Every area where another box covers the selected box SHALL be hatched on the Stage. The hatching SHALL follow boxes that scroll and boxes that hold still. A child whose parent also covers the box SHALL NOT be hatched again.

#### Scenario: Modal covered by Header

- **WHEN** Modal is selected in the starting scene
- **THEN** only the area where Header covers Modal is hatched

### Requirement: Anchor hints

Selecting a box anchored to the frame SHALL outline the frame with the label "Viewport: what fixed boxes anchor to". Selecting a `relative` box with an offset SHALL outline its original place as "reserved flow slot".

#### Scenario: Card selected

- **WHEN** Card (`relative`, top 110) is selected
- **THEN** a dashed outline 110px above Card is labelled "reserved flow slot"
