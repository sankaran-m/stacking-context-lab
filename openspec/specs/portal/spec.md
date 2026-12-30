# portal Specification

## Purpose

Defines child boxes rendered into the Stage canvas via a portal while staying under their logical parent in the layer tree, and explains how portals differ from normal nesting and the top layer.

## Requirements

### Requirement: Rendering a child in a portal

Every child box SHALL offer a "Portal" toggle in Properties. Turning it on SHALL render the box at the end of the Stage canvas instead of inside its parent, keep it in the same place on screen, and free it from its parent's stacking context, options, containing block and `overflow: clip`. Turning it off SHALL return the box to its parent's DOM slot and keep it in place. Each change SHALL be one undoable step. Top-level boxes SHALL NOT offer Portal.

#### Scenario: Escaping clip and parent context

- **WHEN** Tooltip, an `absolute` child of Card (which has `z-index: 1` and `overflow: clip`), has Portal turned on
- **THEN** Tooltip is rendered directly inside the Stage canvas after top-level boxes, stays at the same screen coordinates, is no longer cut off by Card, and does not stretch Card

#### Scenario: Undo and focus

- **WHEN** Tooltip has keyboard focus on the Stage, Portal is turned on, and then Undo is pressed
- **THEN** Tooltip is back inside Card at its original offsets and still has keyboard focus

### Requirement: Page z-index still applies

A portaled box SHALL compete with top-level boxes on the Stage using its own `z-index` and DOM order after top-level boxes. Unlike the top layer, a top-level box with a higher `z-index` SHALL still cover a portaled box.

#### Scenario: Covered by a higher header

- **WHEN** Tooltip is portaled with `z-index: 20` and overlaps Header (`fixed`, `z-index: 50`)
- **THEN** Header covers Tooltip, and the explanation compares both on the Stage at levels 50 and 20

#### Scenario: Same level tie

- **WHEN** Tooltip is portaled with `z-index: 10` and overlaps Header (`fixed`, `z-index: 10`)
- **THEN** Tooltip is in front of Header because portaled boxes render after top-level boxes in the DOM

### Requirement: Interaction with the top layer

When a child box is opened in the top layer (`dialog` or `popover`), the top layer SHALL take precedence and the Portal toggle SHALL be disabled with a note explaining why.

#### Scenario: Top layer active

- **WHEN** a child box is opened as a `popover`
- **THEN** the Portal switch is disabled and a note states that a box in the top layer already leaves its parent

### Requirement: Portal adds no stacking context or exception

Rendering a box in a portal SHALL use real CSS with no exception to the Stage integrity check.

#### Scenario: Random scenes with portals

- **WHEN** the paint-order and integrity checks run on random scenes that include portaled children
- **THEN** the browser paint order matches the engine rules and only the approved ancestors create stacking contexts

### Requirement: Portal in Layers, Properties, Explanation and 3D

In the Layers tree, a portaled child SHALL stay under its logical parent with a portal indicator and screen-reader description. In Properties, toggling Portal SHALL keep the control focusable and explain when a `static` box follows Stage flow. In Explanations, a portaled child SHALL never report being trapped or cut off by its logical parent. In the 3D view, its sheet SHALL show its Stage level instead of `inside <parent>`.

#### Scenario: Trapped check skipped

- **WHEN** a portaled `fixed` child of a transformed, `z-index: 1` parent is selected
- **THEN** the explanation does not report it as trapped in that parent, and describes it as fixed to the viewport

#### Scenario: 3D sheet label

- **WHEN** a portaled child with `z-index: 20` is viewed in 3D
- **THEN** its sheet reads `level 20`, not `z 20 inside Card`

### Requirement: Real code in the CSS view and HTML export

For a portaled child, the CSS view SHALL show its real CSS lines followed by a note (not copied) stating that the element is rendered at the end of the page container via a portal. The exported HTML page SHALL emit portaled boxes at the end of the page container in DOM order, matching the Stage with no script required.

#### Scenario: Exported page matches Stage

- **WHEN** a scene containing portaled children is exported to HTML
- **THEN** each portaled child appears after top-level boxes inside the page container and matches the Stage's positions and paint order

### Requirement: Portal scene

The scene menu SHALL include a scene demonstrating that a portal escapes a parent's `overflow: clip` and stacking context while still letting a higher page-level box (`Header`) stay in front.

#### Scenario: Start and solve

- **WHEN** the portal scene opens
- **THEN** Tooltip is cut off by Card and behind Header
- **WHEN** Portal is turned on for Tooltip
- **THEN** Tooltip is no longer cut off, sits in front of Card, stays behind Header, and the scene is solved
