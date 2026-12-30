# Roadmap

Stacking Context Lab is built in 20 changes. Each one depends on the one before it, and can be reviewed, built, tested and archived separately. After each change the app runs and all its checks pass.

| #   | Change                    | What it adds                                                                             | Specs                                   |
| --- | ------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------- |
| 01  | `set-up-project`          | Strict types, lint rules, tests, design tokens                                           | None                                    |
| 02  | `add-paint-order`         | The rules for which box is on top, and why                                               | `paint-order`                           |
| 03  | `add-i18n`                | All text in one catalogue, ready for more languages                                      | `localization`                          |
| 04  | `add-design-system`       | Vercel's colors in OKLCH and shared controls in the style of shadcn/ui                   | `design-system`                         |
| 05  | `add-stage`               | The starting scene, drawn with real CSS and checked for stray stacking contexts          | `stage-rendering`                       |
| 06  | `add-app-shell`           | Layout, messages, help, shortcut rules, themes                                           | `app-shell`                             |
| 07  | `add-box-movement`        | Select, drag, nudge and resize; parents that grow                                        | `box-movement`, `parent-auto-expansion` |
| 08  | `add-history-and-saving`  | Undo, redo and saving in the browser                                                     | `history-and-persistence`               |
| 09  | `add-box-management`      | Add, duplicate, delete and reorder; the Stage toolbar                                    | `box-management`                        |
| 10  | `add-layer-tree`          | The Layers panel, with drag and drop between parents                                     | `layer-tree`                            |
| 11  | `add-properties-panel`    | Editing every CSS value, with notes on what has no effect                                | `properties-panel`                      |
| 12  | `add-explanations`        | Why a box is covered, tested fixes, the scene introduction and reset                     | `explanation-panel`, `scene-intro`      |
| 13  | `add-scenarios`           | Eight more scenes, each about one stacking or positioning choice, and a menu to pick one | `scenarios`                             |
| 14  | `add-clipping`            | Boxes that can cut off their content, and a scene about telling "cut off" from "covered" | `clipping`                              |
| 15  | `add-top-layer`           | Boxes that open in the browser's top layer, and a scene about when to use it             | `top-layer`                             |
| 16  | `add-3d-and-zoom`         | 3D view, stacking-context outlines, zoom                                                 | `stage-views`                           |
| 17  | `add-export`              | Copy CSS or a whole page; final checks on the complete app                               | `code-export`                           |
| 18  | `publish-to-github-pages` | The public site, published when every check passes                                       | `site-publishing`                       |
| 19  | `add-portal`              | Child boxes rendered into the Stage canvas via a portal, while keeping page `z-index`    | `portal`                                |
| 20  | `add-context-menu`        | Right-click and keyboard context menus for boxes, layer rows and the Stage               | `context-menu`                          |

`design/` holds the visual design, the intended screens and the expected results that the tests use.

## Scenarios

The scenes planned for `13-add-scenarios` (1 to 8), `14-add-clipping` (9) and `15-add-top-layer` (10). The starting scene stays as the introduction. The design of each change lists the exact boxes, what users try first and which changes solve the scene. The scenes and these changes were tried in a browser.

| #   | What the developer sees                                            | What they learn to choose                                                                         |
| --- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| 1   | A photo and its caption overlap, with no `z-index` at all          | Whether order or `position` already solves it                                                     |
| 2   | A banner has `z-index: 50` and nothing happens                     | When `z-index` counts: a positioned box or a flex item                                            |
| 3   | Page content slides over a sticky toolbar                          | The smallest number that works, here 1                                                            |
| 4   | A gallery's arrow shows on top of the toolbar                      | Keeping numbers local with `isolation: isolate`                                                   |
| 5   | A ribbon with `z-index: -1` disappears behind its quote            | Where a negative number is safe                                                                   |
| 6   | Adding `opacity` to a row puts its date picker behind the next row | Spotting effects that create a stacking context                                                   |
| 7   | A fixed video player scrolls away with the page                    | Why `transform` and `filter` change what `fixed` means, and when to move the box out              |
| 8   | A drawer and an alert share the same level                         | How ties are decided, and how to plan levels for a whole page                                     |
| 9   | A menu is cut off at the edge of its panel                         | Telling "cut off" from "covered", since no `z-index` fixes it                                     |
| 10  | A modal and a menu are both trapped in a card                      | When to open a box with `<dialog>` or `popover` instead of raising its `z-index`, and when not to |

A box in the real top layer covers everything on the page, including the panels of the lab. The design of `15-add-top-layer` compares three ways to deal with this and recommends drawing the box last in the Stage frame, with a test that compares it with real dialogs and popovers. It also says what would be a reason to move the Stage into an `iframe` instead.

These changes affect two later ones:

- `16-add-3d-and-zoom`: opening a scene returns to fit, as reset does. Sheets of boxes in the top layer show "top layer" instead of a level.
- `17-add-export`: the page has the title of the open scene. A box in the top layer becomes a real `<dialog>` or `popover`, which needs `margin: 0`, `overflow: visible`, no maximum size, and one line of script to open it.

## Working through a change

1. Review and approve its `proposal.md`, `design.md` and specs.
2. Build its `tasks.md` in order.
3. Archive it, which moves its specs into `openspec/specs/`, then start the next.
