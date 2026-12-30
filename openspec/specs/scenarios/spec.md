# scenarios Specification

## Purpose

Defines the scenes users can choose from, how they switch between them without losing work, and how the lab tells them that they solved one.

## Requirements

### Requirement: Scene menu

The introduction strip SHALL offer a "Scene" menu that lists every scene and shows which one is open. No scene SHALL be locked.

#### Scenario: Scenes in the menu

- **WHEN** the user opens the menu
- **THEN** it lists "z-index trap", "Photo and caption", "Banner behind a photo", "Sticky toolbar", "Gallery arrow", "Hidden ribbon", "Date picker in a row", "Fixed video player", "Drawer and alert", "Cut-off menu" and "Modal and menu", in this order

#### Scenario: Phone

- **WHEN** the window is 390px wide
- **THEN** the menu is above the text of the scene, and every scene can be chosen

### Requirement: Opening a scene

Choosing a scene SHALL show its boxes as they are at the start, select the box it starts with, open all folded layers and scroll the Stage to the top. It SHALL be one undoable step. Which scene is open SHALL be saved.

#### Scenario: Open a scene and go back

- **WHEN** the user moves Card in the starting scene, opens "Sticky toolbar" and presses undo
- **THEN** Toolbar is selected after opening
- **AND** after undoing, the menu shows "z-index trap", its introduction is back, Card is where the user moved it, and Modal is selected

#### Scenario: Leaving a scene with changes

- **WHEN** the user moves Card and opens another scene
- **THEN** a message reads "You opened another scene. Undo brings back your changes.", with an "Undo" button

#### Scenario: Leaving a scene without changes

- **WHEN** the user opens another scene without having changed the first one
- **THEN** no message appears

#### Scenario: Reload

- **WHEN** the user opens "Hidden ribbon", changes Ribbon to `z-index: 1` and reloads
- **THEN** "Hidden ribbon" is open, with its introduction, and Ribbon still has `z-index: 1`

### Requirement: Solved scenes

While a scene meets its conditions, the strip SHALL show "Solved" and what to remember, in place of the introduction. Every change that meets the conditions SHALL count, whatever its values. Where the boxes are on the Stage SHALL NOT matter. The result SHALL follow every change, and SHALL NOT be saved separately or counted.

#### Scenario: Solved, and then undone

- **WHEN** the user sets Toolbar to `z-index: 1` in "Sticky toolbar", and then presses undo
- **THEN** the strip reads "Solved" and "A z-index of 1 is enough, because no other box here has one. A higher number wouldn’t do more. It would only make the next box need an even higher one."
- **AND** after undoing, it shows the introduction again

#### Scenario: Another solution

- **WHEN** the user sets Toolbar to `z-index: 9999` instead, or Article to `static`
- **THEN** the scene is solved as well

#### Scenario: Box dragged away

- **WHEN** the user drags Caption in "Photo and caption" to a place where it overlaps nothing
- **THEN** the scene is not solved

#### Scenario: Box deleted

- **WHEN** the user deletes Photo in "Photo and caption"
- **THEN** the scene is not solved

#### Scenario: Screen reader

- **WHEN** a scene is solved
- **THEN** "Solved" and what to remember are announced once

### Requirement: Next scene

A solved scene SHALL offer a "Next scene" button that opens the scene after it in the menu. The last scene SHALL NOT have one.

#### Scenario: Continue by keyboard

- **WHEN** the starting scene is solved and the user presses Enter on "Next scene"
- **THEN** "Photo and caption" is open, and the scene menu has focus

#### Scenario: Last scene

- **WHEN** the last scene in the menu is solved
- **THEN** the strip shows what to remember, without a "Next scene" button

### Requirement: Solving the starting scene

The starting scene SHALL be solved when Modal is in front of Header.

#### Scenario: Every offered fix

- **WHEN** the user presses "Set Card to z-index: auto", "Move Modal to the Stage" or "Set Card to z-index: 11"
- **THEN** the scene is solved

### Requirement: Photo and caption

This scene SHALL show that order or `position` can be enough. Caption, Photo and Menu are children of Post, in this order and without a `z-index`. It SHALL be solved when Menu is in front of Caption, Caption in front of Photo, and Photo in front of Post.

#### Scenario: Start

- **WHEN** the scene opens
- **THEN** Caption is selected, and it is covered by Photo and Menu

#### Scenario: Adding a number

- **WHEN** Caption is set to `z-index: 1`
- **THEN** it is in front of Photo and also of Menu, and the scene is not solved

#### Scenario: Order or position

- **WHEN** Caption is moved one place later in the DOM, or Photo is changed to `static`
- **THEN** Caption is in front of Photo and behind Menu, and the scene is solved

### Requirement: Banner behind a photo

This scene SHALL show when a `z-index` counts. Banner is `static` with `z-index: 50`, and Photo is `absolute` with `auto`, both in Product. It SHALL be solved when Banner is in front of Photo, and Photo in front of Product.

#### Scenario: Higher number

- **WHEN** Banner is set to `z-index: 9999`
- **THEN** Photo still covers it, and the scene is not solved

#### Scenario: Position or flex

- **WHEN** Banner is changed to `relative`, or Product to `display: flex`
- **THEN** Banner is in front of Photo without having moved, and the scene is solved

### Requirement: Sticky toolbar

This scene SHALL show that the smallest `z-index` that works is enough. Toolbar is `sticky` with `auto`, and is followed by Article, which is `relative` with `auto`. It SHALL be solved when Toolbar is in front of Article, comes before it in the DOM, and is `sticky` or `fixed`.

#### Scenario: Scrolling

- **WHEN** the scene opens and the Stage is scrolled down by 200px
- **THEN** Article covers Toolbar

#### Scenario: Smallest number

- **WHEN** Toolbar is set to `z-index: 0`, and then to 1
- **THEN** the scene is not solved with 0, and is solved with 1

#### Scenario: Moved behind the article

- **WHEN** Toolbar is moved one place later in the DOM
- **THEN** it is below Article on the page, and the scene is not solved

### Requirement: Gallery arrow

This scene SHALL show how to keep numbers local. Toolbar has `z-index: 1` and Menu 2. Gallery is `relative` with `auto`, and holds Photo with 1 and Arrow with 2. It SHALL be solved when Menu is in front of Toolbar, Toolbar in front of Arrow and Photo, and Arrow in front of Photo.

#### Scenario: Start

- **WHEN** the scene opens
- **THEN** Toolbar is selected, and Arrow covers part of it

#### Scenario: Raising the toolbar

- **WHEN** the user presses the fix "Set Toolbar to z-index: 3"
- **THEN** Toolbar covers Arrow and also Menu, and the scene is not solved

#### Scenario: Isolation

- **WHEN** isolation is turned on for Gallery
- **THEN** Toolbar is in front of Arrow and behind Menu, and the scene is solved

### Requirement: Hidden ribbon

This scene SHALL show where a negative `z-index` is safe. Quote is `relative` with `auto`, and holds Ribbon with `z-index: -1` and Text, which is `static`. It SHALL be solved when Text is in front of Ribbon, and Ribbon in front of Quote.

#### Scenario: Start

- **WHEN** the scene opens
- **THEN** Ribbon is selected and cannot be seen, because Quote covers all of it

#### Scenario: Higher number

- **WHEN** Ribbon is set to `z-index: 1`, 0 or `auto`
- **THEN** it covers part of Text, and the scene is not solved

#### Scenario: Isolation

- **WHEN** the user presses the fix "Add isolation: isolate to Quote"
- **THEN** Ribbon is in front of Quote and behind Text, and the scene is solved

### Requirement: Date picker in a row

This scene SHALL show that an effect can create a stacking context. Row 1 and Row 2 are `static` with opacity on. Date picker is an `absolute` child of Row 1 with `z-index: 10`. It SHALL be solved when Date picker is in front of Row 2.

#### Scenario: Higher number

- **WHEN** Date picker is set to `z-index: 9999`
- **THEN** Row 2 still covers it, and the scene is not solved

#### Scenario: Without the effect

- **WHEN** opacity is turned off for Row 1, or Date picker is moved to the Stage
- **THEN** Date picker is in front of Row 2 without having moved, and the scene is solved

### Requirement: Fixed video player

This scene SHALL show how a parent changes what `fixed` means. Player is a `fixed` child of Article, which has transform on. It SHALL be solved when Player is `fixed`, positioned from the viewport, and in front of Article.

#### Scenario: Scrolling

- **WHEN** the scene opens and the Stage is scrolled down by 200px
- **THEN** Player moves up by 200px with Article

#### Scenario: Filter instead

- **WHEN** filter is turned on for Article and transform is turned off
- **THEN** Player still scrolls with Article, and the scene is not solved

#### Scenario: Free again

- **WHEN** transform is turned off for Article, or Player is moved to the Stage, and the Stage is then scrolled down by 200px
- **THEN** Player stays where it is in the frame, and the scene is solved

### Requirement: Drawer and alert

This scene SHALL show how ties are decided and how to plan levels. Toolbar has `z-index: 10`. Alert and Drawer both have 20, and Drawer comes later. It SHALL be solved when Alert is in front of Drawer, Drawer in front of Toolbar, and Toolbar in front of Page.

#### Scenario: Start

- **WHEN** the scene opens
- **THEN** Alert is selected, and it is covered by Drawer, because the levels match and Drawer comes later in the DOM

#### Scenario: Lowering the drawer too far

- **WHEN** Drawer is set to `z-index: 5`
- **THEN** Alert is in front of Drawer, but Toolbar covers Drawer, and the scene is not solved

#### Scenario: A level of its own

- **WHEN** Alert is set to `z-index: 30`, or Drawer to 15
- **THEN** the scene is solved
