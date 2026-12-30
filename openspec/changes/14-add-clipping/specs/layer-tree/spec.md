# Spec Delta

## MODIFIED Requirements

### Requirement: Changing between box and child

A child moved out to the Stage SHALL become a top-level box of at least 120 × 80 and keep its solid colour. A top-level box moved into a parent SHALL lose its isolation, opacity, transform, filter, `overflow` and `display` settings, because children do not have them.

#### Scenario: Small child moved out

- **WHEN** a child of 48 × 40 is moved out to the Stage
- **THEN** it becomes 120 × 80

#### Scenario: Box with opacity moved in

- **WHEN** a childless box with opacity on is moved into another box
- **THEN** its opacity is 1, and the panel offers no option switches for it
