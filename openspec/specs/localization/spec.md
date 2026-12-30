# localization Specification

## Purpose

Defines where the app's text comes from, what is never translated, and how the app follows the rules of each language.

## Requirements

### Requirement: One catalogue

Every text the app shows or gives to screen readers SHALL come from the catalogue of the current language. Text written directly in a component SHALL fail the lint check.

#### Scenario: Test language

- **WHEN** the app runs in the made-up test language
- **THEN** every visible text and every accessible name is changed, except for what is never translated

#### Scenario: Text in a component

- **WHEN** a developer writes a visible text or an `aria-label` directly in a component
- **THEN** the lint check fails and names the line

### Requirement: Never translated

CSS properties and values, names given to boxes, and the app title SHALL look the same in every language.

#### Scenario: Name and CSS in a sentence

- **WHEN** a sentence about the box "Card" and `z-index: 1` is shown in the test language
- **THEN** "Card" and `z-index: 1` are unchanged

### Requirement: Names are shown as typed

A box name SHALL always be shown as plain text, even when it looks like markup or a placeholder.

#### Scenario: Name with markup

- **WHEN** a box is named `<b>x</b> {{name}}` and appears in a sentence
- **THEN** the sentence shows exactly that text, in bold like any other name

### Requirement: Plurals and lists

Plurals and lists SHALL follow the rules of the current language.

#### Scenario: Plurals in English

- **WHEN** one box, and then two boxes, are positioned from Card
- **THEN** the texts read "K is now positioned from Card" and "K and L are now positioned from Card"

#### Scenario: Lists

- **WHEN** the names A, B and C are listed in English and in German
- **THEN** they read "A, B, and C" and "A, B und C"

### Requirement: Language of the page

The page SHALL declare its current language. A text that is missing in a language SHALL be shown in English.

#### Scenario: Missing text

- **WHEN** a test language lacks one text
- **THEN** that text appears in English and everything else in the test language
