# Spec Delta

## MODIFIED Requirements

### Requirement: Only contained children count

A child that is anchored to the Stage or the frame instead of its parent SHALL NOT make the parent grow. A parent that cuts off its content SHALL NOT grow on any side, whatever its children do, and its children SHALL be able to move past its edges.

#### Scenario: Fixed child becomes contained

- **WHEN** Card (350px wide) has filter on and holds the `fixed` Modal (260px wide) with a left value of 148
- **THEN** Card is drawn 424px wide to contain Modal, and 350px wide when filter is off

#### Scenario: Parent that cuts off its content

- **WHEN** Box A (`absolute`, 200 × 200) cuts off its content, and Child 1 (`absolute`, 112 × 112 at 16, 48) is dragged 200px right, and then 60px left of where it started
- **THEN** Box A is drawn at 200 × 200 both times, and its label never adds "stretched to fit"
