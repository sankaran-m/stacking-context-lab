# explanation-panel Specification

## Purpose

Defines the Explain and CSS views and the hints drawn on the Stage, which show what covers the selected box, why, and which changes would fix it.

## Requirements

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

### Requirement: Reasons

Each entry SHALL show the two boxes that are really compared, the level each brings, which box each one carries, and a plain-language reason. When the checks for a trapped box already explain part of it, the reason SHALL give only the final comparison.

#### Scenario: Header over Modal

- **WHEN** Modal is selected in the starting scene
- **THEN** the entry shows "Header 10" against "Card contains Modal 1", and the reason is only "On the Stage, Header is at level 10 and Card is at level 1. The higher level is in front."

### Requirement: Wording of reasons

A reason SHALL first say which box stands in for another, if any, and then name the context where the two are compared, the level of each, and the rule that decides.

#### Scenario: Tie

- **WHEN** A and B are both `absolute` with `z-index: 1`, B comes later, and A is selected
- **THEN** the reason is "On the Stage, B and A are both at level 1. When levels match, the box that comes later in the DOM is in front. Here, that’s B."

#### Scenario: Positioned box over normal flow

- **WHEN** A is `relative` with `auto` and covers the `static` box B
- **THEN** the reason is "On the Stage, A is at level 0 and B is in normal flow. Normal flow sits below level 0. A is at level 0 because its z-index is auto."

#### Scenario: Negative level

- **WHEN** A has `z-index: -1` and is covered by the `static` box B
- **THEN** the reason is "On the Stage, A is at level -1 and B is in normal flow. Negative levels sit behind normal flow."

#### Scenario: Child behind its own parent

- **WHEN** C has `z-index: -1` inside A, a `relative` box with `auto`
- **THEN** the reason is "A isn’t a stacking context, so the z-index: -1 on C counts on the Stage and puts it behind its own parent."

#### Scenario: Static child

- **WHEN** C is a `static` child of A, a `relative` box with `auto`, and is covered by B with `z-index: 1`
- **THEN** the reason is "C is static, so it’s stacked as part of A. On the Stage, B is at level 1 and A is at level 0. The higher level is in front. A is at level 0 because its z-index is auto."

#### Scenario: Level from another property

- **WHEN** A is `static` with opacity on, and is covered by B with `z-index: 2`
- **THEN** the reason is "On the Stage, B is at level 2 and A is at level 0. The higher level is in front. A is at level 0 because of opacity: 0.95."

#### Scenario: Boxes that stand in for others

- **WHEN** the compared boxes are not the ones that overlap
- **THEN** a covered child of a stacking context A gives "A is a stacking context because of z-index: 1, so the z-index: 5 on C only counts inside it."
- **AND** without an effective `z-index` of its own it gives "A is a stacking context because of z-index: 1, so everything in it, including C, is stacked as one layer."
- **AND** a covering child D of a stacking context B gives "D is inside B, which is a stacking context, so B’s level is the one that counts."
- **AND** a tie between boxes in normal flow says they "are both in normal flow"

#### Scenario: Child held in front of its parent

- **WHEN** boxes are compared inside a stacking context A
- **THEN** the reason begins "Inside A," instead of "On the Stage,"

### Requirement: Anchor text

For a box that is not a `fixed` child, the view SHALL state in one sentence what its offsets are measured from.

#### Scenario: Each position

- **WHEN** a box of each kind is selected
- **THEN** `static` reads "Follows the normal flow of the page. left and top have no effect."
- **AND** `relative` reads "Positioned from its normal place on the page, which stays reserved for it."
- **AND** `sticky` on the Stage with `top: 0` reads "Scrolls with the page until it reaches the top, then sticks."
- **AND** a `sticky` child with `top: 20` reads "Scrolls with the page until it’s 20px from the top, then sticks. It never leaves its parent."
- **AND** `absolute` in a containing parent A reads "Positioned from its parent, A.", and on the Stage "Positioned from the Stage, so it scrolls with the page."
- **AND** `fixed` on the Stage reads "Positioned from the viewport, so it stays put when you scroll."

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

### Requirement: Fixes that work

The view SHALL offer one-click fixes for covered, trapped and cut-off boxes. Each SHALL be tested on a copy of the scene first and offered only if it works. Each covering entry SHALL show at most three, none of them twice, and SHALL leave out the fixes that are already offered for a trapped box. Applying one SHALL keep every box where it is on screen, as far as possible, and SHALL be one undoable step.

#### Scenario: Focus after a fix

- **WHEN** the user presses a fix with the keyboard, and the fix is not needed any more
- **THEN** keyboard focus moves to the view

#### Scenario: Fixes for Modal

- **WHEN** Modal is selected in the starting scene
- **THEN** the fixes are "Set Card to z-index: auto", "Move Modal to the Stage" and "Set Card to z-index: 11", and each one puts Modal above Header

### Requirement: Kinds of fix

Fixes SHALL be considered in this order: isolating a parent whose child paints behind it; removing what makes a parent a stacking context; moving the box out to the Stage; and giving the compared box a level one above its rival, making it `relative` first if its `z-index` would not apply. A fix works if it brings the box in front of the one it is compared with.

#### Scenario: Child behind its parent

- **WHEN** C has `z-index: -1` inside A, a `relative` box with `auto`
- **THEN** the fixes are "Add isolation: isolate to A" and "Set C to z-index: 1"

#### Scenario: Child behind its parent and its sibling

- **WHEN** A also holds D, a `static` box that covers C
- **THEN** the fixes are the same, and "Add isolation: isolate to A" puts C between A and D

#### Scenario: Static box

- **WHEN** the `static` box B is covered by the `relative` box A with `auto`
- **THEN** the fix is "Set B to position: relative and z-index: 1"

#### Scenario: Several causes

- **WHEN** Card has `z-index: 1` and transform on, and Modal is selected
- **THEN** one fix is "Remove transform from Card and set z-index: auto"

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
- **THEN** "Card is covered by Header" is announced once, after release

### Requirement: Covered areas

Every area where another box covers the selected box SHALL be hatched on the Stage. The hatching SHALL follow boxes that scroll and boxes that hold still. A child whose parent covers the same area SHALL NOT be hatched again.

#### Scenario: Modal covered by Header

- **WHEN** Modal is selected in the starting scene
- **THEN** only the area where Header covers Modal is hatched

### Requirement: Anchor hints

Selecting a box anchored to the frame SHALL outline the frame with the label "Viewport: fixed boxes are positioned from here". Selecting a `relative` box with an offset SHALL outline its original place as "Original position".

#### Scenario: Card selected

- **WHEN** Card (`relative`, top 110) is selected
- **THEN** a dashed outline 110px above Card is labelled "Original position"

#### Scenario: Trapped box selected

- **WHEN** Modal is selected and transform is on for Card
- **THEN** the frame has no outline, because Modal is positioned from Card
