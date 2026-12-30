# Design

## Context

`SceneFile` already describes a scene with its texts, first selected box and area to fit. The app knows only one, and imports it directly.

Every scene below was tried in the app. The browser and the engine agreed on every overlapping pair, at the start and after each change listed, in Chromium at three scroll positions. The starting states were also tried in the WebKit of macOS at two scroll positions, with the same result.

## Goals / Non-Goals

**Goals:**

- One decision in each scene, with a tempting change that visibly fails or has a side effect.
- Every change that really works counts as a solution.

**Non-Goals:**

- Scores, accounts, saved progress or locked scenes.
- A new kind of fix in the explanation. The buttons stay the same everywhere, and in three scenes the tempting change is one of them.
- Scenes about clipping and the top layer, which come in `14-add-clipping` and `15-add-top-layer`.

## Decisions

### 1. The menu is in the introduction strip

It uses the shared Select, with the label "Scene". The strip shows the text of the scene, so its name belongs there, and the top bar has no room left at 390px.

_Alternative:_ a menu in the top bar. It would separate the name of a scene from its text.

### 2. The scene knows which file it came from

`Scene` gets one new field, `file`, with the name of its scene file. Every command copies the scene, so undo, saving, reset and the title of the exported page all follow without extra code. Saved data with an unknown name is invalid.

_Alternative:_ the name in the view settings. Undo would then bring back the boxes of one scene under the text of another.

### 3. Opening a scene is one step in the history

Undo brings back the earlier scene with every change. Undo history is not saved, so a message warns the user when they leave a scene they had changed. Without changes there is nothing to lose, and no message.

_Alternative:_ keeping a changed copy of each scene. The user would return to scenes that are half solved, and would need to know which ones.

After undoing or redoing across two scenes, the box that the scene starts with is selected.

### 4. A solved scene is a question about stacking, not about values

Each scene file has a function `isSolved(scene)`, built from small questions in `src/engine/`: whether one box is in front of another, whether a box is fixed to the viewport, and which box comes first in the DOM. It uses the paint order of the engine, so every solution counts, including ones nobody planned.

It never looks at where the boxes are. Dragging Caption away from Photo hides the problem and does not solve it. A box that was deleted answers every question with no.

The result is worked out again after each change and never saved.

### 5. The strip shows either the introduction or what to remember

Both texts take up the same space in the layout, and only one is visible. The strip therefore keeps its height, and the Stage does not move when a scene is solved. Above 1240px, the menu is to the right of the text, with "Next scene" below it. At 1240px and less, both are in one row above the text. The button disappears with the solved text, so focus moves to the menu.

### 6. Ids are unique across all scenes

Ids start with the name of the scene file, such as `sticky-toolbar.toolbar`. The Stage keeps the element of a box as long as its id stays the same. If two scenes shared an id, one box would turn into another and animate its size. The starting scene keeps its short ids.

## The scenes

`x` and `y` are `left` and `top`. Children are indented. Values that are not listed have their default: `block`, no options, no `z-index`, offsets 0.

### 1. Photo and caption (`photo-and-caption`)

Caption is selected. Area to fit: 560 × 420.

| Box     | Color  | Position   | `z-index` | x, y     | Size      |
| ------- | ------ | ---------- | --------- | -------- | --------- |
| Post    | gray   | `relative` | `auto`    | 0, 0     | 480 × 340 |
| Caption | amber  | `absolute` | `auto`    | 170, 210 | 240 × 100 |
| Photo   | blue   | `relative` | `auto`    | 0, 0     | 340 × 220 |
| Menu    | purple | `absolute` | `auto`    | 300, 60  | 150 × 180 |

Caption, Photo and Menu are children of Post.

### 2. Banner behind a photo (`banner-behind-photo`)

Banner is selected. Area to fit: 560 × 400.

| Box     | Color | Position   | `z-index` | x, y    | Size      |
| ------- | ----- | ---------- | --------- | ------- | --------- |
| Product | gray  | `relative` | `auto`    | 0, 0    | 480 × 320 |
| Banner  | pink  | `static`   | 50        | 0, 0    | 320 × 90  |
| Photo   | blue  | `absolute` | `auto`    | 190, 70 | 260 × 220 |

Banner and Photo are children of Product.

### 3. Sticky toolbar (`sticky-toolbar`)

Toolbar is selected. Area to fit: 680 × 480.

| Box     | Color | Position   | `z-index` | x, y | Size      | Other    |
| ------- | ----- | ---------- | --------- | ---- | --------- | -------- |
| Toolbar | blue  | `sticky`   | `auto`    | 0, 0 | 600 × 80  | `top: 0` |
| Article | gray  | `relative` | `auto`    | 0, 0 | 600 × 480 |          |

### 4. Gallery arrow (`gallery-arrow`)

Toolbar is selected. Area to fit: 680 × 420.

| Box     | Color  | Position   | `z-index` | x, y    | Size      |
| ------- | ------ | ---------- | --------- | ------- | --------- |
| Toolbar | blue   | `fixed`    | 1         | 200, 24 | 440 × 80  |
| Menu    | purple | `fixed`    | 2         | 450, 70 | 170 × 170 |
| Gallery | green  | `relative` | `auto`    | 0, 20   | 600 × 320 |
| Photo   | gray   | `absolute` | 1         | 30, 80  | 340 × 210 |
| Arrow   | amber  | `absolute` | 2         | 220, 10 | 120 × 110 |

Photo and Arrow are children of Gallery. Toolbar starts to the right of the label of Gallery, so that all names can be read.

### 5. Hidden ribbon (`hidden-ribbon`)

Ribbon is selected. Area to fit: 560 × 340.

| Box    | Color | Position   | `z-index` | x, y    | Size      |
| ------ | ----- | ---------- | --------- | ------- | --------- |
| Quote  | gray  | `relative` | `auto`    | 0, 0    | 480 × 260 |
| Ribbon | pink  | `absolute` | -1        | 300, 20 | 130 × 210 |
| Text   | blue  | `static`   | `auto`    | 0, 0    | 370 × 120 |

Ribbon and Text are children of Quote.

### 6. Date picker in a row (`date-picker-in-row`)

Date picker is selected. Area to fit: 560 × 340.

| Box         | Color  | Position   | `z-index` | x, y     | Size      | Other   |
| ----------- | ------ | ---------- | --------- | -------- | --------- | ------- |
| Row 1       | gray   | `static`   | `auto`    | 0, 0     | 480 × 90  | opacity |
| Date picker | purple | `absolute` | 10        | 280, 100 | 210 × 190 |         |
| Row 2       | gray   | `static`   | `auto`    | 0, 0     | 480 × 90  | opacity |

Date picker is a child of Row 1. The row has to be `static`, because a positioned row would hold Date picker and grow around it instead of letting it reach over Row 2. Opacity alone does not do that, so the stacking is the same as on a real page.

### 7. Fixed video player (`fixed-video-player`)

Player is selected. Area to fit: 680 × 480.

| Box      | Color | Position   | `z-index` | x, y     | Size      | Other     |
| -------- | ----- | ---------- | --------- | -------- | --------- | --------- |
| Article  | gray  | `relative` | `auto`    | 0, 0     | 600 × 300 | transform |
| Player   | teal  | `fixed`    | 10        | 330, 110 | 240 × 160 |           |
| Comments | gray  | `static`   | `auto`    | 0, 0     | 600 × 480 |           |

Player is a child of Article.

### 8. Drawer and alert (`drawer-and-alert`)

Alert is selected. Area to fit: 680 × 480.

| Box     | Color | Position   | `z-index` | x, y     | Size      |
| ------- | ----- | ---------- | --------- | -------- | --------- |
| Toolbar | blue  | `fixed`    | 10        | 40, 24   | 600 × 80  |
| Alert   | pink  | `fixed`    | 20        | 160, 200 | 320 × 110 |
| Drawer  | green | `fixed`    | 20        | 380, 24  | 260 × 360 |
| Page    | gray  | `relative` | `auto`    | 0, 80    | 600 × 320 |

### What happens in each scene

"Button" marks a change that the explanation should offer as a fix. In "Banner behind a photo" it offers none, because raising Product, the box that is compared, does not help. The note under `z-index` names both solutions there. In "Hidden ribbon", isolation leaves Text in front of Ribbon. It is offered all the same, because it does what it says: Ribbon is no longer behind Quote.

| #   | Solved when                                                                 | Tried first, and what happens                                                                     | Changes that solve it                                                                                                                                                        |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Menu is in front of Caption, Caption of Photo, and Photo of Post            | Caption to `z-index: 1` (button): it covers Menu too                                              | Move Caption one place later · Photo to `static` · Caption and Menu both to `z-index: 1`                                                                                     |
| 2   | Banner is in front of Photo, and Photo of Product                           | Banner to `z-index: 9999`: nothing changes                                                        | Banner to `relative` · Product to `flex`                                                                                                                                     |
| 3   | Toolbar is in front of Article, comes before it, and is `sticky` or `fixed` | Toolbar one place later: it covers Article, but ends up below it on the page                      | Toolbar to `z-index: 1` (button) · Article to `static`                                                                                                                       |
| 4   | Menu is in front of Toolbar, Toolbar of Arrow and Photo, and Arrow of Photo | Toolbar to `z-index: 3` (button): it covers Menu                                                  | Isolation on Gallery · Gallery to `z-index: 0` · Toolbar to 3 and Menu to 4                                                                                                  |
| 5   | Text is in front of Ribbon, and Ribbon of Quote                             | Ribbon to `z-index: 1` (button), 0 or `auto`: it covers Text                                      | Isolation on Quote (button) · Quote to `z-index: 0` · Ribbon to `auto` and Text to `relative`                                                                                |
| 6   | Date picker is in front of Row 2                                            | Date picker to `z-index: 9999`: nothing changes. Row 1 to `z-index: 1`: no effect, it is `static` | Remove opacity from Row 1 (button) · Remove opacity from Row 2 · Move Date picker to the Stage (button) · Row 1 to `relative` and `z-index: 1` (button), which makes it grow |
| 7   | Player is `fixed`, positioned from the viewport, and in front of Article    | Player to `z-index: 9999` or `sticky`: it still scrolls away                                      | Remove transform from Article (button) · Move Player to the Stage (button)                                                                                                   |
| 8   | Alert is in front of Drawer, Drawer of Toolbar, and Toolbar of Page         | Drawer to `z-index: auto` or 5: Toolbar covers it                                                 | Alert to `z-index: 21` (button) · Drawer to a level from 10 to 19 · Move Alert later in the DOM                                                                              |

The starting scene is solved when Modal is in front of Header.

## Risks / Trade-offs

- [In three scenes a fix button is the tempting change] → That is the lesson. The button does what it says for the two boxes it names, and the strip shows that the scene is not solved yet.
- [A solution can be correct and still not the best one] → It counts, and the text says which choice to prefer and why.
- [Sticky toolbar looks fine until the user scrolls] → This is how the bug appears in real work. The introduction says to scroll, and so does the explanation when nothing overlaps.
- [`16-add-3d-and-zoom` returns to fit on reset] → Opening a scene has to do the same.
