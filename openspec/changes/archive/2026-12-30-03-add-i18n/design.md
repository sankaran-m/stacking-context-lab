# Design

## Context

The app has about 150 short texts and 30 sentences that explain stacking. Many contain box names in bold and CSS as code. `openspec/design/wording.md` holds the approved English text and the writing rules.

## Goals / Non-Goals

**Goals:**

- Adding a language means adding one file.
- A missing or misspelled text is caught before release.

**Non-Goals:**

- A second language, or a menu to choose one. Both come when there is a translation.
- Right-to-left layout. It needs its own design, because the Stage itself uses `left` and `top`.

## Decisions

### 1. i18next with react-i18next

It is widely used, translation tools can read its files, and it covers plurals, fallback and rich text. In a trial it kept typed keys, and showed a box named `<b>x</b>` as plain text.

_Alternatives:_ a small module of our own would save about 20 KB, but we would have to write and maintain plurals, fallback and rich text. FormatJS has a stronger message format, but its messages are harder to write by hand.

### 2. The engine returns messages, not sentences

A message is a key and its values, such as `reason.sameLevel` with two names and a level. The engine stays free of React and of any language, and its tests check meaning instead of wording. The engine imports only the type of the keys.

### 3. Every entry is a whole sentence

"On the Stage" and "Inside Card" are separate entries, not a prefix. Word order differs between languages, so joined pieces cannot be translated well. A long explanation is a list of whole sentences.

### 4. Names, CSS and lists are placeholders

Entries use `<b>` for names and `<css>` for code. A list of CSS reasons is one placeholder, drawn by a component that joins the parts with `Intl.ListFormat`. Entries never contain other HTML.

### 5. English is part of the app

It ships in the main bundle, so text appears at once. Later languages can load on demand from the same site.

### 6. A made-up language finds missing text

Tests can switch to a language built from the English catalogue, with accented letters and 40% more length. Any plain English on screen was not in the catalogue, and any cut-off text needs more room.

## Risks / Trade-offs

- [The library adds about a third to the compressed size of the empty app] → Accepted. It is loaded once and cached.
- [English in the specs and in the catalogue could drift apart] → The expected results compare the finished sentences with the approved wording.
