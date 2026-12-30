# top-layer Specification

## Purpose

Defines boxes that open in the browser's top layer, how the lab shows them without covering itself, and how it explains when to use them.

## Requirements

### Requirement: Opening a box in the top layer

Every box SHALL offer "Top layer" with the choices "Off", `dialog` and `popover`. Choosing one of the last two SHALL make the box `fixed`, keep it in place on screen and draw it in front of every box that is not in the top layer. Its parent's stacking context, options and clipping SHALL NOT affect it. Turning it off SHALL leave the box `fixed` and in place. Each change SHALL be one undoable step.

#### Scenario: Menu as a popover

- **WHEN** Menu, an `absolute` child at 180, 150 in the scene "Modal and menu", is opened as a `popover`
- **THEN** it is `fixed` at 222, 272, has not moved on screen, and is no longer cut off by Card

#### Scenario: Undo

- **WHEN** the user then presses undo
- **THEN** Menu is `absolute` at 180, 150 again, and cut off

#### Scenario: Focus

- **WHEN** Menu has keyboard focus on the Stage, and undo or redo moves it into or out of the top layer
- **THEN** it still has focus

### Requirement: The lab stays usable

A box in the top layer SHALL NOT cover anything outside the Stage frame, and SHALL be cut off at the edges of the frame. Every other box SHALL still be selectable, and the outline of the selected box SHALL be in front of the top layer.

#### Scenario: Panels

- **WHEN** a `dialog` with `z-index: 2147483647` is moved to the left edge of the frame
- **THEN** no part of the Layers panel, the toolbar or a message is covered

#### Scenario: Box behind a dialog

- **WHEN** Modal is a `dialog` and the user presses Header on the Stage
- **THEN** Header is selected, and its outline and handles are in front of Modal

#### Scenario: Scrolling

- **WHEN** Card is selected, Modal is a `dialog`, and the Stage is scrolled down by 100px with the pointer over Modal
- **THEN** the outline moves up by 100px with Card, and Modal stays where it is

### Requirement: Same result as the real top layer

What the Stage shows SHALL match the real top layer of the browser: the place and size of every box, which box is in front, and the color of every pixel apart from rounding. The real box SHALL have the CSS that the CSS view shows, without the size limits that browsers give a `dialog`.

#### Scenario: Comparison

- **WHEN** at least 300 random scenes with a `dialog` or `popover`, clipping, options and scrolling are drawn on the Stage, and opened with `showModal()` or `showPopover()` in a document of their own
- **THEN** every box has the same place, and every overlapping pair has the same box in front

### Requirement: Backdrop

A `dialog` SHALL have a backdrop over the whole frame, black at 10%, directly behind it. The backdrop SHALL NOT catch the pointer. A `popover` SHALL NOT have one.

#### Scenario: Dialog and popover

- **WHEN** Modal is opened as a `dialog`, and Menu, which comes later in the DOM, as a `popover`
- **THEN** Header and Card are darker, and Modal and Menu are not

### Requirement: Top layer in the properties panel

The panel SHALL offer "Top layer" with the other stacking fields. While a box is in the top layer, its position SHALL be locked, and notes SHALL say what the choice means and that `z-index` has no effect.

#### Scenario: Notes

- **WHEN** Modal is a `dialog`, and is then changed to a `popover`
- **THEN** the note reads "In front of everything on the page. The rest of the page can’t be used until the dialog closes.", and then "In front of everything on the page. The rest of the page can still be used."
- **AND** the note on `z-index` reads "z-index has no effect in the top layer. The box that opened last is in front."
- **AND** the note on the position reads "A box in the top layer is positioned from the viewport."

### Requirement: Reasons in the top layer

When a compared box is in the top layer, the comparison SHALL show "top layer" instead of a level, and the reason SHALL name the top layer. No fix SHALL be offered that raises a `z-index` against it.

#### Scenario: In front of a page box

- **WHEN** Header is selected, and Modal, a `dialog`, covers it
- **THEN** the reason is "Modal is in the top layer, which is in front of everything on the page.", and no fix is offered

#### Scenario: Both in the top layer

- **WHEN** Modal and Menu are both in the top layer and overlap, Menu comes later in the DOM, and Modal is selected
- **THEN** the reason is "Menu and Modal are both in the top layer. The box that opened last is in front. The lab opens them in DOM order, so here that’s Menu."

### Requirement: Real code in the CSS view

For a box in the top layer, the CSS view SHALL mark `z-index` as ignored and add `margin: 0;` after the size, followed by `overflow: visible;` if the box does not cut off its content. A note below the code SHALL say how a real page opens the box, and that the lab draws it in its own way. The note SHALL NOT be part of what is copied.

#### Scenario: Dialog

- **WHEN** Modal is a `dialog` in the scene "Modal and menu"
- **THEN** the lines are `position: fixed;`, then `z-index: 9999; /* ignored */`, then `left: 300px;  top: 60px;`, then `width: 260px;  height: 140px;`, then `margin: 0;`, then `overflow: visible;`
- **AND** the note reads "On a real page, this is a dialog element opened with showModal(). Here, the lab draws it last in its frame, because a real one would cover the lab too."

#### Scenario: Box that cuts off its content

- **WHEN** Card is opened as a `popover` in the same scene
- **THEN** the last two lines are `margin: 0;` and `overflow: clip;`

#### Scenario: Popover

- **WHEN** Modal is changed to a `popover`
- **THEN** the note reads "On a real page, this box has the popover attribute and opens with showPopover(). Here, the lab draws it last in its frame, because a real one would cover the lab too."

### Requirement: Modal and menu

This scene SHALL show when to use the top layer instead of a higher `z-index`. Card is `relative` with `z-index: 1`, cuts off its content, and holds Modal, which is `fixed`, and Menu, which is `absolute`, both with `z-index: 9999`. It SHALL be solved when Modal is in front of Header, Header and Menu in front of Card, and nothing cuts off Menu.

#### Scenario: Start

- **WHEN** the scene opens
- **THEN** Modal is selected and covered by Header, and Card cuts off Menu

#### Scenario: Raising the card

- **WHEN** the user presses the fix "Set Card to z-index: 11"
- **THEN** Card covers Header, Menu is still cut off, and the scene is not solved

#### Scenario: Top layer

- **WHEN** Modal is opened as a `dialog`, and then Menu as a `popover`
- **THEN** the scene is not solved after the first change, and is solved after the second

#### Scenario: Without the top layer

- **WHEN** Modal and Menu are both moved to the Stage instead
- **THEN** the scene is solved
