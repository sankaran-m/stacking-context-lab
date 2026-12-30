# Design

## Context

A parent grows around the children it contains, so nothing can stick out of it today. Which children it contains is already worked out by `isContained()`.

## Goals / Non-Goals

**Goals:**

- The explanation never calls a box covered when it is cut off, or the other way round.

**Non-Goals:**

- Scrolling inside a demo box.
- `overflow` on children, which have no content of their own.
- Other ways to cut off content, such as `clip-path`. They create a stacking context, and would mix two lessons.

## Decisions

### 1. `overflow: clip`, not `overflow: hidden`

Both cut off the same children. The difference is what else they do:

|                                               | `hidden`                                                 | `clip`           |
| --------------------------------------------- | -------------------------------------------------------- | ---------------- |
| Creates a stacking context                    | No                                                       | No               |
| Keyboard focus on a child that is cut off     | Scrolls the content of the parent, by 154px in the trial | Nothing moves    |
| `sticky` child with `top: 20` while scrolling | Never sticks, and scrolls away                           | Sticks as before |

`hidden` makes the parent a hidden scroll area. In the lab, every box can have keyboard focus, so pressing Tab could move the content and make the stored offsets wrong. It would also change what `sticky` means, which is another lesson. The note in the panel shows the property, so users can recognize it.

_Alternative:_ offering both. The scene would then be about the difference between them, and not about "cut off" and "covered".

### 2. A child is cut off exactly when its parent contains it

I tried every `position` of the parent and the child, with a plain parent and with each of the four options: 125 combinations for each value of `overflow`, in Chromium and in the WebKit of macOS. `isContained()` was right in all of them:

| Child                             | Cut off by its parent                                                        |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `static`, `relative` and `sticky` | Always                                                                       |
| `absolute`                        | If the parent is not `static`, or has transform or filter on                 |
| `fixed`                           | If the parent has transform or filter on. Opacity and isolation do not count |

The edge is the inner side of the parent's border. No new rule is needed, only the question whether the parent cuts off its content.

### 3. A parent that cuts off its content keeps its size

If it grew around its children, there would be nothing to cut off. Room it had added on the left or top is given back when the switch is turned on, and children stay where they are on screen. Turning it off makes room for all of them again.

### 4. `clip` is its own field

`ParentBox` gets `clip: boolean`. It is not one of the options, because each of those creates a stacking context, and lists, notes and reasons rely on that.

### 5. Covered areas use the visible part of a box

The browser reports the full rectangle of a child, even where it is cut off. The engine works out the visible part, and everything that compares boxes uses it: the list of covering boxes, the hatching and the test of each fix.

### 6. A dashed outline marks the missing part

Hatching means that the box is there and something is in front of it. The missing part is not drawn at all, so it stays empty, with a dashed outline in the covered color and the label "Cut off".

### 7. Fixes for a box that is cut off

In this order: remove `overflow: clip` from the parent, move the box to the Stage, make it `fixed`. As with the other fixes, each is tried on a copy and only offered if the box is no longer cut off. With transform or filter on the parent, `fixed` does not help and is not offered.

## The scene: Cut-off menu (`cut-off-menu`)

Menu is selected. The Stage uses `flex`, so Panel and Details are side by side. Area to fit: 680 × 320.

| Box     | Color  | Position   | `z-index` | x, y     | Size      | Other            |
| ------- | ------ | ---------- | --------- | -------- | --------- | ---------------- |
| Panel   | gray   | `relative` | `auto`    | 0, 0     | 320 × 240 | `overflow: clip` |
| Photo   | blue   | `absolute` | `auto`    | 150, -30 | 140 × 130 |                  |
| Menu    | purple | `absolute` | 10        | 180, 130 | 260 × 90  |                  |
| Details | green  | `static`   | `auto`    | 0, 0     | 240 × 240 |                  |

Photo and Menu are children of Panel. Menu ends at the edge of Panel, right before Details, so it looks as if Details covered it. Photo gives Panel a good reason to cut off its content.

It is solved when nothing cuts off Menu, Menu is in front of Panel and Details, and Panel still cuts off Photo.

| Change                                  | Result in Chromium                                                        |
| --------------------------------------- | ------------------------------------------------------------------------- |
| Menu to `z-index: 9999`                 | Still cut off                                                             |
| Panel to `z-index: 9999`                | Still cut off                                                             |
| `overflow: clip` off for Panel (button) | Menu is complete, but Panel grows to 456px and Photo is no longer cut off |
| Panel to `static`                       | Both children escape, so Photo is no longer cut off                       |
| Move Menu to the Stage (button)         | Solved                                                                    |
| Menu to `fixed` (button)                | Solved                                                                    |

## Risks / Trade-offs

- [A child can be moved completely out of sight] → Its outline and handles stay visible while it is selected, its row stays in the layer tree, and the explanation says that none of it is drawn.
- [Most code uses `overflow: hidden`] → For this lesson the two do the same.
- [`17-add-export` compares only sizes, positions and which box is in front] → It uses the same `boxStyle()`, so the exported page has the property. The random scenes there should include it.
