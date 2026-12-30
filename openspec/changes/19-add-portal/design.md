# Design

## Context

In `15-add-top-layer`, the lab had to draw `<dialog>` and `popover` boxes last in the Stage frame because the real top layer would cover the lab's panels. A DOM portal (such as React's `createPortal(node, document.body)`) has no such problem: it only moves the rendered element to the end of the page container (the Stage canvas).

Because `.canvas` already uses `isolation: isolate` and sets no `transform` or `filter`, rendering a portaled child as a direct child at the end of `.canvas` is real CSS painted by the browser, with no exception to the lab's one rule.

## Goals / Non-Goals

**Goals:**

- Show exactly what a DOM portal changes: stacking context, `overflow: clip`, `transform`/`filter` containing block, and `z-index` competition on the Stage.
- Keep the box visually nested under its logical parent in the Layers tree, matching component trees in frameworks.
- Keep `z-index` active on the Stage so developers can contrast portals with `<dialog>` and `popover`.

**Non-Goals:**

- Arbitrary custom portal target elements beyond the Stage canvas (the equivalent of `document.body`).
- Framework-specific runtime APIs or event bubbling simulation.
- Opening-order controls beyond DOM order (portaled boxes appear after top-level boxes, in logical tree order).

## Decisions

### 1. Render portaled boxes directly at the end of the Stage canvas

In `Stage.tsx`, after rendering top-level boxes, render every child with `portal && !topLayer` directly inside `.canvas`, in scene order. `DemoBox` skips portaled children inside their parent's slot. This matches `createPortal(element, document.body)` literally and requires zero changes to `expectedContexts`.

### 2. Data model and interaction with `topLayer`

Add `portal: boolean` on `ChildBox` (default `false`). Top-level `ParentBox` entries always keep `portal: false`, validated in `saving.ts` (top-level boxes already sit on the Stage). Moving a child to the Stage clears `portal` to `false`.

When `topLayer !== null`, the top layer takes precedence: the box is drawn last in `.frame` instead of `.canvas`, and the Portal switch is disabled with a note explaining that the top layer already leaves the parent. Turning Portal on or off while `topLayer === null` is one undoable step.

### 3. Keep the box in place when toggling

Portaling changes a child's containing block: an `absolute` child shifts from its parent to the Stage, a `fixed` child escapes a `transform`/`filter` parent to the viewport, and a `sticky` child sticks relative to the Stage instead of the parent's slot. Toggling Portal reuses `holdInPlace()` so the box stays at the same position on screen, and undo restores both `portal` and offsets together.

### 4. Engine rules mirror the rendered DOM

- **`stackBoxes` (`paint-order.ts`):** A portaled child gets `parentStandsIn = false`, so its `path` starts with itself and it competes on the Stage using `scene.display`. Its `order` comes after all non-portaled boxes, matching its position at the end of `.canvas`.
- **`findAnchor` (`containing-block.ts`):** A portaled child never anchors to its logical parent; `absolute` anchors to `canvas`, `fixed` anchors to `frame`, and `sticky` sticks against the Stage.
- **`neededSize` (`growth.ts`):** A portaled child never stretches its logical parent.
- **`clipping.ts`:** A portaled child is never cut off by its logical parent's `overflow: clip`.

### 5. Flex Stage behavior stays real

If the Stage uses `display: flex`, an in-flow (`static`, `relative`, `sticky`) portaled child becomes a real flex item of `.canvas`, which is also what happens in a browser when a framework portals an in-flow node into a flex `body`. `absolute` and `fixed` portaled boxes remain out of flow.

### 6. Honest CSS view, 3D view and HTML export

- **Properties & Layers:** Children show a "Portal" switch next to "Top layer". Portaled rows stay indented under their logical parent with a portal icon and screen-reader description noting that the box is rendered on the Stage.
- **Explanations:** A portaled child never reports being trapped or cut off by its logical parent. Reasons compare it on the Stage, naming the portal when helpful.
- **CSS view:** Shows the real CSS lines, plus a short note below the code saying the element is rendered at the end of the page container via a portal rather than inside its parent. The note is not copied.
- **3D view:** The sheet displays the Stage level (for example `level 20`), not `z 20 inside Card`.
- **HTML export:** Emits portaled boxes at the end of the page container in the same order, matching the Stage with no script needed.

### 7. Comparison with the browser

Add random scenes with `portal: true` to `tests/helpers/random-scene.ts` so the existing 1,000-scene paint-order property test and integrity check cover portals automatically alongside clipping and top layer.

### 8. Proposed scene: Tooltip and header (`portaled-tooltip`)

Shows when a portal is enough to escape clipping and a parent stacking context, while still respecting the page's `z-index` scale. Tooltip is selected. Area to fit: 680 x 400.

| Box     | Color | Position   | `z-index` | x, y     | Size      | Other            |
| ------- | ----- | ---------- | --------- | -------- | --------- | ---------------- |
| Header  | blue  | `fixed`    | 50        | 40, 24   | 600 x 80  |                  |
| Card    | amber | `relative` | 1         | 40, 120  | 320 x 220 | `overflow: clip` |
| Tooltip | teal  | `absolute` | 20        | 190, -28 | 240 x 90  | child of Card    |

Initial state: Tooltip is cut off by Card and trapped at Card's level 1 behind Header. Solved when Tooltip is not cut off by Card, Tooltip is in front of Card, and Header stays in front of Tooltip (or confirm in a browser trial during implementation whether a second box like a Modal at 100 makes the comparison even clearer).

## Risks / Trade-offs

- [Logical parent and DOM order diverge] -> The Layer tree keeps the logical parent with a portal indicator, while `stackBoxes` uses the real rendered order at the end of `.canvas`.
- [Toggling Portal on a `static` child on a block Stage moves it below siblings] -> `holdInPlace` only updates offsets for non-static positions; a note explains that `static` boxes follow the flow of the Stage.
- [A parent with `overflow: clip` looks connected to its portaled child in the tree] -> The Properties panel notes that the child is portaled out and not cut off.
- [Text catalogue updates must match `openspec/design/wording.md`] -> Add wording entries and `en.json` keys together when implementing.
