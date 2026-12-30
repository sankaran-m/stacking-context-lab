# parent-auto-expansion Specification

## Purpose

Defines how a parent box grows so its children stay inside it, and how it returns to its own size when the extra room is no longer needed.

## Requirements

### Requirement: Grow to the right and bottom

A parent SHALL be drawn large enough to keep every child it contains at least 14px inside its right and bottom edges. The parent's stored width and height SHALL NOT change, and its label SHALL add "stretched to fit" while it is drawn larger.

#### Scenario: Child dragged past the corner

- **WHEN** Child 1 (`absolute`, 112 × 112 at 16, 48) in Box A (`absolute`, 200 × 200 at 256, 204) is dragged by 200px right and 150px down
- **THEN** Box A is drawn at 344 × 326, its stored size is still 200 × 200, and its label adds "stretched to fit"

#### Scenario: Child dragged back

- **WHEN** Child 1 is dragged back to where it started
- **THEN** Box A is drawn at 200 × 200 again

### Requirement: Grow to the left and top

When a child is pushed closer than 8px to its parent's left or top edge, a `relative`, `absolute` or `fixed` parent SHALL extend outward on that side by the difference. The parent's opposite edge and its other children SHALL stay where they are on screen. Room that no child needs any more SHALL be given back when a gesture ends, or when a child is deleted or moved out.

#### Scenario: Child pushed past the left edge

- **WHEN** from the same starting point, Child 1 is dragged 60px left
- **THEN** Box A's left edge moves to 206, its right edge stays at 456, and Child 1 is 8px inside the new left edge

#### Scenario: Room is given back

- **WHEN** Child 1 is dragged 60px right again
- **THEN** Box A's left edge returns to 256 and its size to 200 × 200

#### Scenario: Parent that cannot shift

- **WHEN** a child of a `static` or `sticky` parent is dragged past the parent's left edge
- **THEN** the child stops 8px inside the edge and the parent does not grow on that side

### Requirement: Only contained children count

A child that is anchored to the Stage or the frame instead of its parent SHALL NOT make the parent grow. A parent that cuts off its content SHALL NOT grow on any side, whatever its children do, and its children SHALL be able to move past its edges.

#### Scenario: Fixed child becomes contained

- **WHEN** Card (350px wide) has filter on and holds the `fixed` Modal (260px wide) with a left value of 148
- **THEN** Card is drawn 424px wide to contain Modal, and 350px wide when filter is off

#### Scenario: Parent that cuts off its content

- **WHEN** Box A (`absolute`, 200 × 200) cuts off its content, and Child 1 (`absolute`, 112 × 112 at 16, 48) is dragged 200px right, and then 60px left of where it started
- **THEN** Box A is drawn at 200 × 200 both times, and its label never adds "stretched to fit"

### Requirement: Growth is animated

Growing and shrinking SHALL ease over 0.2 seconds, while measurements use the final size at once. A parent resized by its own handle SHALL follow the pointer without easing. With reduced motion on, no size change SHALL be animated.

#### Scenario: Reduced motion

- **WHEN** the system asks for reduced motion and a child makes its parent grow
- **THEN** the parent appears at its final size immediately
