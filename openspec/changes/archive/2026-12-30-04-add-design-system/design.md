# Design

## Context

The app has tokens, icons and rich text, but no controls yet. shadcn/ui is a set of components that a project copies and owns. Its components take their behaviour from Base UI and their look from Tailwind classes. This project uses SCSS Modules.

## Goals / Non-Goals

**Goals:**

- Later changes put screens together from finished controls.
- A new color or theme is a change to one file.

**Non-Goals:**

- A theme switch, or a page that shows every component.
- Controls that no planned screen needs.
- Vercel's fonts. The app keeps Inter.

## Decisions

### 1. The design of shadcn/ui, without Tailwind

Components follow shadcn's structure, variants and token names, and are styled with SCSS Modules.

_Alternative:_ shadcn's own files with Tailwind. They would save some styling work. But the files become ours to maintain either way, the project would have two styling systems, and the lint rule that protects the Stage reads stylesheets. It would not notice a class such as `opacity-50` or `isolate`.

### 2. Base UI handles behaviour

Focus, arrow keys, positioning and screen reader support come from a maintained library. It is unstyled and documents the use of CSS Modules. In a trial, opening a dialog, a menu and a tooltip changed no stacking property on the Stage's ancestors.

It provides tooltip, dialog, select, number field, tabs, toggles, checkbox, radio buttons, toolbar and messages. The layer tree and the inspector's edge have no match in it, so their own changes build them. Dragging the label of a number field is also ours: Base UI's version moves focus into the field and cannot count one step for every 8 pixels.

### 3. Vercel's palette, copied as values

Vercel publishes its fonts as a package, but not its colors, so the steps we use are copied into `src/styles/_tokens.scss`. `openspec/design/visual-design.md` lists each one with its Geist step. OKLCH keeps steps of different colors equally light, and every supported browser can show it.

### 4. Color carries meaning

Panels, fields and buttons are neutral. Purple always means a stacking context, red covered, green passed, amber no effect and blue selected. Demo boxes are the only other color, so they stand out.

### 5. Demo box colors are renamed after the palette

They become gray, blue, green, amber, pink, purple and teal. These are plain words that are easy to translate, and nothing is saved in a browser yet that would need converting.

### 6. Tests sit beside the code

Unit and component tests are next to the file they test, and browser tests of the whole app are in `e2e/`. Component tests run in a real browser through Vitest, because focus, hover, touch and stacking cannot be checked in a simulated one. This needs two more development packages, `@vitest/browser-playwright` and `vitest-browser-react`.

## Risks / Trade-offs

- [Base UI about doubles the compressed size of the app so far] → Accepted. It is loaded once and cached. Only the controls in use are included.
- [Vercel may change its palette] → Nothing breaks, because the values are copied. Updating is a choice.
- [A library can bring its own English text] → The test in the made-up language opens every control. It found two such labels.
- [A popup could change the page around the Stage] → A component test opens every kind of popup and compares the Stage's ancestors before and after.
