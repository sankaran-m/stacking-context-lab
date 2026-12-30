# Wording

All text in the app, in US English. It is the source for the English catalogue in `03-add-i18n`. Parts in braces are filled in. Parts in italics are notes, not text. In sentences, box names are bold and CSS is shown as code.

## Voice

Write as a colleague would explain it at your desk.

- **Say what happens, then why.** Lead with what the reader can see on the Stage.
- **Use short, everyday words.** Keep CSS terms such as `z-index` and "stacking context", because people need to recognize them elsewhere. Avoid other jargon.
- **Use one word for one thing.** Boxes sit "in front of" or "behind" each other. A box is "positioned from" something. A level is "higher" or "lower".
- **Talk to the reader as "you".** Contractions are fine.
- **Name the box.** "Card is at level 1" is clearer than "the element is at level 1".
- **Skip the drama.** No jokes, exclamation marks, "simply" or "oops". When something fails, say what to do next.
- **Buttons start with a verb** and say what will happen.
- **Punctuation:** sentence case everywhere. No em dashes and no emojis. Titles, labels, buttons and one-line messages have no final period. Explanations do.

For translation:

- Every entry is a complete sentence or label. Never build a sentence by joining pieces.
- Avoid idioms and wordplay.
- CSS properties and values, box names typed by the user, and the app title are never translated.

## Top bar and layout

| Place              | Text                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| App title          | Stacking Context Lab                                                                                                                    |
| Page description   | Find out why z-index isn’t doing what you expect. Move real CSS boxes around, see which one ends up in front, and learn what to change. |
| Tooltips           | Undo · Redo · Reset the scene · Hide panels · Show panels · Copy the scene as an HTML page · Keyboard shortcuts                         |
| Button with text   | Copy HTML                                                                                                                               |
| Narrow layout tabs | Layers · Properties · Explain                                                                                                           |
| Inspector edge     | Drag to resize, double-click to reset                                                                                                   |

A tooltip adds its shortcut after the name, as in "Undo Ctrl Z".

## Stage and toolbar

| Place             | Text                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Buttons with text | Box · Child · 2D · 3D · {zoom}%                                                                                                |
| Tooltips          | Add a box · Add a child to {name} · Select a box first · Show stacking contexts · Zoom out · Zoom to fit · Zoom in             |
| Box label         | {name} · {position} · z {value} · z {value} (no effect) · stretched to fit                                                     |
| Outline labels    | Stage (root stacking context) · {name} (stacking context) · Viewport: fixed boxes are positioned from here · Original position |
| Size label        | {width} × {height} · {width} × {height}, square                                                                                |
| 3D view           | Higher boxes are closer to the front. Drag to rotate.                                                                          |
| 3D sheets         | level {level} · normal flow · z {value} inside {parent}                                                                        |

## Layers

| Place              | Text                                                                                                                               |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Heading, first row | Layers · Stage                                                                                                                     |
| Key                | Creates a stacking context · Fixed box, trapped in its parent · Listed in DOM order. When levels match, the lower row is in front. |
| Tooltips           | Add a box · Add a child · Root stacking context · Creates a stacking context · Trapped in {parent} · Position and z-index          |

## Properties

| Place                | Text                                                                                                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Headings             | Stage · Stacking · Other ways to create a stacking context · Layout                                                                                                     |
| Field labels         | Parent · `position` · `z-index` · `auto` · `isolation` · `opacity` · `transform` · `filter` · `left` · `top` · `margin-x` · `margin-y` · `width` · `height` · `display` |
| Tooltips             | Duplicate · Delete · Move earlier in the DOM · Move later in the DOM · _each color name_ · _the CSS each option adds_                                                   |
| Stage                | This is the page itself. Select a box to edit its CSS. · With flex, z-index works even on static boxes.                                                                 |
| Parent with children | On the Stage, with {count} child · On the Stage, with {count} children                                                                                                  |
| Stretched parent     | Stretched to {width} × {height} to fit its children. · Keep this size                                                                                                   |
| Sticky box           | top sets where the box sticks. Dragging the box changes its margins.                                                                                                    |
| Static box           | left and top have no effect on a static box.                                                                                                                            |

### Notes on z-index

| When                            | Text                                                                                                                                                                                           |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| It counts                       | Level {level} on the Stage. · Level {level} inside {parent}.                                                                                                                                   |
| It counts because of flex       | Level {level} on the Stage. z-index works here because this is a flex item.                                                                                                                    |
| The parent holds it             | {parent} is a stacking context, so {value} only counts inside it.                                                                                                                              |
| `auto`                          | Level 0 on the Stage. On its own, auto doesn’t create a stacking context.                                                                                                                      |
| `auto` on a sticky or fixed box | Level 0 on the Stage. A {position} box is always a stacking context, even with auto.                                                                                                           |
| `auto` on a flex item           | This flex item is stacked in the usual order. Enter a number to change that.                                                                                                                   |
| No effect, with a number        | z-index has no effect on a static box. Change its position, or set the Stage to display: flex. · z-index has no effect on a static box. Change its position, or set {parent} to display: flex. |
| No effect, with `auto`          | z-index has no effect on a static box, unless its container uses flex or grid.                                                                                                                 |

## Explanation

| Place            | Text                                                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Views            | Explain · CSS                                                                                                                                               |
| Titles           | Nothing covers {name} · {name} is covered by {names} · {name} is trapped in {parent} · {name} isn’t trapped in {parent} · CSS for {name} · Nothing selected |
| Nothing selected | Select a box to see what’s covering it and why. · Select a box to see its CSS.                                                                              |
| Nothing overlaps | Nothing overlaps {name} at the moment. Drag it over another box, or scroll the Stage.                                                                       |
| Entries          | Covered by {names} · Covers {names} · {name} contains {child} · normal flow                                                                                 |
| Button           | Copy CSS                                                                                                                                                    |

### Where a box is positioned from

| Position                                   | Text                                                                                                                                    |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `static`                                   | Follows the normal flow of the page. left and top have no effect.                                                                       |
| `relative`                                 | Positioned from its normal place on the page, which stays reserved for it.                                                              |
| `sticky`                                   | Scrolls with the page until it reaches the top, then sticks. · Scrolls with the page until it’s {distance}px from the top, then sticks. |
| `sticky` child, after one of the two above | It never leaves its parent.                                                                                                             |
| `absolute`                                 | Positioned from its parent, {parent}. · Positioned from the Stage, so it scrolls with the page.                                         |
| `fixed`                                    | Positioned from the viewport, so it stays put when you scroll.                                                                          |

### Checks for a fixed child

| Check            | Text                                                                                                                                                                    |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Position, passed | Fixed to the viewport. It stays put when you scroll.                                                                                                                    |
| Position, failed | No longer fixed to the viewport. {parent} uses {property}, so {name} is positioned from {parent} and scrolls with it.                                                   |
| Level, passed    | z-index: {value} counts on the whole Stage. {parent} isn’t a stacking context, so it doesn’t hold anything back.                                                        |
| Level, failed    | z-index: {value} only counts inside {parent}. {parent} is a stacking context because of {reasons}. To the rest of the page, everything in {parent} is at level {level}. |

The first sentence of each is its title.

### Reasons

Each reason is made of whole sentences, in this order. "On the Stage" becomes "Inside {parent}" when the boxes are compared there.

| When                             | Text                                                                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| A parent holds the covered box   | {parent} is a stacking context because of {reasons}, so the z-index: {value} on {name} only counts inside it.                              |
| The same, without a `z-index`    | {parent} is a stacking context because of {reasons}, so everything in it, including {name}, is stacked as one layer.                       |
| A static child                   | {name} is static, so it’s stacked as part of {parent}.                                                                                     |
| A parent brings the covering box | {name} is inside {parent}, which is a stacking context, so {parent}’s level is the one that counts.                                        |
| Different levels                 | On the Stage, {a} is at level {level} and {b} is at level {level}. The higher level is in front.                                           |
| Against normal flow              | On the Stage, {a} is at level {level} and {b} is in normal flow. Normal flow sits below level 0.                                           |
| Negative level                   | On the Stage, {b} is at level {level} and {a} is in normal flow. Negative levels sit behind normal flow.                                   |
| Same level                       | On the Stage, {a} and {b} are both at level {level}. When levels match, the box that comes later in the DOM is in front. Here, that’s {a}. |
| Both in normal flow              | On the Stage, {a} and {b} are both in normal flow. The box that comes later in the DOM is in front. Here, that’s {a}.                      |
| A child behind its own parent    | {parent} isn’t a stacking context, so the z-index: {value} on {name} counts on the Stage and puts it behind its own parent.                |
| Why a box is at level 0          | {name} is at level 0 because its z-index is auto. · {name} is at level 0 because of {reason}.                                              |

### Fixes

Set {name} to z-index: auto · Remove {options} from {name} · Remove {options} from {name} and set z-index: auto · Move {name} to the Stage · Set {name} to z-index: {level} · Set {name} to position: relative and z-index: {level} · Add isolation: isolate to {name}

## Scene introduction

| Place                      | Text                                                                                                                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Starting scene             | Modal has z-index: 9999, but Header covers it with just 10. Modal is inside Card, which is a stacking context with z-index: 1. To the rest of the page, Modal is only as high as Card. |
| Title of its exported page | z-index trap                                                                                                                                                                           |
| Buttons                    | Show more · Show less                                                                                                                                                                  |

The first sentence is bold.

## Messages

| When                                    | Text                                                                                                                                                                     | Button           |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| Deleting                                | {name} deleted                                                                                                                                                           | Undo             |
| Resetting                               | Scene reset                                                                                                                                                              | Undo             |
| Moving to another parent                | {name} moved into {parent} · {name} moved to the Stage                                                                                                                   | Undo             |
| Moving a box with children into another | {name} has children of its own, so it can’t go inside another box                                                                                                        |                  |
| Moving into a child                     | Boxes can only be nested one level deep                                                                                                                                  |                  |
| Moving a static box                     | {name} is static, so left and top can’t move it                                                                                                                          | Make it relative |
| Selecting a box held out of view        | {name} is out of view                                                                                                                                                    | Bring it back    |
| Children positioned from something else | {name} is now positioned from {parent} · {names} are now positioned from {parent} · {name} is now positioned from the Stage · {name} is now positioned from the viewport |                  |
| Copying                                 | CSS copied · HTML copied. Save it as an .html file to open it in a browser.                                                                                              |                  |
| Copying blocked                         | Your browser blocked copying. Allow clipboard access for this page, then try again.                                                                                      |                  |

## If the lab fails

| Place       | Text                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| Title       | The lab stopped working                                                                                 |
| Explanation | Reload the page to continue where you left off. If this happens again, start over with the first scene. |
| Buttons     | Reload the page · Start over                                                                            |

## New names

Box {letter} · Child {number} · {name} copy · Untitled

A name is created in the current language. After that it belongs to the user and doesn’t change with the language.

## Names for screen readers

| Item                       | Name                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Regions                    | Layers · Introduction · Inspector · Properties · Explanation · Messages                                                                                             |
| Stage                      | Stage. Press Tab to reach a box, then use the arrow keys to move it.                                                                                                |
| Box, and its row in Layers | {name}, {position}, z-index {value}, stacking context, trapped in {parent}                                                                                          |
| Layer tree                 | Layers, in DOM order                                                                                                                                                |
| Row buttons                | Collapse {name} · Expand {name} · Add a child to {name}                                                                                                             |
| Rename field               | Layer name                                                                                                                                                          |
| Stage toolbar              | Stage tools · Add a box · Add a child to {name} · Add a child _(nothing selected)_ · Select a box first _(its description)_ · View · Zoom to fit, currently {zoom}% |
| Tab lists                  | Panels · Explanation or CSS                                                                                                                                         |
| Inspector edge             | Resize the inspector                                                                                                                                                |
| Properties                 | Name · Color · Display · Stage display · Duplicate {name} · Delete {name} · Move {name} earlier in the DOM · Move {name} later in the DOM                           |
| Comparison                 | Compared on the Stage · Compared inside {name}                                                                                                                      |
| Close buttons              | Dismiss _(messages)_ · Close _(help)_                                                                                                                               |
| Announcements              | Nothing covers {name} · {name} is covered by {names}                                                                                                                |

A box leaves out the parts that don’t apply. In the tree, the Stage is level 1, boxes are level 2 and children level 3.

## Shortcut help

The title is "Keyboard shortcuts".

| Action                           | Keys                       |
| -------------------------------- | -------------------------- |
| Undo or redo                     | `Ctrl Z` or `Ctrl Shift Z` |
| Duplicate                        | `Ctrl D`                   |
| Delete                           | `Del`                      |
| Move a box                       | `Arrows`                   |
| Move a box by 20px               | `Shift Arrows`             |
| Move earlier or later in the DOM | `[` or `]`                 |
| Rename a layer                   | `F2`                       |
| Resize a corner freely           | `Shift drag`               |
| Switch between 2D and 3D         | `3`                        |
| Show stacking contexts           | `O`                        |
| Zoom in or out                   | `Ctrl +` or `Ctrl -`       |
| Zoom to fit                      | `Ctrl 0`                   |
| Hide or show panels              | `Ctrl \`                   |
| Keyboard shortcuts               | `?`                        |
