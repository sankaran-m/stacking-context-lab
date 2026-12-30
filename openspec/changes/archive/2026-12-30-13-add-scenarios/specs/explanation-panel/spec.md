# Spec Delta

## MODIFIED Requirements

### Requirement: Kinds of fix

Fixes SHALL be considered in this order: isolating a parent whose child paints behind it; removing what makes a parent a stacking context; moving the box out to the Stage; and giving the compared box a level one above its rival, making it `relative` first if its `z-index` would not apply. A fix works if it brings the box in front of the one it is compared with.

#### Scenario: Child behind its parent

- **WHEN** C has `z-index: -1` inside A, a `relative` box with `auto`
- **THEN** the fixes are "Add isolation: isolate to A" and "Set C to z-index: 1"

#### Scenario: Child behind its parent and its sibling

- **WHEN** A also holds D, a `static` box that covers C
- **THEN** the fixes are the same, and "Add isolation: isolate to A" puts C between A and D

#### Scenario: Static box

- **WHEN** the `static` box B is covered by the `relative` box A with `auto`
- **THEN** the fix is "Set B to position: relative and z-index: 1"

#### Scenario: Several causes

- **WHEN** Card has `z-index: 1` and transform on, and Modal is selected
- **THEN** one fix is "Remove transform from Card and set z-index: auto"
