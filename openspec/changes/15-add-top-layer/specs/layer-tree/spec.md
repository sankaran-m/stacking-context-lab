# Spec Delta

## MODIFIED Requirements

### Requirement: Layer list

The panel SHALL list the Stage first, then every box in DOM order with children indented under their parent. Each row SHALL show the box's colour, name, position and `z-index`, except that a `static` box with `auto` shows only its position, and a box in the top layer shows "top layer" instead of the `z-index`. A child in the top layer SHALL stay under its parent.

#### Scenario: Starting scene

- **WHEN** the starting scene is shown
- **THEN** the rows are Stage "block", Header "fixed 10", Card "relative 1", Modal "fixed 9999", Section 1 "static" and Section 2 "static"

#### Scenario: Modal as a dialog

- **WHEN** Modal is opened as a `dialog`
- **THEN** its row is still under Card and reads "fixed top layer", without a lock
