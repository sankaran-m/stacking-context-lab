# app-shell Specification

## Purpose

Defines the frame around the lab: the panel layout on wide and narrow screens, shortcut rules, help, messages, colour theme and motion.

## Requirements

### Requirement: Wide layout

Above 960px, the app SHALL fill the window without page scrolling, with a top bar, Layers on the left, the Stage in the centre, and Properties above Explanation on the right. At 1240px or less, the left panel SHALL narrow and labelled buttons SHALL show icons only.

#### Scenario: Desktop

- **WHEN** the window is 1440 × 900
- **THEN** Layers, Stage, Properties and Explanation are all visible, and the page itself does not scroll

### Requirement: Narrow layout

At 960px or less, the Stage SHALL sit above one panel chosen with three tabs: Layers, Properties and Explain. Explain SHALL be chosen at first.

#### Scenario: Tablet width

- **WHEN** the window is 800px wide and the user chooses Properties
- **THEN** only the Properties panel is shown below the Stage

### Requirement: Hiding panels

In the wide layout, a button and Ctrl+\ SHALL hide and show both side panels. The narrow layout SHALL ignore this setting, and SHALL hide the button and the inspector's drag edge.

#### Scenario: Hidden panels in a narrow window

- **WHEN** the user hides the panels at 1440px and narrows the window to 800px
- **THEN** the Layers, Properties and Explain tabs each show their panel

### Requirement: Resizing the inspector

The right panel's edge SHALL be draggable between 260px and the smaller of 520px and 40% of the window. With keyboard focus, Left and Right SHALL change it by 20px, and Home and End SHALL choose the limits. Double-clicking SHALL restore 316px.

#### Scenario: Keyboard

- **WHEN** the window is 1440px wide, the edge has focus, and the user presses Left, Home and End
- **THEN** the width is 336, then 260, then 520, and the reported slider value matches

### Requirement: Modifier shortcuts

Shortcuts that use Ctrl, or Cmd on a Mac, SHALL work wherever focus is in the app, including in text fields, and SHALL replace the browser's own action.

#### Scenario: Focus on a button

- **WHEN** focus is on the help button and the user presses Ctrl+\
- **THEN** the side panels are hidden

### Requirement: Single-key shortcuts

Single-key shortcuts SHALL work only while the Stage area or the layer tree has focus and no text field is active. The exception is `?`, which SHALL open help from anywhere except a text field.

#### Scenario: Help from the top bar

- **WHEN** focus is on a top bar button and the user presses `?`
- **THEN** help opens

### Requirement: Shortcut help

Help SHALL list every available shortcut in a modal dialog, showing ⌘ in place of Ctrl on a Mac. It SHALL close with Escape, its close button or a click outside. Other shortcuts SHALL be ignored while it is open.

#### Scenario: Open and close

- **WHEN** the user presses `?`, then Ctrl+\, then clicks outside the dialog
- **THEN** help opens, the panels stay visible, and help closes

### Requirement: Messages

The app SHALL show one short message at a time near the bottom, with an optional action and a dismiss button. It SHALL disappear after 6 seconds and be read by screen readers.

#### Scenario: Message times out

- **WHEN** a message is shown and nothing else happens for 6 seconds
- **THEN** the message disappears without running its action

#### Scenario: A second message

- **WHEN** another message is shown before the first one disappears
- **THEN** it replaces the first and stays for its own 6 seconds

### Requirement: App interface stays above demo boxes

Everything that belongs to the app interface, including messages and dialogs, SHALL always paint above demo boxes, whatever their `z-index`.

#### Scenario: Largest z-index

- **WHEN** a box with `z-index: 2147483647` is under a message
- **THEN** the message is fully visible and its buttons can be clicked

### Requirement: Colour theme

The interface SHALL follow the system's light or dark setting. Demo boxes SHALL keep their own colours in both.

#### Scenario: Dark system

- **WHEN** the system is set to dark
- **THEN** panels and canvas are dark, and Header is still light blue

### Requirement: Reduced motion

When the system asks for reduced motion, no interface or Stage transition SHALL run and scrolling to a box SHALL be immediate.

#### Scenario: Tooltip without motion

- **WHEN** reduced motion is on and a button receives keyboard focus
- **THEN** its tooltip appears without fading

### Requirement: Tooltips and touch

Icon buttons SHALL show a tooltip with their name and shortcut on hover and keyboard focus, on devices that can hover. On touch devices, buttons, fields and rows SHALL be 40px tall, and top bar buttons 34px at 480px or less.

#### Scenario: Keyboard focus

- **WHEN** the hide panels button receives keyboard focus on a desktop
- **THEN** a tooltip reads "Hide panels Ctrl \"

### Requirement: Room for longer text

The layout SHALL leave room for languages that need more space. Text that is 40% longer than English SHALL wrap or shorten with an ellipsis, and SHALL NOT overlap or push controls out of view.

#### Scenario: Test language on a phone

- **WHEN** the made-up test language is shown at 390px wide
- **THEN** every button can be reached and no texts overlap

### Requirement: Runs entirely in the browser

The app SHALL need no backend and SHALL make no requests to other servers, including for fonts.

#### Scenario: Network check

- **WHEN** the built app is loaded and used
- **THEN** every request goes to the server that delivered the app

#### Scenario: Served from a sub-folder

- **WHEN** the built app is served from `/stacking-context-lab/` instead of the root of a site
- **THEN** it loads fully, including styles and fonts, with no failed requests

### Requirement: Failure screen

If the app stops working, it SHALL show a screen that says so, with the buttons "Reload the page" and "Start over". Reloading SHALL keep the saved scene. Starting over SHALL delete it and open the starting scene.

#### Scenario: Saved scene that breaks the app

- **WHEN** the app fails each time it opens the saved scene, and the user presses "Start over"
- **THEN** the lab opens with the starting scene
