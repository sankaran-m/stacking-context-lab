# Visual design

The intended look of Stacking Context Lab. Specs define behaviour; this file defines appearance. Reference screens are in `screens/`: `desktop-light`, `desktop-dark`, `laptop` (1100px), `tablet` (800px), `phone` (390px), `solved`, `view-3d` and `outlines`.

## Colour

The palette is Vercel's [Geist](https://vercel.com/geist/colors), written in OKLCH. General tokens use the names from [shadcn/ui](https://ui.shadcn.com/docs/theming). The others are named after what they mean in the lab. `screens/design-system.png` shows both themes. `view-3d` and `outlines` show only the layout, until screenshots of the app replace them.

Panels, fields and buttons stay neutral. Colour is kept for meaning: purple for stacking contexts, red for covered, green for passed, amber for no effect, blue for selection.

The interface follows the system theme. `:root[data-theme="light"]` and `[data-theme="dark"]` can force one.

| Token                    | Geist step                | Light                         | Dark                          | Used for                                  |
| ------------------------ | ------------------------- | ----------------------------- | ----------------------------- | ----------------------------------------- |
| `--background`           | background-100            | `oklch(100% 0 0)`             | `oklch(14.57% 0 0)`           | Panels                                    |
| `--foreground`           | gray-1000                 | `oklch(20.44% 0 0)`           | `oklch(94.66% 0 0)`           | Main text                                 |
| `--popover`              | background-100 / gray-100 | `oklch(100% 0 0)`             | `oklch(21.56% 0 0)`           | Toolbar, menus and dialogs                |
| `--popover-foreground`   | gray-1000                 | `oklch(20.44% 0 0)`           | `oklch(94.66% 0 0)`           | Text on them                              |
| `--primary`              | gray-1000                 | `oklch(20.44% 0 0)`           | `oklch(94.66% 0 0)`           | The main button                           |
| `--primary-foreground`   | background-100            | `oklch(100% 0 0)`             | `oklch(14.57% 0 0)`           | Text on it                                |
| `--muted`                | gray-100                  | `oklch(96.19% 0 0)`           | `oklch(21.56% 0 0)`           | Fields and quiet areas                    |
| `--muted-foreground`     | gray-900                  | `oklch(41.84% 0 0)`           | `oklch(70.79% 0 0)`           | Secondary text                            |
| `--accent`               | gray-200 / gray-300       | `oklch(93.89% 0 0)`           | `oklch(28.01% 0 0)`           | Hover                                     |
| `--accent-foreground`    | gray-1000                 | `oklch(20.44% 0 0)`           | `oklch(94.66% 0 0)`           | Text on hover                             |
| `--destructive`          | red-900                   | `oklch(54.99% 0.232 25.29)`   | `oklch(69.96% 0.2136 22.03)`  | Delete                                    |
| `--destructive-soft`     | red-200                   | `oklch(95.41% 0.0299 14.25)`  | `oklch(25.93% 0.0834 19.02)`  | Delete, background                        |
| `--border`               | gray-400                  | `oklch(93.89% 0 0)`           | `oklch(30.08% 0 0)`           | Borders and dividers                      |
| `--input`                | gray-800                  | `oklch(58.95% 0 0)`           | `oklch(58.95% 0 0)`           | Edge of an unchecked checkbox             |
| `--ring`                 | blue-700                  | `oklch(57.61% 0.2508 258.23)` | `oklch(57.61% 0.2321 258.23)` | Focus ring, selection outline and handles |
| `--canvas`               | background-200            | `oklch(98.48% 0 0)`           | `oklch(0% 0 0)`               | Stage background                          |
| `--canvas-dot`           | gray-500 / gray-400       | `oklch(83.73% 0 0)`           | `oklch(30.08% 0 0)`           | Stage dot grid, 20px apart                |
| `--selection`            | blue-700 / blue-800       | `oklch(57.61% 0.2508 258.23)` | `oklch(51.51% 0.2307 257.85)` | Filled labels under white text            |
| `--selection-foreground` | blue-900                  | `oklch(53.18% 0.2399 256.99)` | `oklch(71.7% 0.1648 250.79)`  | Links, pressed buttons                    |
| `--selection-soft`       | blue-200                  | `oklch(96.29% 0.0195 250.59)` | `oklch(25.45% 0.0811 255.8)`  | Selected row, pressed button background   |
| `--context`              | purple-900                | `oklch(47.18% 0.2579 304)`    | `oklch(69.87% 0.2037 309.51)` | Stacking contexts                         |
| `--context-soft`         | purple-200                | `oklch(96.73% 0.0228 309.8)`  | `oklch(25.91% 0.0921 314.41)` | Stacking context notes, checked chips     |
| `--covered`              | red-900                   | `oklch(54.99% 0.232 25.29)`   | `oklch(69.96% 0.2136 22.03)`  | Covered or trapped                        |
| `--covered-soft`         | red-200                   | `oklch(95.41% 0.0299 14.25)`  | `oklch(25.93% 0.0834 19.02)`  | Failed check background                   |
| `--passed`               | green-900                 | `oklch(51.75% 0.1453 147.65)` | `oklch(73.1% 0.2158 148.29)`  | Passed check                              |
| `--passed-soft`          | green-200                 | `oklch(96.92% 0.037 147.15)`  | `oklch(27.12% 0.0895 150.09)` | Passed check background                   |
| `--ignored`              | amber-900                 | `oklch(52.79% 0.1496 54.65)`  | `oklch(77.21% 0.1991 64.28)`  | Values with no effect                     |
| `--ignored-soft`         | amber-200                 | `oklch(96.81% 0.0495 90.24)`  | `oklch(24.95% 0.0642 64.78)`  | Warning background                        |

Text has a contrast of at least 4.5:1 on every background it is used on. The focus ring and checkbox edges have at least 3:1. Both hold in both themes.

Shadow for floating items: `0 0 0 1px var(--border), 0 2px 5px oklch(0% 0 0 / .1), 0 8px 24px oklch(0% 0 0 / .14)`. Messages and tooltips are `oklch(20.44% 0 0)` with white text in both themes, with links in `oklch(71.7% 0.1648 250.79)`.

Other Stage colours, the same in both themes: covered-area hatching is `oklch(54.99% 0.232 25.29 / .55)` with a `oklch(54.99% 0.232 25.29)` outline; stacking context labels are white on `oklch(47.18% 0.2579 304)`; the viewport outline and its label are `oklch(52.08% 0.1251 182.93)`, with white text.

### Demo boxes

Demo boxes look the same in both themes. Text is `oklch(20.44% 0 0)`. Boxes on the Stage use the soft fill. Children, and boxes moved out of a parent, use the solid fill. New boxes take colours in this order.

| Name   | Soft                          | Solid                         | Border                        |
| ------ | ----------------------------- | ----------------------------- | ----------------------------- |
| gray   | `oklch(92.34% 0 0)`           | `oklch(73.26% 0 0)`           | `oklch(41.84% 0 0)`           |
| blue   | `oklch(91.58% 0.0473 245.12)` | `oklch(82.75% 0.0979 248.48)` | `oklch(53.18% 0.2399 256.99)` |
| green  | `oklch(91.49% 0.0976 146.24)` | `oklch(85.45% 0.1627 146.3)`  | `oklch(51.75% 0.1453 147.65)` |
| amber  | `oklch(91.02% 0.1322 88.25)`  | `oklch(86.55% 0.1583 79.63)`  | `oklch(52.79% 0.1496 54.65)`  |
| pink   | `oklch(91.12% 0.0573 358.82)` | `oklch(84.28% 0.0915 356.99)` | `oklch(53.5% 0.2058 2.84)`    |
| purple | `oklch(91.77% 0.0614 312.82)` | `oklch(81.26% 0.1409 310.8)`  | `oklch(47.18% 0.2579 304)`    |
| teal   | `oklch(92.76% 0.0718 183.78)` | `oklch(86.88% 0.1344 182.42)` | `oklch(52.08% 0.1251 182.93)` |

## Type and size

- Interface font: `Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, weights 400, 500 and 600.
- Code font: `ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`.
- Text is 12px with 1.45 line height. Introduction, explanation and messages are 13px with 1.5. Explanation titles are 14px, 600. The app title is 13px, 600.
- Corner radius: 6px for controls, 8px for cards, 12px for the toolbar and dialogs.
- Controls are 28px high, 32px in the Stage toolbar, and 40px on touch devices.
- Focus ring: 2px `--ring`, 1px outside the control.

## Layout

- Top bar 48px. Left panel 244px, which leaves the Stage the 680px that scenes need in a window of 1240px. Inspector 316px by default.
- Introduction strip: padding 10px 16px, or 8px 14px in the narrow layout. Text up to 78 characters wide. Above 1240px, the scene menu is 210px wide, to the right of the text, with "Next scene" below it. Otherwise it is up to 240px wide, and both are in one row above the text. The strip is as high as the longer of its two texts.
- Solved scene: a check mark and "Solved" in 600, both in `--passed`, before what to remember.
- The explanation takes at least 45% of the inspector height.
- Narrow layout: the panel under the tabs is 36% of the window height, at least 180px. Tabs are 40px high.
- Stage toolbar: centred, 16px from the bottom, or 10px in the narrow layout.
- Messages: centred, 80px from the bottom, up to 460px wide. In the narrow layout they sit above the panel.
- Help dialog: 440px wide, or the window width minus 32px.
- Tree rows: 28px high. Boxes are indented 20px and children 54px, with a rail at 43px that turns 2px purple when the parent is a stacking context. Without enough room, the position gets shorter first, then the name. The `z-index` is always shown in full.

## Boxes on the Stage

- Border 2px, radius 6px. Parent padding 10px top and 14px on the other sides. Child padding 7px 9px.
- A parent's label is one line, 22px high with 8px below. A child's label is two lines at the bottom of the box, because the top is what usually gets covered.
- Label text is 11px with 15px line height, and names are 12px, 600.
- Selection and hover outline: 1.5px. Handles: 8px white squares with a 1.25px border, and a further 7px of touch area on each side.
- Stacking context outlines: 2px dashed, 6px outside the box, 10px radius.
- "Reserved flow slot" outline: 1.5px dashed.
- Backdrop of a `dialog`: black at 10% over the whole frame, in both themes, because that is what browsers draw.
- Cut-off part: 1.5px dashed outline in the covered color, with the white label "Cut off" on it. It is empty inside, while covered areas are hatched, so the two differ without color.

## 3D view

- Perspective 1800px. It opens at tilt 54° and turn -32°.
- Sheets are 420px divided by the number of boxes apart, kept between 34px and 64px. The scene is scaled to fit the Stage, up to 110%.
- The floor shows the dot grid. The selected sheet has a 3px outline, 2px outside it.
- Text on the sheets keeps its size when the scene is scaled.

## Motion

- Parent growth: 0.2s ease-out. 3D sheets and scene: 0.5s `cubic-bezier(.2, .7, .2, 1)`, off while orbiting. Fold arrow: 0.12s.
- Tooltips fade in over 0.1s after 0.35s.
- Wheel zoom multiplies the zoom by `exp(-delta / 300)`.

## Components

- **Button:** no fill until hover (`--accent`), padding 9px, weight 500, 35% opacity when disabled. "Copy HTML" is the main button: `--primary-foreground` on `--primary`. "Copy CSS", "Keep" and fixes have a 1px `--border` edge. Pressed: `--selection-soft` with `--selection-foreground`. Delete turns `--destructive` on `--destructive-soft` on hover.
- **Field:** `--muted`, with the CSS property name inside on the left in `--muted-foreground`. 1px `--border` edge on hover, 1.5px `--ring` when focused, 50% opacity when disabled. Numbers use equal-width digits. Labels that can be dragged show the `ew-resize` cursor.
- **Two-way choice** (2D/3D, block/flex): `--muted` track with 2px padding. The chosen side is `--background` with a light shadow.
- **Chip** (auto, isolation, opacity, transform, filter): 12px checkbox at 3px radius. Checked: `--context` on `--context-soft`. The four options sit two to a row.
- **Colour swatches:** 20px circles, 7px apart. Chosen: 2px `--background` gap and 1.5px `--ring` ring. Box markers in lists are 11px squares, 3px radius.
- **Notes:** `--muted-foreground` text. Warnings are `--ignored` on `--ignored-soft` and stacking context notes `--context` on `--context-soft`, both with 6px 8px padding.
- **Tree rows:** hover `--accent`, selected `--selection-soft`. "Add child" shows on hover and on the selected row. A dragged row is at 45% opacity. A drop before or after shows a 2px `--ring` line, and a drop inside a 2px `--ring` edge. The trapped icon is `--covered`.
- **Trapped checks:** joined rows, `--passed-soft` or `--covered-soft`, each with a check or cross.
- **Comparison:** two joined `--muted` rows, the box on top first and in `--foreground`, the level at the right in weight 600. "Covered by" titles are `--covered`.
- **CSS view:** code font at 12px with 1.7 line height on `--muted`, with ignored notes in `--ignored`.
- **Inline code:** code font at 94%, `--muted`, 4px radius.
- **Messages:** at least 40px high, 8px radius. **Help:** backdrop `oklch(0% 0 0 / .35)`, and keys on `--muted` at least 22px wide.
- **Tooltips:** weight 500 at 11.5px, 8px below the control, or 12px above it in the Stage toolbar. The last two in the top bar line up with its right edge.
- **3D sheet:** name at 17px, level at 13px, 2px border, 6px radius. Orbit and drag use the grab cursors.
- **Touch devices:** field text 16px so phones do not zoom in, "Add child" 34px, fold arrow 28px wide.

## Default view

2D, zoomed to fit, outlines off, panels shown, inspector 316px, Explain tab and Explain view, all layers open, "More" closed, and 3D at tilt 54° and turn -32°.

## Icons

From [Lucide](https://lucide.dev), at a stroke of 1.75 in the current color. Shown at 16px, except the logo at 20px, status icons at 13px or 14px and arrows at 12px. `src/ui/Icon/icons.ts` gives each one a name for what it means in the app. Pick new icons from Lucide too.

| Name    | Meaning                         | Lucide icon        |
| ------- | ------------------------------- | ------------------ |
| logo    | App logo                        | Layers             |
| layers  | Stacking context                | Layers2            |
| lock    | Trapped fixed box               | Lock               |
| caret   | Fold arrow, turns 90° when open | ChevronRight       |
| chevron | Select arrow                    | ChevronDown        |
| plus    | Add, zoom in                    | Plus               |
| box     | Add box                         | SquarePlus         |
| child   | Add child                       | SquareSquare       |
| outline | Outline stacking contexts       | SquareDashed       |
| minus   | Zoom out                        | Minus              |
| copy    | Duplicate, copy                 | Copy               |
| code    | Copy HTML                       | Code               |
| trash   | Delete                          | Trash2             |
| up      | Earlier in the DOM              | ArrowUp            |
| down    | Later in the DOM                | ArrowDown          |
| panels  | Hide panels                     | Columns3           |
| x       | Close                           | X                  |
| check   | Passed                          | Check              |
| no      | Failed                          | X                  |
| undo    | Undo                            | Undo2              |
| redo    | Redo                            | Redo2              |
| reset   | Reset                           | RotateCcw          |
| help    | Help                            | CircleQuestionMark |
