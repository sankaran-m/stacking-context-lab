# Tasks

## 1. Zoom

- [ ] 1.1 Add steps, fit, wheel zoom and shortcuts; verify each scenario, including refit when the window changes
- [ ] 1.2 Correct dragging, resizing, outlines and handles for zoom; verify a 50px drag at 125% moves a box by 40
- [ ] 1.3 Save zoom and return to fit on reset; verify both
- [ ] 1.4 Run the integrity and random-scene checks at 125%; verify they pass

## 2. Views

- [ ] 2.1 Add stacking-context outlines; verify the four outlines, `O`, and the saved choice
- [ ] 2.2 Build the 3D view with orbiting and selecting; verify sheet order, labels, angles and reduced motion
- [ ] 2.3 Add the view controls to the toolbar; verify disabled states in 3D and hidden buttons at 480px

## 3. Checks

- [ ] 3.1 Verify every shortcut listed in help works
- [ ] 3.2 Compare the 3D view and outlines with the `view-3d` and `outlines` screens; verify the layout matches, then replace both with `npm run screens`
