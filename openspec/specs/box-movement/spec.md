# box-movement Specification

## Purpose

Defines how users select, move and resize demo boxes on the Stage by pointer and keyboard, and the limits that apply.

## Requirements

### Requirement: Selecting boxes

Pressing or focusing a box on the Stage SHALL select it. Pressing empty Stage space, or Escape while a box has focus, SHALL clear the selection. At most one box SHALL be selected.

#### Scenario: Select and clear

- **WHEN** the user presses Card on the Stage and then presses Escape
- **THEN** Card is selected, then nothing is selected and focus is on the Stage region

### Requirement: Selection outline

The selected box SHALL be outlined above all demo boxes, whatever their `z-index`. The outline SHALL follow the box while it moves, resizes or scrolls.

#### Scenario: Fixed and scrolling boxes

- **WHEN** Header is selected, then Card, and each time the Stage is scrolled down by 100px
- **THEN** the outline holds still around Header, and moves up by 100px with Card

### Requirement: Moving by pointer

Dragging a box with the main pointer button SHALL move it once the pointer has travelled at least 4px. Distances SHALL be corrected for scrolling during the drag.

#### Scenario: Drag

- **WHEN** the user drags Card from left 0, top 110 by 50px right and 30px down
- **THEN** Card is at left 50, top 140

#### Scenario: Small movement

- **WHEN** the pointer moves 3px before release
- **THEN** the box is selected and does not move

### Requirement: Moving by keyboard

With a box focused on the Stage, arrow keys SHALL move it by 4px, or by 20px with Shift.

#### Scenario: Nudge

- **WHEN** Card is focused and the user presses Right five times and then Shift+Down once
- **THEN** Card's left increases by 20 and its top by 20

### Requirement: Movement limits

A box SHALL stay inside the Stage canvas, or inside the visible frame when it holds still during scrolling. A contained child SHALL NOT push its parent past those limits.

#### Scenario: Moving past the left edge

- **WHEN** Card, which starts 40px from the canvas edge, is moved far to the left
- **THEN** it stops at the canvas edge with a left value of -40

### Requirement: Static boxes do not move

Trying to move a `static` box SHALL leave it in place and show a message explaining that `left` and `top` can’t move it, with a "Make it relative" button.

#### Scenario: Drag a static box

- **WHEN** the user drags Section 2 and presses "Make it relative" in the message
- **THEN** the message reads "Section 2 is static, so left and top can’t move it"
- **AND** Section 2 becomes `relative` with left 0 and top 0, and has not moved on screen

### Requirement: Resize handles

The selected box SHALL show resize handles on its corners and edges. `static` and `sticky` boxes SHALL show only the right, bottom and bottom-right handles. An edge handle SHALL be hidden when that edge is shorter than 64px. On touch devices each handle SHALL react to a touch within an area of 40px that grows away from the box, so the inside of a small box stays free for dragging.

#### Scenario: Handles by position

- **WHEN** Card (`relative`) and then Section 1 (`static`) is selected
- **THEN** Card shows eight handles and Section 1 shows three

#### Scenario: Smallest box on a touch device

- **WHEN** a child of 48 × 40 is selected on a touch device, and the user drags from its middle
- **THEN** the child moves and is not resized

### Requirement: Resizing

Corner handles SHALL keep the box's proportions unless Shift is held. Edge handles SHALL change one side. Sizes SHALL snap to 10px, and an edge SHALL snap to match the other side when within 10px. Pulling the left or top SHALL keep the opposite side in place. The live size SHALL be shown.

#### Scenario: Edge snaps to the grid

- **WHEN** Card (350 × 290) has its right edge pulled by 47px
- **THEN** it becomes 400 × 290

#### Scenario: Edge snaps to a square

- **WHEN** the right edge is then pulled back by 103px
- **THEN** Card becomes 290 × 290, and the size label reads "290 × 290, square" during the drag

#### Scenario: Corner with and without Shift

- **WHEN** the bottom-right corner is pulled by 44px right and 10px down, once normally and once more with Shift held
- **THEN** Card becomes 330 × 330, then 370 × 340

### Requirement: Size limits

A box on the Stage SHALL stay between 120 × 80 and 1200 × 1200, and a child between 48 × 40 and 900 × 900. Handles SHALL NOT shrink a parent below what its contained children need, unless it cuts off its content.

#### Scenario: Shrinking around a child

- **WHEN** Box A (200 × 200, `absolute`) holds Child 1 (`absolute`, 112px wide at left 16), and Box A's right edge is pulled far to the left
- **THEN** Box A stops at 144px wide

#### Scenario: Parent that cuts off its content

- **WHEN** the same Box A cuts off its content, and its right edge is pulled far to the left
- **THEN** Box A stops at 120px wide

### Requirement: Interaction adds no stacking context

Selecting, dragging, resizing and auto-expanding SHALL NOT add a property that creates a stacking context to any demo box or ancestor.

#### Scenario: Plain box through every interaction

- **WHEN** a `relative` box with `z-index: auto` and no options is selected, dragged, resized and auto-expanded
- **THEN** its computed style never creates a stacking context, and the approved ancestors are unchanged
