# Tasks

## 1. Scene and rules

- [x] 1.1 Build the store with scene, view and session state; verify a component re-renders only when its selected value changes
- [x] 1.2 Write the starting scene and id generation; verify it matches the "First visit" scenario
- [x] 1.3 Write containing-block and pinned-box rules; verify unit tests cover each position with plain, transform and filter parents
- [x] 1.4 Write `boxStyle()`; verify unit tests cover each position, and each option on and off

## 2. Rendering

- [x] 2.1 Render the shell, frame, scroller, canvas, Stage, boxes and spacers; verify structure, computed styles, and fixed, absolute and sticky scenarios
- [x] 2.2 Add labels and accessible names; verify their scenarios
- [x] 2.3 Add the geometry pass and wheel forwarding; verify stored rectangles match the browser, and the wheel scenario

## 3. Integrity

- [x] 3.1 Build the test-only scene loader; verify it is absent from the production build
- [x] 3.2 Build the browser integrity check; verify it passes, and fails when `will-change` is added to a box
- [x] 3.3 Add the random-scene test; verify at least 1,000 scenes with no mismatches
- [x] 3.4 Run the 61 expected scene cases on the Stage, with each parent at its drawn size; verify every position is within 1px
