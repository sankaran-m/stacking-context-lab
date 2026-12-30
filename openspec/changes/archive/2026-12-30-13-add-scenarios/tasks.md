# Tasks

## 1. Scenes

- [x] 1.1 Add `file` to `Scene` and the list of scenes in menu order; verify saved data keeps it and an unknown name loads the starting scene
- [x] 1.2 Add the questions about a scene to the engine; verify each one with unit tests, including boxes that were deleted
- [x] 1.3 Add the eight scene files with the boxes and conditions in `design.md`; verify ids are unique across all scenes, the first selected box exists, and no scene is solved at the start
- [x] 1.4 Add every text that `openspec/design/wording.md` has and `src/i18n/en.json` lacks, also those for `14-add-clipping` and `15-add-top-layer`. `src/i18n/en.test.ts` compares the two files, so they always change together. Give the texts of the later changes the groups `clip` and `topLayer`, and list both as not built yet in that test; verify it passes

## 2. Interface

- [x] 2.1 Add the menu to the strip; verify the list, the keyboard and the layout at 1440, 800 and 390px, also in the test language
- [x] 2.2 Add opening a scene; verify undo, redo, the message, folded layers, scrolling and saving
- [x] 2.3 Add the text of a solved scene and "Next scene"; verify focus, the announcement and that the Stage does not move
- [x] 2.4 Make reset return to the start of the open scene; verify both scenarios

## 3. Checks

- [x] 3.1 For each scene, draw the start, the change tried first and every solution from the table in `design.md` in the browser; verify which box is in front, whether the scene is solved, and that the engine agrees
- [x] 3.2 For each scene, press every fix the explanation offers; verify the fixes marked as buttons in the table are there and have the result it describes
- [x] 3.3 Run the integrity check for every scene; verify it finds only the three approved ancestors
- [x] 3.4 Add the look of the menu and the solved text to `openspec/design/visual-design.md`, and a screen of a solved scene to `npm run screens`
