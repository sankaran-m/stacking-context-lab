# Tasks

## 1. Engine and state

- [ ] 1.1 Add `portal` to `ChildBox`, `relocate`, `saving` and random scenes; verify top-level boxes with `portal: true` are rejected and unknown values fall back to the starting scene
- [ ] 1.2 Update `paint-order`, `containing-block`, `growth`, `clipping`, `reasons`, `describe-anchor`, `describe-box` and `explanation` for portaled children; verify unit tests cover trapping, clipping, ties, flex Stage and `topLayer` precedence
- [ ] 1.3 Add `setPortal` command using `holdInPlace` and undo; verify boxes stay in place and undo restores both `portal` and offsets

## 2. Stage and 3D

- [ ] 2.1 Render portaled children (where `!topLayer`) at the end of `.canvas` and skip them in their parent's slot; preserve keyboard focus on toggle, undo and redo
- [ ] 2.2 Verify `paint-order.property.test.tsx` agrees with the browser and `findContexts` reports no extra contexts on random scenes with portals
- [ ] 2.3 Verify 3D sheets show the Stage level for portaled children instead of `inside <parent>`

## 3. Panels and wording

- [ ] 3.1 Add the Portal toggle and notes in Properties (disabled when `topLayer !== null`, hidden on top-level boxes)
- [ ] 3.2 Add the portal indicator and spoken label in Layers, and the non-copied portal note in the CSS view
- [ ] 3.3 Update `src/i18n/en.json` and `openspec/design/wording.md` together; verify `en.test.ts` passes

## 4. Export, scene and checks

- [ ] 4.1 Emit portaled boxes at the end of the page container in the HTML export; verify exported pages match the Stage
- [ ] 4.2 Add the portal scene and verify every solution path in a browser
- [ ] 4.3 Add end-to-end tests covering toggling portal, undo, reload, clipping escape and `z-index` competition against a header
