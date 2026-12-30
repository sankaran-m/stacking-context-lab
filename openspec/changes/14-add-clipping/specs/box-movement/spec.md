# Spec Delta

## MODIFIED Requirements

### Requirement: Size limits

A box on the Stage SHALL stay between 120 × 80 and 1200 × 1200, and a child between 48 × 40 and 900 × 900. Handles SHALL NOT shrink a parent below what its contained children need, unless it cuts off its content.

#### Scenario: Shrinking around a child

- **WHEN** Box A (200 × 200, `absolute`) holds Child 1 (`absolute`, 112px wide at left 16), and Box A's right edge is pulled far to the left
- **THEN** Box A stops at 144px wide

#### Scenario: Parent that cuts off its content

- **WHEN** the same Box A cuts off its content, and its right edge is pulled far to the left
- **THEN** Box A stops at 120px wide
