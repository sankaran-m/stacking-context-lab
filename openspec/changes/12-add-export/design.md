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

## Risks / Trade-offs

- [In a narrow window, flex boxes wrap earlier than on the Stage] → Accepted. The exported page is an ordinary page and should respond to its window.
