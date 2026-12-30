# Tasks

## 1. Boxes that cut off their content

- [x] 1.1 Add `clip` to the model, `boxStyle()`, saving and the random scenes; verify every combination of positions and options in the browser, as in `design.md`
- [x] 1.2 Stop such a parent from growing, and allow children past its edges; verify turning it on and off, and that children stay in place
- [x] 1.3 Remove it when a box moves into another one; verify the box and its former children

## 2. Panels and Stage

- [x] 2.1 Add the switch and its notes to the properties panel, and the line to the CSS view; verify both, with the notes for one and for two children
- [x] 2.2 Work out the visible part of each box, and use it wherever boxes are compared; verify the lists, and that every offered fix still works in random scenes
- [x] 2.3 Add the title, entry, reason and fixes for a box that is cut off; verify each wording scenario
- [x] 2.4 Add the outline of the missing part; verify it with a scrolling and with a fixed parent
- [x] 2.5 Take `clip` off the list of unfinished groups in `src/i18n/en.test.ts`. If a text changes, change `src/i18n/en.json` and `openspec/design/wording.md` together, because that test compares them; verify it passes

## 3. Scene and checks

- [x] 3.1 Add the scene "Cut-off menu"; verify every row of the table in `design.md`
- [x] 3.2 Run the integrity check with the switch on; verify no stacking context appears or disappears
- [x] 3.3 Run the 1,000 random scenes, now with boxes that cut off their content; verify no mismatches
- [x] 3.4 Add the outline to `openspec/design/visual-design.md`; verify it is told apart from the hatching without color
