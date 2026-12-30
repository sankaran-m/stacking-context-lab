# design-system Specification

## Purpose

Defines the colors and shared controls that every screen is built from.

## Requirements

### Requirement: One palette

Every color in the interface SHALL come from the theme. A color written in the stylesheet of a component SHALL fail the lint check.

#### Scenario: Color in a component

- **WHEN** a developer writes `color: #0070f3` or `color: oklch(50% 0.2 250)` in a component's stylesheet
- **THEN** the lint check fails and names the line

#### Scenario: Dark theme

- **WHEN** the system switches from the light to the dark theme
- **THEN** the interface changes to the dark colors without a reload
- **AND** demo boxes keep their colors

### Requirement: Readable contrast

In both themes, text SHALL have a contrast of at least 4.5:1 with its background. The focus ring and the edges of checkboxes SHALL have at least 3:1. Disabled controls are exempt.

#### Scenario: Secondary text on a field

- **WHEN** secondary text is shown on a field in the light and in the dark theme
- **THEN** its contrast is at least 4.5:1 in both

### Requirement: Controls work with a keyboard

Every shared control SHALL be usable with a keyboard alone, SHALL show a focus ring when reached that way, and SHALL have an accessible name.

#### Scenario: Tabs

- **WHEN** focus is on the first of three tabs and the user presses the right arrow key
- **THEN** focus moves to the second tab

#### Scenario: Select

- **WHEN** focus is on a select and the user presses Enter, the down arrow key and Enter
- **THEN** the next option is chosen and the menu closes

#### Scenario: Dialog

- **WHEN** a dialog is opened from a button and the user presses Escape
- **THEN** the dialog closes and focus returns to that button

### Requirement: Popups leave the Stage alone

Opening or closing a tooltip, menu, dialog or message SHALL NOT change any property that creates a stacking context on the Stage or its ancestors.

#### Scenario: Open dialog

- **WHEN** the help dialog opens
- **THEN** `transform`, `opacity`, `filter`, `isolation`, `contain`, `will-change`, `position` and `z-index` are unchanged on every ancestor of the Stage
