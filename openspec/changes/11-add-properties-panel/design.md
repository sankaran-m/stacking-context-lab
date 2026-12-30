# Design

## Context

Changing `position`, or turning on transform or filter for a parent, changes what a box is anchored to. Without correction, the box would jump.

## Goals / Non-Goals

**Goals:**

- A half-typed value is never lost or applied by mistake.

**Non-Goals:**

- Editing CSS as text.
- Properties beyond those the lab teaches.

## Decisions

### 1. Number fields keep a draft while focused

"-" is not a number, but it must survive on the way to "-1". The shared number field from `04-add-design-system` shows its own draft while focused, and the applied value after committing. Dragging its label is added here.

### 2. Real form controls

Choices are the shared radio buttons, checkboxes and selects from `04-add-design-system`, so arrow keys, Space and screen readers work without extra code.

### 3. Changes that keep boxes in place use `probe`

The command records positions, applies the change, measures, and corrects the offsets. While measuring, `relative` stands in for `sticky`, so a stuck box does not give a false position.

### 4. Notes are data

Notes are messages from the catalogue, as defined in `03-add-i18n`, so the engine never builds text. `12-add-explanations` works the same way.

## Risks / Trade-offs

- [Position changes have many combinations] → The expected results cover every pair of positions, for top-level boxes and children.
