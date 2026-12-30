# Spec Delta

## MODIFIED Requirements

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
