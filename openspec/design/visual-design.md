# Visual design

The intended look of Stacking Context Lab. Specs define behaviour; this file defines appearance. Reference screens are in `screens/`: `desktop-light`, `desktop-dark`, `laptop` (1100px), `tablet` (800px), `phone` (390px), `view-3d` and `outlines`.

## Colour

The interface follows the system theme. `:root[data-theme="light"]` and `[data-theme="dark"]` can force one.

| Token           | Light     | Dark      | Used for                                |
| --------------- | --------- | --------- | --------------------------------------- |
| `--bg`          | `#ffffff` | `#2c2c2c` | Panels and controls                     |
| `--bg-field`    | `#f5f5f5` | `#383838` | Fields, hover on buttons                |
| `--bg-hover`    | `#ececec` | `#434343` | Hover on chips and row buttons          |
| `--bg-canvas`   | `#f0f0f0` | `#1e1e1e` | Stage background                        |
| `--grid-dot`    | `#d2d2d2` | `#3a3a3a` | Stage dot grid, 20px apart              |
| `--line`        | `#e6e6e6` | `#444444` | Borders and dividers                    |
| `--ink`         | `#1e1e1e` | `#f5f5f5` | Main text                               |
| `--ink-2`       | `#5c5c5c` | `#bdbdbd` | Secondary text                          |
| `--accent`      | `#0a69c7` | `#0a69c7` | Filled labels under white text          |
| `--accent-ink`  | `#0a62ba` | `#86c8ff` | Links, pressed buttons                  |
| `--accent-soft` | `#e5f3ff` | `#204260` | Selected row, pressed button background |
| `--select`      | `#0d99ff` | `#0d99ff` | Selection outline, handles, focus ring  |
| `--sc`          | `#7429d9` | `#cfb0ff` | Stacking contexts                       |
| `--sc-soft`     | `#f3ecff` | `#41345a` | Stacking context notes, checked chips   |
| `--bad`         | `#b81f44` | `#ffa3b6` | Covered or trapped                      |
| `--bad-soft`    | `#fff0f3` | `#4b2c35` | Failed check background                 |
| `--good`        | `#0b6b3b` | `#8ce0b0` | Passed check                            |
| `--good-soft`   | `#e6f7ed` | `#23402f` | Passed check background                 |
| `--warn`        | `#7d4500` | `#ffd292` | Ignored values                          |
| `--warn-soft`   | `#fff4df` | `#45361f` | Warning background                      |

Shadow for floating items: `0 0 0 .5px rgb(0 0 0 / .12), 0 2px 5px rgb(0 0 0 / .1), 0 8px 24px rgb(0 0 0 / .14)`. Messages and tooltips are `#1e1e1e` with white text in both themes, with links in `#86c8ff`.

Other Stage colours, the same in both themes: covered-area hatching is `rgb(184 31 68 / .55)` with a `#b81f44` outline; stacking context labels are white on `#7429d9`; the viewport outline is `#0c7a93`, with its label white on `#0c6f86`.

### Demo boxes

Demo boxes look the same in both themes. Text is `#1e1e1e`. Boxes on the Stage use the soft fill. Children, and boxes moved out of a parent, use the solid fill. New boxes take colours in this order.

| Name    | Soft      | Solid     | Border    |
| ------- | --------- | --------- | --------- |
| slate   | `#dfe3ea` | `#a3aebf` | `#56637a` |
| blue    | `#c5e2ff` | `#6fb4ff` | `#1f6fd1` |
| emerald | `#b9efd3` | `#4fd19a` | `#0c7d50` |
| amber   | `#ffe7a3` | `#ffc53d` | `#b06d00` |
| rose    | `#ffd0d9` | `#ff8299` | `#c2274c` |
| violet  | `#e0d3ff` | `#b595ff` | `#7429d9` |
| cyan    | `#b8eef7` | `#45cfe6` | `#0c7a93` |

## Type and size

- Interface font: `Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`, weights 400, 500 and 600.
- Code font: `ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`.
- Text is 12px with 1.45 line height. Introduction, explanation and messages are 13px with 1.5. Explanation titles are 14px, 600. The app title is 13px, 600.
- Corner radius: 5px for controls, 8px for cards, 13px for the toolbar and dialogs.
- Controls are 28px high, 32px in the Stage toolbar, and 40px on touch devices.
- Focus ring: 2px `--select`, 1px outside the control.

## Layout

- Top bar 48px. Left panel 244px, or 216px at 1240px or less. Inspector 316px by default.
- Introduction strip: padding 10px 16px, or 8px 14px in the narrow layout. Text up to 78 characters wide.
- The explanation takes at least 45% of the inspector height.
- Narrow layout: the panel under the tabs is 36% of the window height, at least 180px. Tabs are 40px high.
- Stage toolbar: centred, 16px from the bottom, or 10px in the narrow layout.
- Messages: centred, 80px from the bottom, up to 460px wide. In the narrow layout they sit above the panel.
- Help dialog: 440px wide, or the window width minus 32px.
- Tree rows: 28px high. Boxes are indented 20px and children 54px, with a rail at 43px that turns 2px purple when the parent is a stacking context.

## Boxes on the Stage

- Border 2px, radius 6px. Parent padding 10px top and 14px on the other sides. Child padding 7px 9px.
- A parent's label is one line, 22px high with 8px below. A child's label is two lines at the bottom of the box, because the top is what usually gets covered.
- Label text is 11px with 15px line height, and names are 12px, 600.
- Selection and hover outline: 1.5px. Handles: 8px white squares with a 1.25px border, and a further 7px of touch area on each side.
- Stacking context outlines: 2px dashed, 6px outside the box, 10px radius.
- "Reserved flow slot" outline: 1.5px dashed.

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

- **Button:** no fill until hover (`--bg-field`), padding 9px, weight 500, 35% opacity when disabled. "Copy HTML", "Copy CSS", "Keep" and fixes have a 1px `--line` edge. Pressed: `--accent-soft` with `--accent-ink`. Delete turns `--bad` on `--bad-soft` on hover.
- **Field:** `--bg-field`, with the CSS property name inside on the left in `--ink-2`. 1px `--line` edge on hover, 1.5px `--select` when focused, 50% opacity when disabled. Numbers use equal-width digits. Labels that can be dragged show the `ew-resize` cursor.
- **Two-way choice** (2D/3D, block/flex): `--bg-field` track with 2px padding. The chosen side is `--bg` with a light shadow.
- **Chip** (auto, isolation, opacity, transform, filter): 12px checkbox at 3px radius. Checked: `--sc` on `--sc-soft`. The four options sit two to a row.
- **Colour swatches:** 20px circles, 7px apart. Chosen: 2px `--bg` gap and 1.5px `--select` ring. Box markers in lists are 11px squares, 3px radius.
- **Notes:** `--ink-2` text. Warnings are `--warn` on `--warn-soft` and stacking context notes `--sc` on `--sc-soft`, both with 6px 8px padding.
- **Tree rows:** hover `--bg-field`, selected `--accent-soft`. "Add child" shows on hover and on the selected row. A dragged row is at 45% opacity. A drop before or after shows a 2px `--select` line, and a drop inside a 2px `--select` edge. The trapped icon is `--bad`.
- **Trapped checks:** joined rows, `--good-soft` or `--bad-soft`, each with a check or cross.
- **Comparison:** two joined `--bg-field` rows, the box on top first and in `--ink`, the level at the right in weight 600. "Covered by" titles are `--bad`.
- **CSS view:** code font at 12px with 1.7 line height on `--bg-field`, with ignored notes in `--warn`.
- **Inline code:** code font at 94%, `--bg-field`, 4px radius.
- **Messages:** at least 40px high, 8px radius. **Help:** backdrop `rgb(0 0 0 / .35)`, and keys on `--bg-field` at least 22px wide.
- **Tooltips:** weight 500 at 11.5px, 8px below the control, or 12px above it in the Stage toolbar. The last two in the top bar line up with its right edge.
- **3D sheet:** name at 17px, level at 13px, 2px border, 6px radius. Orbit and drag use the grab cursors.
- **Touch devices:** field text 16px so phones do not zoom in, "Add child" 34px, fold arrow 28px wide.

## Default view

2D, zoomed to fit, outlines off, panels shown, inspector 316px, Explain tab and Explain view, all layers open, "More" closed, and 3D at tilt 54° and turn -32°.

## Icons

Each icon is drawn on a 24 × 24 grid with a 1.75 stroke in the current colour, round caps and joins, and no fill unless stated. Shown at 16px, except the logo at 20px, status icons at 13–14px and arrows at 12px.

| Name    | Meaning                         | SVG content                                                                                                                                |
| ------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| logo    | App logo                        | `<path d="M12 3l9 5-9 5-9-5z" fill="currentColor"/><path d="M3 12.5l9 5 9-5M3 17l9 5 9-5"/>`                                               |
| layers  | Stacking context                | `<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>`                                                                                              |
| lock    | Trapped fixed box               | `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>`                                                    |
| caret   | Fold arrow, turns 90° when open | `<path d="M9 6l6 6-6 6"/>`                                                                                                                 |
| chevron | Select arrow                    | `<path d="M6 9l6 6 6-6"/>`                                                                                                                 |
| plus    | Add, zoom in                    | `<path d="M12 5v14M5 12h14"/>`                                                                                                             |
| box     | Add box                         | `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 9v6M9 12h6"/>`                                                              |
| child   | Add child                       | `<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="11" y="11" width="7" height="7" rx="1" fill="currentColor"/>`                   |
| outline | Outline stacking contexts       | `<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M11 4h2M11 20h2M4 11v2M20 11v2"/>` |
| minus   | Zoom out                        | `<path d="M5 12h14"/>`                                                                                                                     |
| copy    | Duplicate, copy                 | `<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>`                                                     |
| code    | Copy HTML                       | `<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>`                                                                                                   |
| trash   | Delete                          | `<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>`                                                                           |
| up      | Earlier in the DOM              | `<path d="M12 19V5M6 11l6-6 6 6"/>`                                                                                                        |
| down    | Later in the DOM                | `<path d="M12 5v14M6 13l6 6 6-6"/>`                                                                                                        |
| panels  | Hide panels                     | `<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8.5 4v16M15.5 4v16"/>`                                                         |
| x       | Close                           | `<path d="M6 6l12 12M18 6L6 18"/>`                                                                                                         |
| check   | Passed                          | `<path d="M5 12.5l4.5 4.5L19 7.5"/>`                                                                                                       |
| no      | Failed                          | `<path d="M6 6l12 12M18 6L6 18"/>`                                                                                                         |
| undo    | Undo                            | `<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>`                                                                                       |
| redo    | Redo                            | `<path d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>`                                                                                      |
| reset   | Reset                           | `<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>`                                                                                                |
| help    | Help                            | `<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.7M12 16.8v.2"/>`                                   |
