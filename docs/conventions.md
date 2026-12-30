# Conventions

How this repository is organized, and how its code and tests are written. "Checked by" names what fails when a rule is broken. Rules without it are checked in review.

## The one rule

The app must never create a stacking context by accident, or the lab would teach something false. Stylelint blocks every property that can create one, except in folders that never contain a demo box. An approved exception needs a `stylelint-disable` comment that gives the reason.

The Stage shows real CSS, painted by the browser, with one exception: the top layer. A real dialog or popover covers the whole window, so it would cover the panels of the lab too. The lab draws such a box last in the frame of the Stage instead. `src/stage/top-layer.property.test.tsx` opens the same boxes for real in an `iframe` and checks that places, order and pixels are the same. The design of the change `15-add-top-layer` says when to replace this with an `iframe`.

## Folders

| Folder           | What belongs there                                                  |
| ---------------- | ------------------------------------------------------------------- |
| `src/engine/`    | Plain TypeScript: stacking rules, layout maths. No DOM, no packages |
| `src/scenes/`    | The scenes the lab can show, one file each                          |
| `src/state/`     | Store, history, saving, commands                                    |
| `src/stage/`     | The Stage, its boxes and what is drawn over them                    |
| `src/panels/`    | Layers, properties, explanation                                     |
| `src/shell/`     | App layout, top bar, help, shortcuts                                |
| `src/ui/`        | Shared controls, one folder for each component                      |
| `src/styles/`    | Design tokens, reset, mixins                                        |
| `src/i18n/`      | The catalogue of texts and everything that reads it                 |
| `src/test/`      | Helpers for tests that render the app or its components             |
| `tests/helpers/` | Helpers without React, shared by unit, component and browser tests  |
| `tests/repo/`    | Tests of the repository itself: lint rules, writing, file layout    |
| `e2e/`           | Browser tests of the whole app                                      |
| `e2e/helpers/`   | Helpers for Playwright only                                         |
| `e2e/perf/`      | Benchmarks                                                          |
| `e2e/screens/`   | Takes the design images from the app                                |

- A component in `src/ui/` has its own folder with its styles and tests, such as `Button/Button.tsx` and `Button/Button.module.scss`. Styles or parts that several controls share have a folder too, such as `Field/`.
- Two files in one folder never differ only in upper and lower case, because some systems treat them as the same file. `message-manager.ts` sits beside `Messages.tsx`, not `messages.ts`. Checked by `tests/repo/file-layout.test.ts`.
- No tests in the root of the repository, and no `__tests__/` folders. Checked by `tests/repo/file-layout.test.ts`.

### Who may import what

Checked by ESLint.

- `src/engine/` imports only itself, and types from `src/i18n/`.
- The app never imports from `src/test/`, `tests/` or `e2e/`.
- `tests/helpers/` imports only `src/engine/` and its own files, so any kind of test can use it. `find-unused-texts.ts` also reads code with TypeScript, so it works in Node only.
- `e2e/` never imports from `src/test/`, because that needs Vitest.

## Tests

### Kinds of tests

| File name                | Runs in         | What it tests                                                      | Command                 |
| ------------------------ | --------------- | ------------------------------------------------------------------ | ----------------------- |
| `*.test.ts`              | Node            | One module                                                         | `npm test`              |
| `*.ssr.test.tsx`         | Node            | A component as markup, without a DOM                               | `npm test`              |
| `*.test.tsx`             | Chromium        | One component or hook                                              | `npm test`              |
| `*.touch.test.tsx`       | Chromium, touch | The same on a touch device, also as `*.integration.touch.test.tsx` | `npm test`              |
| `*.integration.test.tsx` | Chromium        | Several parts of the app together                                  | `npm test`              |
| `*.property.test.tsx`    | Chromium        | A rule that must hold for many random inputs                       | `npm run test:property` |
| `e2e/*.spec.ts`          | Chromium        | The built app, with a real mouse and keyboard                      | `npm run test:e2e`      |
| `e2e/perf/*.spec.ts`     | Chromium        | How long something takes in the built app                          | `npm run test:perf`     |

- Unit and component tests sit beside the file they test and share its name: `Foo.tsx` and `Foo.test.tsx`.
- An integration or property test is named after the behavior it covers, not after one file.
- `npm run screens` is not a test. It takes the images in `openspec/design/screens/` from the built app. Run it after a change to how the app looks, and check each image before committing it.
- `npm run check` runs all of them. The slow ones have their own command so that `npm test` stays fast.
- A helper that has rules of its own gets its own test file. Feature tests never check a helper on the side.

Some tests are contracts with the design files in `openspec/design/`. If one fails, either the app or the design file is wrong, so change them together:

| Design file              | Test                                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| `wording.md`             | `src/i18n/en.test.ts`: every approved text is in the catalogue                                        |
| `visual-design.md`       | `src/styles/tokens.test.ts`: the theme has the approved colors                                        |
| `expected-results.jsonl` | `paint-order.test.ts`, `z-index-trap.test.ts`, `en.test.ts` and `recorded-cases.integration.test.tsx` |

### Structure and names

Checked by ESLint, except where noted.

- Vitest files use `describe` and `it`. Playwright files use `test.describe` and `test`. Every test is inside a `describe`.
- A `describe` for one module or component has its exact exported name: `describe('boxStyle')`, `describe('Stage')`. Groups inside it, and browser tests, use a short noun phrase: `describe('Resizing')`. Neither starts with "the".
- A test title starts with a verb in the third person and says one thing the user or caller can observe: `it('stops at the edge of the canvas')`. It makes sense together with its `describe`, and does not repeat the subject. The lint rule expects the first word to end in "s", so put words like "always" or "still" later.
- One behavior in each test. A test with several unrelated steps becomes several tests.

### Tests with several inputs

- In Vitest, use `it.each` with `%s` in the title. Use `%s` for numbers too.
- In Playwright, which has no `each`, use `for...of` inside a `test.describe`, with a template literal as the title.

### Clean state

- `src/test/setup-components.ts` resets the store, messages, language, timers, mocks and the style of `body` after every component test. Nothing else has to be reset there.
- With fake timers, `expect.element` moves the clock while it waits. Give it a short `timeout` when something must not leave by itself.
- A test that changes any other global, such as an event listener, resets it in `afterEach`. Never at the end of the test, which a failure would skip.
- Each Playwright test has its own browser context, so storage is always empty at the start.

## TypeScript

Checked by ESLint, except where noted.

- No `!` in code that ships. Narrow the value, or use `assertDefined(value, 'what it is')` from `src/engine/assert-defined.ts` when a missing value can only be a mistake in our code. Tests may use `!`, because they fail either way.
- Write `window.innerWidth` and `window.matchMedia`, not the bare names.
- Check `target instanceof Element` before calling `closest()` on an event target. Not checked.
- Avoid variables that change at the top level of a module. There are four on purpose: the store, the message manager, the running gesture and the list of shortcuts. `src/test/reset-app.ts` resets the first three, and a component removes its shortcuts itself. Not checked.

## Styles

Checked by Stylelint, with `stylelint-config-standard-scss` and the rules of this project.

- All styles are SCSS Modules, except the global files in `src/styles/`. Class names are in camelCase, because scripts read them as properties.
- Colors come from the tokens in `src/styles/_tokens.scss`. The names of box colors are in `_box-colors.scss`, and `box-colors.test.ts` compares them with `src/engine/scene.ts`.
- Nothing may create a stacking context on a demo box or its ancestors. An approved exception needs a `stylelint-disable` comment that gives the reason.

## Lint exceptions

These are deliberate. Anything new needs a reason here, or beside an `eslint-disable` or `stylelint-disable` comment.

| Rule                                                                                                     | Exception                                                 | Why                                                                                           |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ESLint rules that use types                                                                              | Off for `*.js`, which is only the two lint configurations | They are checked by `npm run typecheck` instead                                               |
| `eslint-plugin-jsx-a11y`                                                                                 | Installed with an override in `package.json`              | Version 6.10 does not list ESLint 10 yet, but works with it. Remove the override when it does |
| `jsx-a11y/no-noninteractive-tabindex`                                                                    | Allowed for groups, regions and separators                | The Stage scrolls, its boxes move and the edge of the inspector resizes, all with a keyboard  |
| `jsx-a11y/label-has-associated-control`                                                                  | Knows `BaseCheckbox.Root` as a control                    | The rule cannot see what a Base UI component renders                                          |
| `vitest/no-standalone-expect`                                                                            | Allows `expect` in `beforeEach`                           | A hook may wait until something is on screen                                                  |
| `vitest/valid-expect`                                                                                    | Allows a second argument                                  | It names the value that failed                                                                |
| `selector-class-pattern`                                                                                 | camelCase instead of kebab-case                           | Scripts read class names as properties                                                        |
| `alpha-value-notation`, `hue-degree-notation`, `custom-property-empty-line-before`, `value-keyword-case` | Adjusted, mostly in `src/styles/`                         | The tokens are written as in `openspec/design/visual-design.md`, and a test compares them     |
| `declaration-block-no-redundant-longhand-properties`                                                     | Ignores `grid-template`                                   | Three separate properties are easier to read                                                  |

## Texts

- Every text a user can see or hear comes from `src/i18n/en.json`. Checked by ESLint, `src/i18n/en.test.ts` and the tests that run in the test language, `en-XA`.
- No em dashes, emojis or filler characters in any file. Checked by `tests/repo/writing.test.ts`.
