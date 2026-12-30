# Tasks

## 1. Colors

- [ ] 1.1 Replace the tokens with the palette in `openspec/design/visual-design.md`; verify both themes in the browser match it
- [ ] 1.2 Rename the demo box colors in the engine, the catalogue, the wording and the expected results; verify all tests pass and no old name is left
- [ ] 1.3 Add the contrast test; verify it fails when one text color is made lighter
- [ ] 1.4 Add the lint rule for colors outside `src/styles`; verify it fails for a hex value, a color function and a color name

## 2. Controls

- [ ] 2.1 Add Base UI and build the button, icon button and tooltip; verify hover, focus, disabled and touch sizes
- [ ] 2.2 Build the select, number field, checkbox and color choice; verify keyboard use and the accessible name of each
- [ ] 2.3 Build the tabs, two-way choice and toolbar; verify arrow keys
- [ ] 2.4 Build the dialog and messages; verify focus returns when the dialog closes
- [ ] 2.5 Add the popup check; verify it fails when a popup adds `transform` to an ancestor of the Stage

## 3. Look

- [ ] 3.1 Compare the controls with `openspec/design/screens/design-system.png` in both themes and in the made-up test language; verify no text is cut off
