# Spec Delta

## MODIFIED Requirements

### Requirement: Scene menu

The introduction strip SHALL offer a "Scene" menu that lists every scene and shows which one is open. No scene SHALL be locked.

#### Scenario: Scenes in the menu

- **WHEN** the user opens the menu
- **THEN** it lists "z-index trap", "Photo and caption", "Banner behind a photo", "Sticky toolbar", "Gallery arrow", "Hidden ribbon", "Date picker in a row", "Fixed video player", "Drawer and alert", "Cut-off menu" and "Modal and menu", in this order

#### Scenario: Phone

- **WHEN** the window is 390px wide
- **THEN** the menu is above the text of the scene, and every scene can be chosen
