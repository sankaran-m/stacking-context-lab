# Proposal

## Why

The Stage needs a place for its panels, a way to tell the user things, and rules for shortcuts that later features can plug into.

## What Changes

- Lay out panels for wide and narrow windows, with tabs on small screens.
- Let users hide the side panels and resize the inspector.
- Show short messages with an optional action, and a help dialog listing shortcuts.
- Follow the system's theme, reduced motion and touch settings.
- Make no requests to other servers.

**Depends on:** `05-add-stage`.

## Capabilities

### New Capabilities

- `app-shell`: layout, responsive behaviour, shortcut rules, help, messages, theme and motion.

### Modified Capabilities

None.

## Impact

- **Code:** `src/shell/`, `src/ui/`.
- **Dependencies:** none.
- Panels show only their headings until their own changes fill them.
