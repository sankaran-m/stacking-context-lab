# Design

## Context

`02-add-paint-order` already records the reasons and the path for each box. This change turns them into sentences.

## Goals / Non-Goals

**Goals:**

- A fix that is offered always works.
- Explanations always agree with the browser, because both use the tested paint order.

**Non-Goals:**

- Choosing between scenes. The text comes from the scene itself, so more scenes can be added later.

## Decisions

### 1. Explanations are data

The engine returns a list of messages, one for each sentence. Unit tests check the messages, and the expected results check the finished English text.

### 2. Fixes are tried on a copy

Each candidate is applied to a copy of the scene, and kept only if the paint order then changes as intended.

_Alternative:_ rules for when each fix works. They would repeat the paint-order rules and could disagree with them.

### 3. One calculation feeds the panel and the Stage

The list of covering boxes drives both the text and the hatching, so they cannot disagree.

### 4. An explanation belongs to one measurement

The Stage stores the scene together with the positions that the browser gave it. The explanation always uses this pair, so it never mixes a new scene with old positions.

### 5. Announcements wait for the end of a gesture

Explanations update during a drag, but screen readers hear one sentence when it ends.

## Risks / Trade-offs

- [Wording is spread over many cases] → Each case has a scenario with its exact sentence.
