# Design

## Context

A box in the real top layer covers everything in the browser window. No ancestor can hold it back: not the containment of the Stage frame, and not the isolation of the app shell. In a trial, a demo box opened with `showPopover()` covered the Layers panel and the top bar, and its `left` counted from the window instead of the frame.

The one rule of the lab is that the Stage shows real CSS, painted by the browser. This change needs an exception, so the options were built and compared first.

## Goals / Non-Goals

**Goals:**

- What the Stage shows is what a real dialog or popover would show: the same place, the same order, the same pixels.
- The user can always reach the panels and every other box.
- The lab says openly that it does not use the real top layer.

**Non-Goals:**

- What dialogs and popovers do besides stacking: focus, Escape, closing with a click outside, and blocking the page behind them. The texts mention what matters for choosing between them.
- Choosing the order in which boxes open. They open in DOM order.

## Decisions

### 1. The box is drawn last in the Stage frame

The frame already stands for the browser window: fixed boxes are positioned from it, and nothing leaves it. A box in the top layer is drawn as the last child of the frame, after the page that scrolls, with `position: fixed` and without its `z-index`. It leaves its parent, so nothing the parent does reaches it. This is what the browser does with the real top layer, one level further down.

What I tried in two copies of the app:

|                                                | (a) Whole Stage in an `iframe`                                                                                                                                                                    | (c) Last in the frame                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Uses the real top layer                        | Yes                                                                                                                                                                                               | No                                                                   |
| Pointer, keyboard, focus                       | Nothing worked at first: `instanceof Element` is false for elements of another document, and listeners on `window` hear nothing. Changes in four files repaired selecting, dragging and shortcuts | Worked. The frame has to handle events instead of the scrolling part |
| Existing unit, component and integration tests | 71 of 524 failed, mostly because they look for boxes in the page                                                                                                                                  | All 524 passed                                                       |
| Styles and fonts                               | Have to be copied into the second document and kept up to date                                                                                                                                    | Nothing to do                                                        |
| Start                                          | The panels are visible for about 20ms without the Stage                                                                                                                                           | No change                                                            |
| Time to update 40 boxes during a drag          | 9.4ms                                                                                                                                                                                             | 9.4 to 9.6ms, and 9.3 to 9.5ms today, all in the development build   |
| With `showModal()`                             | Every other box is blocked: it cannot be selected or get focus. Escape closes the dialog without the app knowing                                                                                  | Every box can still be used                                          |

**(b) An `iframe` only for scenes with a box in the top layer** needs everything that (a) needs, keeps the old way as well, and has to rebuild all boxes when the user turns the switch on.

**Opening the real thing and lifting the panels into the top layer too** fails at the edge of the Stage. The frame cannot cut off the box, and zooming the frame would not zoom it.

### 2. A test compares it with the real thing

The exception is only acceptable if the result is the same. A test draws random scenes on the Stage, copies each into an `iframe`, puts the boxes back into their parents, and opens them with the real `showModal()` or `showPopover()`.

The trial version of this test found one mistake: with its `z-index`, a box in the frame still competed with the others there. Without it, the results were the same:

|          | Scenes                                    | Overlapping pairs in the real top layer | Different order | Different place | Different pixels                                    |
| -------- | ----------------------------------------- | --------------------------------------- | --------------- | --------------- | --------------------------------------------------- |
| Chromium | 337 (173 with dialogs, 164 with popovers) | 1,149                                   | 0               | 0               | None beyond rounding: at most 7 pixels in one scene |
| WebKit   | 102                                       | 420                                     | 0               | 0               | Not compared                                        |

The scenes include parents with every option, clipping, scrolling, and children inside a box in the top layer. Firefox was not available for the trial.

This is true for a real box with `margin: 0` and `overflow: visible`, because browsers give dialogs and popovers styles of their own. With only `margin: 0`, places and order were still the same, but 23 of 170 scenes looked different: the browser sets `overflow: auto`, which cut off children that reach past the left or top edge.

### 3. When to change this decision

Move the Stage into an `iframe` if one of these happens:

- The test finds a scene where a browser shows something else than the lab.
- A scene has to teach what the lab leaves out, such as focus, closing or the order of opening.
- Users can write CSS or HTML of their own. The lab could then no longer know what would have to be copied.

The test already has the code that builds the scene in a second document, so this would not start from zero.

The finished test runs 300 scenes. It found one more difference, which had nothing to do with the top layer: a `sticky` box inside a `fixed` parent stuck to the browser window instead of the frame, because the frame does not scroll. An element with `overflow: hidden` around the frame corrects this for every scene.

### 4. The lab says so

The CSS view has a note below the code: how a real page opens the box, and why the lab draws it itself. The page from `17-add-export` uses the real `<dialog>` and `popover`, so what users take with them is not a copy of the exception.

### 5. A box in the top layer is always `fixed`

Browsers place dialogs and popovers from the viewport, and turn `static`, `relative` and `sticky` into `absolute`. Turning the switch on therefore sets `position: fixed`, moves the offsets so that the box stays where it is, and locks the field. Turning it off leaves the box `fixed`. Undo brings back both.

The CSS view adds two lines that undo what the browser does to such a box:

- `margin: 0;`. Without it, the browser centers the box: a dialog with `left: 300px` ended up at 460px.
- `overflow: visible;`, unless the box has `overflow: clip`. Without it, the browser cuts off children that stick out.

### 6. A dialog has a backdrop

The browser puts a layer of black at 10% behind a modal dialog. The lab draws it too, because it is the visible difference to a popover. It does not catch the pointer, so users can still work with the boxes behind it.

### 7. How the engine sees it

`ChildBox` gets `topLayer: 'dialog' | 'popover' | null`. Such a box creates a stacking context, with `dialog` or `popover` as its reason. Its level is above every number, its path starts with itself, and it is positioned from the frame. Two boxes in the top layer are ordered by their place in the DOM.

### 8. Outlines stay in front

The outline of a box that scrolls is part of the scrolling page, so a box in the top layer would cover it. While one is open, all outlines, hatching and hints are placed from the frame, as they already are for fixed boxes. In the trial they followed the box while scrolling, and handles in front of a dialog could be used.

## The scene: Modal and menu (`modal-and-menu`)

Modal is selected. Area to fit: 680 × 400.

| Box    | Color  | Position   | `z-index` | x, y     | Size      | Other            |
| ------ | ------ | ---------- | --------- | -------- | --------- | ---------------- |
| Header | blue   | `fixed`    | 10        | 40, 24   | 600 × 80  |                  |
| Card   | amber  | `relative` | 1         | 0, 80    | 340 × 240 | `overflow: clip` |
| Modal  | purple | `fixed`    | 9999      | 300, 60  | 260 × 140 |                  |
| Menu   | teal   | `absolute` | 9999      | 180, 150 | 260 × 80  |                  |

Modal and Menu are children of Card. It is solved when Modal is in front of Header, Header in front of Card, Menu in front of Card, and nothing cuts off Menu.

| Change                                                    | Result in Chromium                                               |
| --------------------------------------------------------- | ---------------------------------------------------------------- |
| Card to `z-index: 11` (button)                            | Modal is free, but Card covers Header, and Menu is still cut off |
| Card to `z-index: auto` (button)                          | Modal is free, Menu is still cut off                             |
| Modal as `dialog`                                         | Modal is free, Menu is still cut off                             |
| Modal as `dialog` and Menu as `popover`                   | Solved                                                           |
| Modal and Menu both moved to the Stage                    | Solved                                                           |
| Card to `z-index: auto`, with `overflow: clip` turned off | Solved, but Card grows around Menu                               |

## Risks / Trade-offs

- [The lab makes an exception to its one rule] → The test compares it with the real top layer, the CSS view says so, and the exported page uses the real thing.
- [A box in the top layer is no longer inside its parent in the DOM] → It comes last with Tab. Its row in the layer tree stays under its parent, where it belongs in real code.
- [The integrity check used to start at the canvas, where a box in the top layer no longer is] → It starts at the frame, which also covers outlines, hatching and the backdrop. The handles for resizing are centered with margins instead of `translate`, so the check needs no exception for them.
- [Turning the switch on creates a new element] → Keyboard focus and running animations would be lost, so focus is given back to the box.
- [`16-add-3d-and-zoom` shows a level on each sheet] → A box in the top layer shows "top layer" there too.
- [Browsers also keep a dialog 38px smaller than the window] → The lab does not copy this limit, so a dialog almost as wide as the frame is wider here than on a real page. The boxes in the trial were too small to show it. The comparison test and the exported page lift the limit with `max-width: none` and `max-height: none`.
- [`17-add-export` promises a page without scripts] → Opening a dialog needs one line of script. That change has to allow it.
