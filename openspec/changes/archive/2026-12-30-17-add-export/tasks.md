# Tasks

## 1. Export

- [x] 1.1 Add "Copy CSS" and the blocked-clipboard message; verify the clipboard matches the text shown
- [x] 1.2 Write the HTML export; verify unit tests cover class names, escaping and drawn sizes
- [x] 1.3 Add "Copy HTML"; verify random scenes match the Stage within 1px, with the same paint order

## 2. Whole-app checks

- [x] 2.1 Run every unit, browser and integrity test, and all 424 expected cases, against the production build served from a sub-folder; verify all pass
- [x] 2.2 Run `npm run screens` and compare every image in `openspec/design/screens/` with its committed version; verify each difference is intended and no image predates the app
- [ ] 2.3 Run the main path in the Safari and Firefox engines; verify fixes, drag, 3D, undo, reload and export work (skipped locally: WebKit and Firefox Playwright browsers are not installed)
- [x] 2.4 Review `README.md` against the finished app; verify each command runs as written
- [x] 2.5 Run the whole app in the made-up test language at 1440 and 390px; verify no English text and no overlaps
