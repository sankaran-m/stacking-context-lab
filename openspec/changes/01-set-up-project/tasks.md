# Tasks

## 1. Build and structure

- [ ] 1.1 Set `strict` and `noUncheckedIndexedAccess` in both TypeScript configs; verify `npm run build` passes, and fails for an untyped parameter
- [ ] 1.2 Set the CSS build targets and `base: './'`; verify the built CSS still contains `light-dark(`, and the build loads from a sub-folder with no failed requests
- [ ] 1.3 Create the folder structure and the ESLint rule that keeps `engine` independent; verify a deliberate wrong import fails
- [ ] 1.4 Pin the Node version for contributors and the publishing workflow; verify `npm ci` and `npm run build` pass with it
- [ ] 1.5 Add tokens, reset, mixins, icons, the Inter font and the page description from `openspec/design/visual-design.md`; verify both themes, with no request to another server

## 2. Checks

- [ ] 2.1 Add Vitest and Playwright with `test`, `test:e2e` and `check` scripts, serving the built app from a sub-folder; verify one sample test of each passes, and test output is ignored by git
- [ ] 2.2 Add the Stylelint rules for Stage styles; verify each blocked property fails in a sample file
- [ ] 2.3 Build the expected-results runner; verify it reads all 424 cases, and fails when one expected value is changed
- [ ] 2.4 Update `README.md` with the structure and scripts; verify each command runs as written
