# scene-intro Specification

## Purpose

Defines the short text that introduces the scene on the Stage, and a way to start the scene again.

## Requirements

### Requirement: Scene text

A strip above the Stage SHALL show the scene menu and the text that belongs to the open scene: its introduction, or what to remember once it is solved. At 960px or less, everything after the first sentence SHALL be hidden behind "Show more", and that choice SHALL be saved. The Stage SHALL NOT move when a scene is solved.

#### Scenario: Starting scene

- **WHEN** the lab opens
- **THEN** the strip reads "Modal has z-index: 9999, but Header covers it with just 10. Modal is inside Card, which is a stacking context with z-index: 1. To the rest of the page, Modal is only as high as Card."

#### Scenario: Another scene

- **WHEN** a test loads a scene with different text
- **THEN** the strip shows that text, with no other change to the app

#### Scenario: Narrow window

- **WHEN** the window is 800px wide and the user presses "Show more"
- **THEN** the rest of the text appears and the button reads "Show less"

#### Scenario: Solved in a wide window

- **WHEN** the window is 1440px wide and the user solves any scene
- **THEN** the Stage frame keeps its place and its size

### Requirement: Reset

A top bar button SHALL return the open scene to how it starts, select the box it starts with, open all folded layers and scroll the Stage to the top. It SHALL be one undoable step, with a message offering Undo.

#### Scenario: Undo a reset

- **WHEN** the user moves Card, presses Reset and then Undo in the message
- **THEN** the message reads "Scene reset"
- **AND** Card is back where the user moved it

#### Scenario: Nothing to undo

- **WHEN** the user presses Reset and the scene had not changed
- **THEN** the message reads "Scene reset", without Undo

#### Scenario: Reset another scene

- **WHEN** the user opens "Gallery arrow", sets Toolbar to `z-index: 3` and presses Reset
- **THEN** "Gallery arrow" is still open, and Toolbar has `z-index: 1`
