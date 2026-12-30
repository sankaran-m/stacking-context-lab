# Roadmap

Stacking Context Lab is built in 15 changes. Each one depends on the one before it, and can be reviewed, built, tested and archived separately. After each change the app runs and all its checks pass.

| #   | Change                    | What it adds                                                                    | Specs                                   |
| --- | ------------------------- | ------------------------------------------------------------------------------- | --------------------------------------- |
| 01  | `set-up-project`          | Strict types, lint rules, tests, design tokens                                  | None                                    |
| 02  | `add-paint-order`         | The rules for which box is on top, and why                                      | `paint-order`                           |
| 03  | `add-i18n`                | All text in one catalogue, ready for more languages                             | `localization`                          |
| 04  | `add-design-system`       | Vercel's colors in OKLCH and shared controls in the style of shadcn/ui          | `design-system`                         |
| 05  | `add-stage`               | The starting scene, drawn with real CSS and checked for stray stacking contexts | `stage-rendering`                       |
| 06  | `add-app-shell`           | Layout, messages, help, shortcut rules, themes                                  | `app-shell`                             |
| 07  | `add-box-movement`        | Select, drag, nudge and resize; parents that grow                               | `box-movement`, `parent-auto-expansion` |
| 08  | `add-history-and-saving`  | Undo, redo and saving in the browser                                            | `history-and-persistence`               |
| 09  | `add-box-management`      | Add, duplicate, delete and reorder; the Stage toolbar                           | `box-management`                        |
| 10  | `add-layer-tree`          | The Layers panel, with drag and drop between parents                            | `layer-tree`                            |
| 11  | `add-properties-panel`    | Editing every CSS value, with notes on what has no effect                       | `properties-panel`                      |
| 12  | `add-explanations`        | Why a box is covered, tested fixes, the scene introduction and reset            | `explanation-panel`, `scene-intro`      |
| 13  | `add-3d-and-zoom`         | 3D view, stacking-context outlines, zoom                                        | `stage-views`                           |
| 14  | `add-export`              | Copy CSS or a whole page; final checks on the complete app                      | `code-export`                           |
| 15  | `publish-to-github-pages` | The public site, published when every check passes                              | `site-publishing`                       |

`design/` holds the visual design, the intended screens and the expected results that the tests use.

## Working through a change

1. Review and approve its `proposal.md`, `design.md` and specs.
2. Build its `tasks.md` in order.
3. Archive it, which moves its specs into `openspec/specs/`, then start the next.
