# stage-views Specification

## Purpose

Defines the other ways to look at the scene: outlines around every stacking context, a 3D view that separates the layers, and zoom.

## Requirements

### Requirement: View controls

The Stage toolbar SHALL also offer the 2D and 3D choice, the stacking-context toggle, and zoom out, fit and zoom in. Zoom and the toggle SHALL be unavailable in 3D. Zoom out SHALL be disabled at 50% and zoom in at 200%. At 480px or less, zoom out and zoom in SHALL be hidden.

#### Scenario: Controls in 3D

- **WHEN** the user switches to 3D
- **THEN** zoom and the stacking-context toggle are disabled

### Requirement: Outlining stacking contexts

A toggle SHALL outline the Stage as the root context and every box that creates a stacking context, with a name label on top-level boxes. `O` SHALL switch it, and the choice SHALL be saved.

#### Scenario: Toggle on

- **WHEN** the toggle is turned on in the starting scene
- **THEN** four outlines appear: "Stage (root stacking context)", "Header (stacking context)", "Card (stacking context)", and an unlabelled one around Modal

### Requirement: 3D view

The 3D view SHALL show each box as a sheet raised by its place in the paint order. Each sheet SHALL show its name and its level, "normal flow", or for a `fixed` child held by its parent, its `z-index` and that parent. Clicking a sheet SHALL select its box. `3` SHALL switch between 2D and 3D.

#### Scenario: Starting scene in 3D

- **WHEN** the user switches to 3D
- **THEN** from the bottom up the sheets are Section 1, Section 2, Card, Modal and Header, and Modal's sheet reads "z 9999 inside Card"

#### Scenario: Reload in 3D

- **WHEN** the user reloads while in the 3D view
- **THEN** the lab opens in 2D

#### Scenario: Reduced motion

- **WHEN** reduced motion is on and a box is reordered in the 3D view
- **THEN** its sheet appears at its new height without animating

#### Scenario: Typing in a field

- **WHEN** the user types "3" in the `z-index` field
- **THEN** the view does not change

### Requirement: Orbiting

Dragging in the 3D view SHALL turn it by 0.3 degrees per pixel, with tilt limited to between 0 and 85 degrees. A press that moves less than 4px SHALL count as a click. The angle SHALL be saved.

#### Scenario: Orbit

- **WHEN** the view starts at tilt 54 and turn -32, and the user drags 100px right and 20px down
- **THEN** tilt is 48 and turn is -62

### Requirement: Zoom steps

Zoom SHALL scale the whole Stage frame between 50% and 200%, in steps of 50, 67, 80, 90, 100, 125, 150 and 200. Ctrl or Cmd with the wheel SHALL zoom smoothly within the same range. Outlines and handles SHALL keep their size on screen.

#### Scenario: Step in and out

- **WHEN** zoom is 100% and the user zooms in twice and then out three times
- **THEN** the values are 125%, 150%, 125%, 100% and 90%

### Requirement: Zoom shortcuts

Ctrl with plus (or the = key), minus and 0 SHALL zoom in, zoom out and fit. In the 3D view these keys SHALL keep the browser's own action.

#### Scenario: Zoom in by keyboard

- **WHEN** zoom is 100% in the 2D view and the user presses Ctrl and plus
- **THEN** zoom is 125%, and the browser's own zoom does not change

### Requirement: Fit

Fit SHALL choose the largest zoom, up to 100%, that shows the area the scene asks for, which is 680 × 480 in the starting scene. Until the user zooms by hand, the Stage SHALL refit when its size changes. Reset SHALL return to fit. A zoom set by hand SHALL be saved.

#### Scenario: Narrow window

- **WHEN** the visible Stage area is 340px wide and at least 480px tall, and zoom is on fit
- **THEN** zoom is 50%

#### Scenario: Reload after zooming

- **WHEN** the user zooms to 125% and reloads
- **THEN** zoom is 125%

### Requirement: Editing while zoomed

Moving and resizing SHALL be corrected for zoom, so a box follows the pointer at every zoom level.

#### Scenario: Drag at 125% zoom

- **WHEN** zoom is 125% and the user drags Card 50px right
- **THEN** Card's left value increases by 40

### Requirement: Zoom adds no stacking context

Zooming SHALL change only the scale of the Stage frame. It SHALL NOT add a stacking context to a demo box or to any other ancestor.

#### Scenario: Check at 125%

- **WHEN** the integrity check runs at 125% zoom
- **THEN** it finds only the three approved ancestors, and the boxes that create stacking contexts are the same as at 100%
