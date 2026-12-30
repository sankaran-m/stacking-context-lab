# Design

## Context

SCSS Modules generate hashed class names, while the exported page needs fixed, readable ones. Box names are typed by users and end up in the page.

## Goals / Non-Goals

**Goals:**

- The exported page behaves like the Stage, with no trace of the editor.

**Non-Goals:**

- Importing a scene, download files or sharing links.

## Decisions

### 1. The page is built from the scene, not the DOM

A pure function writes the page with fixed class names (`blk`, `parent`, `child`, `slot`, `gap`), and reuses `boxStyle()`, so the export and the Stage cannot disagree. The page is titled "z-index trap", the name of the starting scene. `openspec/design/example-export.txt` shows the page for the starting scene.

_Alternative:_ copying the live Stage. It would carry hashed class names and editor attributes into the page.

### 2. Names are escaped in one place

All text goes through one escaping function, so a name can never become markup.

### 3. The frame of the Stage fills a scroll container that never scrolls

On a page, a sticky box inside a fixed one sticks to the window. The frame stands for the window, but it is not a scroll container, so the box would stick to the window of the lab instead, and the exported page would differ. The element around the frame therefore has `overflow: hidden`. The frame fills it exactly and cuts off everything outside, so there is nothing to scroll to.

_Alternative:_ `overflow: hidden` on the frame. A fixed box can be partly outside, and keyboard focus on it would then scroll the frame with everything in it.

## Risks / Trade-offs

- [In a narrow window, flex boxes wrap earlier than on the Stage] → Accepted. The exported page is an ordinary page and should respond to its window.
