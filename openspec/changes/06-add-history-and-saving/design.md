# Design

## Context

Every change to the scene already goes through `commit()`, so history and saving have one place to attach.

## Goals / Non-Goals

**Goals:**

- Later features get undo and saving without extra code.

**Non-Goals:**

- Saving to files or accounts, or keeping undo history after a reload.

## Decisions

### 1. History stores whole scenes

Scenes are small, so each step is a full copy. It is simpler than recording reversible operations, and cannot drift from the real state.

### 2. Changes are grouped by a tag

A command can pass a tag such as "nudge Card". Changes with the same tag, each within one second of the last, replace the current step instead of adding one.

### 3. Undo cancels a gesture first

Otherwise a drag would continue from a snapshot of a scene that no longer exists.

### 4. One versioned key, checked on load

Data is stored as JSON under `stacking-context-lab:v1`. A hand-written check validates every field. A setting that is missing gets its default, so later changes can add settings without discarding saved work.

_Alternative:_ a validation library. The format is small enough that it would not pay for itself.

## Risks / Trade-offs

- [All GitHub Pages projects of one account share the same browser storage] → The key starts with the project name, and the check on load rejects anything unexpected.
- [Saving on every drag frame would be wasteful] → Saving happens on commit, when a gesture ends.
