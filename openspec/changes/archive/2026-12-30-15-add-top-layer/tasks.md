# Tasks

## 1. Rules

- [x] 1.1 Add `topLayer` to the model, saving and the random scenes; verify saved data with an unknown value loads the starting scene
- [x] 1.2 Add the top layer to paint order, anchors and growth; verify every scenario, including children of a box in the top layer

## 2. Stage

- [x] 2.1 Draw boxes in the top layer last in the frame, and let the frame handle pointer, keyboard and wheel; verify selecting, dragging, resizing, nudging and scrolling, and that every earlier test still passes
- [x] 2.2 Add the backdrop; verify boxes behind it can be selected
- [x] 2.3 Place outlines, hatching and hints from the frame while a box is in the top layer; verify they follow a scrolling box and are in front of a dialog
- [x] 2.4 Keep keyboard focus on a box when it enters or leaves the top layer; verify with undo and redo while the box has focus

## 3. Comparison with the browser

- [x] 3.1 Write the test that opens the same boxes for real in an `iframe`; verify places, order and pixels in at least 300 random scenes, and that the test fails if a box in the frame keeps its `z-index`, or if the real box lacks `overflow: visible`

## 4. Panels

- [x] 4.1 Add the switch and its notes; verify that boxes stay in place, and undo
- [x] 4.2 Add the texts for summaries, reasons, labels, rows and the CSS view; verify each wording scenario
- [x] 4.3 Take `topLayer` off the list of unfinished groups in `src/i18n/en.test.ts`. If a text changes, change `src/i18n/en.json` and `openspec/design/wording.md` together, because that test compares them; verify it passes

## 5. Scene and checks

- [x] 5.1 Add the scene "Modal and menu"; verify every row of the table in `design.md`
- [x] 5.2 Run the integrity check from the frame instead of the canvas; verify it finds every box in the top layer, and only the three approved ancestors
- [x] 5.3 Add the exception to `README.md`, below "The one rule", and the backdrop to `openspec/design/visual-design.md`; verify both say why
