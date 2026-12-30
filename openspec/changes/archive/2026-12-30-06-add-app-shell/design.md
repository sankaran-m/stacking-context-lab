# Design

## Context

The Stage from `05-add-stage` fills the window. Later changes add the content of each panel.

## Goals / Non-Goals

**Goals:**

- Later features add shortcuts, messages and panel content without editing the shell.

**Non-Goals:**

- A theme switch.

## Decisions

### 1. Shortcuts are registered by feature

Each feature registers its keys with a label and a rule for where they work. One listener handles them, and the help dialog is built from the same list, so help cannot fall out of date.

### 2. Messages and help sit beside the app shell

They are rendered next to the isolated shell, not inside it, so nothing in the app can cover them. Both use the shared components from `04-add-design-system`, which handle focus and Escape.

### 3. One layout, changed only by CSS

Panels stay mounted and are shown or hidden by CSS grid and media queries, so their state survives when the window is resized. "Hide panels" applies only in the wide layout. The script only changes what screen readers are told: tab panels in the narrow layout, and named regions in the wide one, where all three are in use.

## Risks / Trade-offs

- [Shell styles could affect the Stage's ancestors] → The integrity check runs in every layout.
