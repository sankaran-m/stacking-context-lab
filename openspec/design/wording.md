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

| Place              | Text                                                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| App title          | Stacking Context Lab                                                                                                                               |
| Page description   | Find out why z-index isn’t doing what you expect. Move real CSS boxes around, see which one ends up in front, and learn what to change.            |
| Tooltips           | Undo · Redo · Reset the scene · Hide panels · Show panels · Use dark theme · Use light theme · Copy the scene as an HTML page · Keyboard shortcuts |
| Button with text   | Copy HTML                                                                                                                                          |
| Context menu       | Rename · Move to Stage · Move into · Switch to 3D · Switch to 2D                                                                                   |
| Narrow layout tabs | Layers · Properties · Explain                                                                                                                      |
| Inspector edge     | Drag to resize, double-click to reset                                                                                                              |

A tooltip adds its shortcut after the name, as in "Undo Ctrl Z".

## Stage and toolbar

| Place             | Text                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Buttons with text | Box · Child · 2D · 3D · {zoom}%                                                                                                          |
| Tooltips          | Add a box · Add a child to {name} · Select a box first · Show stacking contexts · Zoom out · Zoom to fit · Zoom in                       |
| Box label         | {name} · {position} · z {value} · z {value} (no effect) · stretched to fit · top layer                                                   |
| Outline labels    | Stage (root stacking context) · {name} (stacking context) · Viewport: fixed boxes are positioned from here · Original position · Cut off |
| Size label        | {width} × {height} · {width} × {height}, square                                                                                          |
| 3D view           | Higher boxes are closer to the front. Drag to rotate.                                                                                    |
| 3D sheets         | level {level} · normal flow · z {value} inside {parent}                                                                                  |

## Layers

| Place              | Text                                                                                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heading, first row | Layers · Stage                                                                                                                                                 |
| Key                | Creates a stacking context · Fixed box, trapped in its parent · Listed in DOM order. When levels match, the lower row is in front.                             |
| Tooltips           | Add a box · Add a child · Root stacking context · Creates a stacking context · Trapped in {parent} · Position and z-index · Rendered on the Stage via a portal |

## Properties

| Place                         | Text                                                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Headings                      | Stage · Stacking · Other ways to create a stacking context · Layout                                                                                                                              |
| Field labels                  | Parent · `position` · `z-index` · `auto` · `isolation` · `opacity` · `transform` · `filter` · `left` · `top` · `margin-x` · `margin-y` · `width` · `height` · `display` · `overflow` · Top layer |
| Tooltips                      | Duplicate · Delete · Move earlier in the DOM · Move later in the DOM · _each color name_ · _the CSS each option adds_                                                                            |
| Stage                         | This is the page itself. Select a box to edit its CSS. · With flex, z-index works even on static boxes.                                                                                          |
| Parent with children          | On the Stage, with {count} child · On the Stage, with {count} children                                                                                                                           |
| Stretched parent              | Stretched to {width} × {height} to fit its children. · Keep this size                                                                                                                            |
| Sticky box                    | top sets where the box sticks. Dragging the box changes its margins.                                                                                                                             |
| Static box                    | left and top have no effect on a static box.                                                                                                                                                     |
| Box that cuts off its content | Cuts off everything outside {name}, so {name} doesn’t grow. This doesn’t create a stacking context.                                                                                              |
| Children it does not cut off  | {names} isn’t cut off, because it isn’t positioned from {parent}. · {names} aren’t cut off, because they aren’t positioned from {parent}.                                                        |
| Choices for Top layer         | Off · `dialog` · `popover`                                                                                                                                                                       |
| Box opened as `dialog`        | In front of everything on the page. The rest of the page can’t be used until the dialog closes.                                                                                                  |
| Box opened as `popover`       | In front of everything on the page. The rest of the page can still be used.                                                                                                                      |
| Position in the top layer     | A box in the top layer is positioned from the viewport.                                                                                                                                          |
| Choices for Portal            | Off · On                                                                                                                                                                                         |
| Box rendered via a portal     | Rendered at the end of the Stage, not inside {parent}. Its z-index still competes with the rest of the page.                                                                                     |
| Portal with top layer on      | A box in the top layer already leaves its parent.                                                                                                                                                |
| Static box in a portal        | A static box follows the normal flow of the Stage.                                                                                                                                               |

### Notes on z-index

| When                            | Text                                                                                                                                                                                           |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| It counts                       | Level {level} on the Stage.                                                                                                                                                                    |
| It counts because of flex       | Level {level} on the Stage. z-index works here because this is a flex item.                                                                                                                    |
| The parent holds it             | {parent} is a stacking context, so {value} only counts inside it.                                                                                                                              |
| `auto`                          | Level 0 on the Stage. On its own, auto doesn’t create a stacking context.                                                                                                                      |
| `auto` on a sticky or fixed box | Level 0 on the Stage. A {position} box is always a stacking context, even with auto.                                                                                                           |
| `auto` on a flex item           | This flex item is stacked in the usual order. Enter a number to change that.                                                                                                                   |
| No effect, with a number        | z-index has no effect on a static box. Change its position, or set the Stage to display: flex. · z-index has no effect on a static box. Change its position, or set {parent} to display: flex. |
| No effect, with `auto`          | z-index has no effect on a static box, unless its container uses flex or grid.                                                                                                                 |
| No effect, in the top layer     | z-index has no effect in the top layer. The box that opened last is in front.                                                                                                                  |

## Explanation

| Place                        | Text                                                                                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Views                        | Explain · CSS                                                                                                                                                                               |
| Titles                       | Nothing covers {name} · {name} is covered by {names} · {name} is trapped in {parent} · {name} isn’t trapped in {parent} · {name} is cut off by {parent} · CSS for {name} · Nothing selected |
| Nothing selected             | Select a box to see what’s covering it and why. · Select a box to see its CSS.                                                                                                              |
| Nothing overlaps             | Nothing overlaps {name} at the moment. Drag it over another box, or scroll the Stage.                                                                                                       |
| Entries                      | Covered by {names} · Cut off by {parent} · Covers {names} · {name} contains {child} · normal flow · top layer                                                                               |
| Button                       | Copy CSS                                                                                                                                                                                    |
| Below the CSS of a `dialog`  | On a real page, this is a dialog element opened with showModal(). Here, the lab draws it last in its frame, because a real one would cover the lab too.                                     |
| Below the CSS of a `popover` | On a real page, this box has the popover attribute and opens with showPopover(). Here, the lab draws it last in its frame, because a real one would cover the lab too.                      |
| Below the CSS of a portal    | Rendered at the end of the page container via a portal, not inside {parent}. Its CSS still competes with the rest of the page.                                                              |

### Where a box is positioned from

| Position                                   | Text                                                                                                                                    |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `static`                                   | Follows the normal flow of the page. left and top have no effect.                                                                       |
| `relative`                                 | Positioned from its normal place on the page, which stays reserved for it.                                                              |
| `sticky`                                   | Scrolls with the page until it reaches the top, then sticks. · Scrolls with the page until it’s {distance}px from the top, then sticks. |
| `sticky` child, after one of the two above | It never leaves its parent.                                                                                                             |
| `absolute`                                 | Positioned from its parent, {parent}. · Positioned from the Stage, so it scrolls with the page.                                         |
| `fixed`                                    | Positioned from the viewport, so it stays put when you scroll.                                                                          |
| Top layer, before the text for `fixed`     | {name} is in the top layer, so its parent and its z-index don’t matter. · {name} is in the top layer, so its z-index doesn’t matter.    |
| Portal, before the anchor on the Stage     | {name} is rendered on the Stage via a portal, not inside {parent}.                                                                      |

### Checks for a fixed child

| Check                          | Text                                                                                                                                                                    |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Position, passed               | Fixed to the viewport. It stays put when you scroll.                                                                                                                    |
| Position, failed               | No longer fixed to the viewport. {parent} uses {property}, so {name} is positioned from {parent} and scrolls with it.                                                   |
| Level, passed                  | z-index: {value} counts on the whole Stage. {parent} isn’t a stacking context, so it doesn’t hold anything back.                                                        |
| Level, failed                  | z-index: {value} only counts inside {parent}. {parent} is a stacking context because of {reasons}. To the rest of the page, everything in {parent} is at level {level}. |
| Level, failed in the top layer | z-index: {value} only counts inside {parent}. {parent} is a stacking context because of {reasons}. To the rest of the page, everything in {parent} is in the top layer. |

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
| Partly cut off                   | {parent} has overflow: clip, so the part of {name} outside it isn’t drawn. A z-index can’t bring it back.                                  |
| Completely cut off               | {parent} has overflow: clip, and {name} is completely outside it, so none of it is drawn. A z-index can’t bring it back.                   |
| Top layer over the page          | {a} is in the top layer, which is in front of everything on the page.                                                                      |
| Both in the top layer            | {a} and {b} are both in the top layer. The box that opened last is in front. The lab opens them in DOM order, so here that’s {a}.          |

### Fixes

Set {name} to z-index: auto · Remove {options} from {name} · Remove {options} from {name} and set z-index: auto · Move {name} to the Stage · Set {name} to z-index: {level} · Set {name} to position: relative and z-index: {level} · Add isolation: isolate to {name} · Set {name} to position: fixed

## Scene introduction

| Place   | Text                               |
| ------- | ---------------------------------- |
| Menu    | Scene                              |
| Solved  | Solved                             |
| Buttons | Show more · Show less · Next scene |

The first sentence of an introduction is bold. When a scene is solved, "Solved" and the text in the last column replace the introduction.

An introduction says what is wrong and what the user should get. It does not give away the reason, except in the starting scene. The last column has to be true for every way to solve the scene, because the lab does not know which one the user chose.

### Scenes

The title is in the menu, and it is the title of the exported page.

| Scene | Title                 | Introduction                                                                                                                                                                                              | When it is solved                                                                                                                                                                                                                    |
| ----- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Start | z-index trap          | Modal has z-index: 9999, but Header covers it with just 10. Modal is inside Card, which is a stacking context with z-index: 1. To the rest of the page, Modal is only as high as Card.                    | A z-index only counts inside the stacking context that the box is in. To bring Modal to the front, change Card or move Modal out of it.                                                                                              |
| 1     | Photo and caption     | Caption should be in front of Photo, but Photo covers it. None of these boxes has a z-index. Menu should stay in front of both, so see if the order or the position of a box is enough.                   | When levels match, the box that comes later in the DOM is in front, so moving Caption after Photo is enough. If you give one box a z-index, the boxes around it soon need one too.                                                   |
| 2     | Banner behind a photo | Banner has z-index: 50, but Photo still covers it. A higher number changes nothing. Find out why the browser ignores this one.                                                                            | A z-index only counts if the position of the box isn’t static, or if its parent uses flex or grid. Check that first when a number does nothing.                                                                                      |
| 3     | Sticky toolbar        | Toolbar should stay in front while you scroll, but Article slides over it. Scroll the Stage to see it. Then find the smallest z-index that keeps Toolbar in front.                                        | A z-index of 1 is enough, because no other box here has one. A higher number wouldn’t do more. It would only make the next box need an even higher one.                                                                              |
| 4     | Gallery arrow         | Arrow belongs to Gallery, but it shows in front of Toolbar. If you raise Toolbar, it covers Menu as well. Change Gallery instead, so that the numbers inside it stop counting for the rest of the page.   | With isolation: isolate, the numbers inside a box only count in there. The rest of the page doesn’t have to go higher than them.                                                                                                     |
| 5     | Hidden ribbon         | Ribbon has z-index: -1 to be behind Text, but it ends up behind Quote too. It should be in front of Quote and behind Text. A higher number puts it in front of both, so see what you can change on Quote. | A negative number is safe inside a stacking context, because it can’t put a box behind that context. Adding isolation: isolate to Quote makes it one, and changes nothing else.                                                      |
| 6     | Date picker in a row  | Date picker has z-index: 10, but Row 2 covers it. This started when both rows got opacity: 0.95. A higher number doesn’t help, so look at the row that Date picker is in.                                 | An opacity below 1 makes a box a stacking context, and so do transform and filter. If Row 1 needs the effect, move Date picker out of it.                                                                                            |
| 7     | Fixed video player    | Player is fixed, but it scrolls away with Article. Scroll the Stage to see it. A fixed box should stay put, so find out what Article does to it.                                                          | With transform or filter on its parent, a fixed box is positioned from that parent instead of the viewport. If Article needs the effect, move Player out of it.                                                                      |
| 8     | Drawer and alert      | Alert should be in front of everything, but Drawer covers it. Both have z-index: 20, and Drawer comes later in the DOM. Drawer still has to be in front of Toolbar.                                       | When levels match, the order in the DOM decides, and that order can change. Give each part of a page its own level, such as 10 for toolbars, 20 for drawers and 30 for alerts.                                                       |
| 9     | Cut-off menu          | Menu should reach over Details, but part of it is missing. It looks covered, but a higher z-index doesn’t bring it back. Panel should still cut off Photo.                                                | Menu wasn’t covered, it was cut off, and no z-index changes that. Move the box out of the parent that cuts it off, or make it fixed.                                                                                                 |
| 10    | Modal and menu        | Header covers Modal, and Card cuts off Menu. Raising Card would put all of it in front of Header. Under Properties, open Modal and Menu in the top layer instead.                                         | Use dialog for something people have to answer first, and popover for menus and hints. Keep z-index for everything else, because nothing on the page can go in front of the top layer.                                               |
| 11    | Tooltip and header    | Card cuts off Tooltip and holds it at level 1, while Header should stay in front of it. Opening Tooltip in the top layer would put it in front of Header too. Under Properties, turn on Portal instead.   | A portal escapes the parent’s stacking context and clipping, while still respecting the page’s z-index. Use a portal when a box should stay behind higher page layers, and the top layer when it should stay in front of everything. |

## Messages

| When                                     | Text                                                                                                                                                                     | Button           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| Deleting                                 | {name} deleted                                                                                                                                                           | Undo             |
| Resetting                                | Scene reset                                                                                                                                                              | Undo             |
| Opening another scene after changing one | You opened another scene. Undo brings back your changes.                                                                                                                 | Undo             |
| Moving to another parent                 | {name} moved into {parent} · {name} moved to the Stage                                                                                                                   | Undo             |
| Moving a box with children into another  | {name} has children of its own, so it can’t go inside another box                                                                                                        |                  |
| Moving into a child                      | Boxes can only be nested one level deep                                                                                                                                  |                  |
| Moving a static box                      | {name} is static, so left and top can’t move it                                                                                                                          | Make it relative |
| Selecting a box held out of view         | {name} is out of view                                                                                                                                                    | Bring it back    |
| Children positioned from something else  | {name} is now positioned from {parent} · {names} are now positioned from {parent} · {name} is now positioned from the Stage · {name} is now positioned from the viewport |                  |
| Copying                                  | CSS copied · HTML copied. Save it as an .html file to open it in a browser.                                                                                              |                  |
| Copying blocked                          | Your browser blocked copying. Allow clipboard access for this page, then try again.                                                                                      |                  |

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
| The same in the top layer  | {name}, {position}, top layer, stacking context                                                                                                                     |
| The same in a portal       | {name}, {position}, z-index {value}, portaled from {parent} · {name}, {position}, z-index {value}, stacking context, portaled from {parent}                         |
| Layer tree                 | Layers, in DOM order                                                                                                                                                |
| Row buttons                | Collapse {name} · Expand {name} · Add a child to {name}                                                                                                             |
| Rename field               | Layer name                                                                                                                                                          |
| Stage toolbar              | Stage tools · Add a box · Add a child to {name} · Add a child _(nothing selected)_ · Select a box first _(its description)_ · View · Zoom to fit, currently {zoom}% |
| Tab lists                  | Panels · Explanation or CSS                                                                                                                                         |
| Inspector edge             | Resize the inspector                                                                                                                                                |
| Properties                 | Name · Color · Display · Stage display · Duplicate {name} · Delete {name} · Move {name} earlier in the DOM · Move {name} later in the DOM                           |
| Comparison                 | Compared on the Stage · Compared inside {name}                                                                                                                      |
| Close buttons              | Dismiss _(messages)_ · Close _(help)_                                                                                                                               |
| Announcements              | Nothing covers {name} · {name} is covered by {names} · {name} is cut off by {parent}                                                                                |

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
