# Design files

- `visual-design.md`: colours, type, sizes, layout, components, motion, default view and icons.
- `wording.md`: all text in the app, including names for screen readers, and the writing rules.
- `screens/`: `design-system.png` shows the colors and controls. The other images show only the layout: their colors, icons and text are out of date. Screenshots of the app replace them in `12-add-explanations` and `15-add-3d-and-zoom`.
- `expected-results.jsonl`: expected results for the tests, one case per line.
- `example-export.txt`: the page that "Copy HTML" produces for the starting scene.

## Expected results

Each line is one case. Every case has `case` (a unique name), `scene`, and `positions`, which gives each box's edges on the canvas as `[left, top, right, bottom]`. The Stage frame is 880 × 792px, at 100% zoom and not scrolled.

- **Scene cases** (61) add `paintOrder`, from bottom to top, and `boxes`. For each box this gives whether and why it creates a stacking context, its level, the `z-index` note, the CSS text, and the full explanation with its fixes.
- **Action cases** (363) add `action`, `result` (the scene afterwards), `selected` and `message`. The actions are `setPosition`, `setOption`, `move`, `resize`, `reparent`, `duplicate`, `delete`, `addBox`, `addChild` and `keepSize`.

Within a scene, `z: null` means `auto`. `x` and `y` are `left` and `top`, or margins for `sticky` boxes. `extraLeft` and `extraTop` are the room a parent has added on those sides. Fields are left out when they have their default: `display: "block"`, no options, no children, and 0 for `stickyTop`, `extraLeft` and `extraTop`.
