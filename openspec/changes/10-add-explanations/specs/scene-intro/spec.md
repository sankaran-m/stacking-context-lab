# Spec Delta

## Purpose

Defines the short text that introduces the scene on the Stage, and a way to start the scene again.

## ADDED Requirements

### Requirement: Scene text

A strip above the Stage SHALL show the text that belongs to the loaded scene. At 960px or less, everything after the first sentence SHALL be hidden behind "More", and that choice SHALL be saved.

#### Scenario: Starting scene

- **WHEN** the lab opens
- **THEN** the strip reads "Modal is fixed with z-index: 9999, yet Header covers it with only 10. Card has z-index: 1, so it creates a stacking context. Outside Card, Modal counts as 1."

#### Scenario: Another scene

- **WHEN** a test loads a scene with different text
- **THEN** the strip shows that text, with no other change to the app

#### Scenario: Narrow window

- **WHEN** the window is 800px wide and the user presses "More"
- **THEN** the rest of the text appears and the button reads "Less"

### Requirement: Reset

A top bar button SHALL reload the starting scene, open all folded layers and scroll the Stage to the top. It SHALL be one undoable step, with a message offering Undo.

#### Scenario: Undo a reset

- **WHEN** the user moves Card, presses Reset and then Undo in the message
- **THEN** the message reads "Scene reset."
- **AND** Card is back where the user moved it
