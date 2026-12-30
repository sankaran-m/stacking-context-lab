# Tasks

## 1. Layout

- [ ] 1.1 Build the top bar from the shared controls; verify tooltip and touch-size scenarios
- [ ] 1.2 Build the wide and narrow layouts with tabs; verify the layout at 1440, 1100, 800 and 390px
- [ ] 1.3 Add hiding panels; verify the narrow layout still shows every panel
- [ ] 1.4 Add the inspector edge; verify pointer, keyboard, double-click and reported values

## 2. Interaction

- [ ] 2.1 Build shortcut registration and focus rules; verify both shortcut scenarios
- [ ] 2.2 Build the help dialog; verify its content, each way of closing it, and that shortcuts are ignored while it is open
- [ ] 2.3 Build messages; verify timing, replacement, dismissal, and that a box with the largest `z-index` cannot cover one

## 3. Environment

- [ ] 3.1 Add themes and reduced motion; verify both scenarios
- [ ] 3.2 Verify in the production build that every request goes to the app's own server
- [ ] 3.3 Run the integrity check in every layout, and compare the layout of the shell with `openspec/design/screens/`; verify both
