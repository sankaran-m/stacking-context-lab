# Wording

All text in the app. Parts in braces are filled in. Box names in messages and explanations are bold, and CSS is shown as code. Full sentences for explanations and `z-index` notes are in the specs and in `expected-results.jsonl`.

## Top bar and layout

| Place              | Text                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| App title          | Stacking Context Lab                                                                                                                  |
| Page description   | Interactive CSS playground for learning z-index and stacking contexts.                                                                |
| Tooltips           | Undo Ctrl Z · Redo Ctrl Shift Z · Reset this scene · Hide panels Ctrl \\ · Copy the scene as a standalone page · Keyboard shortcuts ? |
| Button with text   | Copy HTML                                                                                                                             |
| Narrow layout tabs | Layers · Properties · Explain                                                                                                         |
| Inspector edge     | Drag to resize. Double-click to reset.                                                                                                |

## Stage and toolbar

| Place             | Text                                                                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Buttons with text | Box · Child · 2D · 3D · {zoom}%                                                                                                                           |
| Tooltips          | Add a box to the Stage · Add a child to {name} · Select a box first · Outline stacking contexts · Zoom out Ctrl - · Fit the scene Ctrl 0 · Zoom in Ctrl + |
| Box label         | {name} · {position} · z {value} · z {value} ignored · auto-expanded                                                                                       |
| Outline labels    | Stage (root context) · {name} context · Viewport: what fixed boxes anchor to · reserved flow slot                                                         |
| Size label        | {width} × {height} · {width} × {height} · square                                                                                                          |
| 3D view           | Height is paint order. Drag to orbit.                                                                                                                     |
| 3D sheets         | level {level} · normal flow · z {value}, inside {parent}                                                                                                  |

## Layers

| Place              | Text                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Heading, first row | Layers · Stage                                                                                                                       |
| Key                | Creates a stacking context · Fixed, but trapped by its parent · Rows follow DOM order. In a tie, the lower row wins.                 |
| Tooltips           | Add box · Add child · The root stacking context · Creates a stacking context · Fixed, but trapped in {parent} · position and z-index |

## Properties

| Place                | Text                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Headings             | Stage · Stacking · Also creates a stacking context · Layout                                                                                 |
| Field labels         | Parent · position · z-index · auto · isolation · opacity · transform · filter · left · top · margin-x · margin-y · width · height · display |
| Tooltips             | Duplicate (Ctrl D) · Delete (Del) · Earlier in the DOM ( [ ) · Later in the DOM ( ] ) · each colour name · the CSS each option adds         |
| Parent with children | On Stage, with 1 child · On Stage, with {count} children                                                                                    |
| Grown parent         | Grew to {width} × {height} to fit its children. · Keep                                                                                      |

## Explanation

| Place   | Text                                                                                                                                                                                                                     |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Views   | Explain · CSS                                                                                                                                                                                                            |
| Titles  | Nothing covers {name}. · {name} is covered by {names}. · {name} is trapped in {parent} · {name} is free of {parent} · CSS on {name} · Nothing selected                                                                   |
| Entries | Covered by {names} · Covers {names} · {name} carries {child} · flow                                                                                                                                                      |
| Fixes   | Isolate {name} · {name}: remove {options} · {name}: set z-index: auto · {name}: remove {options}, set z-index: auto · Move {name} out to Stage · {name}: z-index: {level} · {name}: position: relative, z-index: {level} |
| Button  | Copy CSS                                                                                                                                                                                                                 |

Several options are joined with " + ", as in "Card: remove opacity + transform". Lists of names use commas and a final "and".

## Scene introduction

| Place          | Text                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Starting scene | Modal is fixed with z-index: 9999, yet Header covers it with only 10. Card has z-index: 1, so it creates a stacking context. Outside Card, Modal counts as 1. |
| Buttons        | More · Less                                                                                                                                                   |

The first sentence is bold.

## Messages

| When                                    | Text                                                                                                         | Button             |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------ |
| Deleting                                | Deleted {name}.                                                                                              | Undo               |
| Resetting                               | Scene reset.                                                                                                 | Undo               |
| Moving to another parent                | Moved {name} into {parent}. · Moved {name} into the Stage.                                                   | Undo               |
| Moving a box with children into another | {name} has children. Boxes here nest one level deep.                                                         |                    |
| Moving into a child                     | Boxes here nest one level deep.                                                                              |                    |
| Moving a static box                     | {name} is static, so left and top do nothing.                                                                | Switch to relative |
| Selecting a box held out of view        | {name} is outside the visible frame.                                                                         | Bring it back      |
| Parent starts anchoring children        | {parent} is now the containing block for {names}.                                                            |                    |
| Parent stops anchoring children         | {parent} no longer anchors {names}. The Stage does. · {parent} no longer anchors {names}. The viewport does. |                    |
| Copying                                 | Copied the CSS. · Copied a standalone HTML page.                                                             |                    |
| Copying blocked                         | The browser blocked the clipboard. Allow it for this page, then try again.                                   |                    |

## Names for screen readers

| Item                 | Name                                                                                                                        |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Regions              | Layers · Introduction · Inspector · Properties · Explanation                                                                |
| Stage                | Stage. Scrollable. Tab to a box, then use arrow keys to move it.                                                            |
| Box                  | {name}, position {position}, z-index {value}, creates a stacking context                                                    |
| Layer tree and rows  | Layers in DOM order · {name}, {position}, z-index {value}, stacking context, trapped in {parent}                            |
| Row buttons          | Collapse {name} · Expand {name} · Add child to {name} · Rename layer                                                        |
| Add button in Layers | Add box to the Stage                                                                                                        |
| Stage toolbar        | Stage tools · Add box · Add child · View · Zoom {zoom}%. Fit the scene                                                      |
| Tab lists            | Panels · Explanation or code                                                                                                |
| Inspector edge       | Resize inspector                                                                                                            |
| Properties           | Name · Color · Display · Stage display · Duplicate {name} · Delete {name} · Move earlier in the DOM · Move later in the DOM |
| Comparison           | Compared on the Stage · Compared on {name}                                                                                  |
| Close buttons        | Dismiss (messages) · Close (help)                                                                                           |
| Announcements        | Nothing covers {name}. · {name} is covered by {names}.                                                                      |

In the tree, the Stage is level 1, boxes are level 2 and children level 3.

## Shortcut help

The title is "Keyboard shortcuts". Help lists these shortcuts, in this order:

| Action                      | Keys                       |
| --------------------------- | -------------------------- |
| Undo, redo                  | `Ctrl Z` or `Ctrl Shift Z` |
| Duplicate                   | `Ctrl D`                   |
| Delete                      | `Del`                      |
| Move box                    | `Arrows`                   |
| Move box by 20              | `Shift Arrows`             |
| Earlier or later in the DOM | `[` or `]`                 |
| Rename layer                | `F2`                       |
| Free resize from a corner   | `Shift drag`               |
| 3D view                     | `3`                        |
| Outline stacking contexts   | `O`                        |
| Zoom                        | `Ctrl +` or `Ctrl -`       |
| Fit the scene               | `Ctrl 0`                   |
| Hide panels                 | `Ctrl \`                   |
