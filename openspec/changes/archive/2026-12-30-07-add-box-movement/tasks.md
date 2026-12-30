# Tasks

## 1. Maths

- [x] 1.1 Write move limits from a snapshot; verify unit tests cover canvas, frame and contained children
- [x] 1.2 Write growth on all four sides, and giving it back; verify unit tests cover each kind of parent
- [x] 1.3 Write resizing with snapping, proportions and limits; verify unit tests cover each resize scenario

## 2. On the Stage

- [x] 2.1 Build `probe` and `commit`; verify a command reads correct rectangles twice within one action
- [x] 2.2 Draw parent growth with its animation; verify every `parent-auto-expansion` scenario, including reduced motion
- [x] 2.3 Add selection and its outline; verify it follows fixed and scrolling boxes
- [x] 2.4 Add dragging, arrow keys and the static-box message; verify each scenario
- [x] 2.5 Add handles, resizing and the size label; verify each scenario

## 3. Checks

- [x] 3.1 Run the integrity check during selecting, dragging, resizing and growing; verify no stacking context is added
- [x] 3.2 Run the 120 `move` and 96 `resize` expected cases, and the 61 scene cases with their stored sizes; verify every one matches
- [x] 3.3 Drag a child in a 40-box scene in the production build; verify the median update takes at most 8 ms
