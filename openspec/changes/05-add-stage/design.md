# Design

## Context

Any stray property on a box or its ancestors changes what the browser paints. SCSS Modules, wrappers and libraries can all add one unnoticed.

## Goals / Non-Goals

**Goals:**

- One place that decides what each demo box's CSS is, and one that measures it.
- Calculated paint order that is tested against the browser.

**Non-Goals:**

- Recreating browser layout in JavaScript. The browser is the source of truth for geometry.
- Selecting or editing boxes, which starts in `07-add-box-movement`.

## Decisions

### 1. A small store instead of a state library

There are three kinds of state: the **scene**, which will be undoable; **view settings**, which will be saved; and **session** state such as a drag, which is neither. A store of about 60 lines on React's `useSyncExternalStore` covers this.

_Alternative:_ Zustand. Undo grouping, saving and mid-action measurement would all be custom anyway, so it would add a dependency without removing code.

### 2. One function writes box CSS

`boxStyle()` in `engine` returns the inline style for a box. It is the only source of `position`, `z-index`, `isolation`, `opacity`, `transform` and `filter` on a demo box.

### 3. No wrappers around boxes

`DemoBox` returns a fragment holding the box and its spacer. Wrappers would break flex items, sticky ranges and DOM order. Overlays are siblings of the Stage content, never ancestors.

### 4. One geometry pass measures the Stage

After React updates the Stage, a layout effect reads every box's rectangle once and stores it. Everything else uses those stored rectangles.

### 5. A browser check reads computed styles

It covers every box, slot, spacer, label and ancestor, and compares them with what the scene calls for. It runs after each step of every browser test from here on, so it also catches properties added by libraries or interaction states. The lint rules from `01-set-up-project` catch mistakes earlier, but only in our own files.

### 6. Scrolling over fixed boxes needs a direct listener

The wheel does nothing over a fixed box by default, so the Stage forwards it. React attaches wheel listeners as passive, which cannot block the default action, so this one is attached directly.

### 7. A test-only scene loader

Until saving exists, browser tests load scenes through a hook that is left out of production builds. `08-add-history-and-saving` replaces it with saved data.

### 8. A scene is data

A scene is one file with its name, introduction, boxes, selected box and the area to fit in view. The Stage, reset and export read it and never mention a particular box. The lab starts with one scene; adding another means adding a file, not changing the app.

## Risks / Trade-offs

- [A future dependency or global style creates a stacking context] → The browser check reads computed styles, so the source does not matter.
- [Browsers change how a property affects stacking] → The random-scene test compares with the browser itself and would fail.
