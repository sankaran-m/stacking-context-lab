# code-export Specification

## Purpose

Defines how users take their work out of the lab: the CSS of one box, or the whole scene as a web page that behaves the same without the editor.

## Requirements

### Requirement: Copy CSS

A "Copy CSS" button in the CSS view SHALL copy exactly the text shown and confirm with "CSS copied"

#### Scenario: Copy a box

- **WHEN** Card is selected and the user presses "Copy CSS"
- **THEN** the clipboard holds the lines shown, beginning "position: relative;"

### Requirement: Copy the scene as HTML

"Copy HTML" in the top bar SHALL copy one complete HTML page with every box, its label and its drawn size, and confirm with "HTML copied. Save it as an .html file to open it in a browser." The page SHALL need no scripts or external files, and SHALL contain no editor attributes, icons, overlays or generated class names.

#### Scenario: Paste into a file

- **WHEN** the copied text is saved as an `.html` file and opened with no network
- **THEN** all boxes in the scene appear with readable class names such as `blk parent` and `blk child`

#### Scenario: Names with markup

- **WHEN** a box is named `<b>x</b>`
- **THEN** the exported page shows that text literally

### Requirement: Exported page matches the Stage

In the exported page, boxes SHALL have the same sizes, positions and paint order as on the unscrolled Stage at 100% zoom, when the window is as wide as the Stage canvas (at least 1600px). In a narrower window, flex boxes may wrap earlier.

#### Scenario: Compare with the Stage

- **WHEN** a scene with auto-expanded, sticky, flex and transformed parents is exported and opened in a window as wide as the Stage canvas
- **THEN** every box matches the Stage to within 1px, and every overlapping pair has the same box on top

### Requirement: Blocked clipboard

If the browser blocks copying, the system SHALL say so and suggest allowing it.

#### Scenario: Permission denied

- **WHEN** copying fails
- **THEN** the message reads "Your browser blocked copying. Allow clipboard access for this page, then try again."
