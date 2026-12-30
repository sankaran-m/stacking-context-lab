# Spec Delta

## Purpose

Defines when the public site is updated and what must be true before a new version goes live.

## ADDED Requirements

### Requirement: Publish from main

A push to `main` SHALL publish the app to GitHub Pages once every check has passed. It SHALL also be possible to start this by hand.

#### Scenario: Successful push

- **WHEN** a commit is pushed to `main` and every check passes
- **THEN** the public site shows that version without any further steps

### Requirement: Failed checks do not publish

If any check or the build fails, nothing SHALL be published and the live site SHALL stay as it was.

#### Scenario: Failing test

- **WHEN** the workflow runs on a commit with a failing test
- **THEN** the publish step is skipped, and the site still shows the last good version

### Requirement: The published site works fully

The public site SHALL behave the same as the tested build at its GitHub Pages address.

#### Scenario: Main path on the live site

- **WHEN** a visitor opens the public address, applies a fix to Modal, copies the scene as HTML and reloads
- **THEN** no request fails, the HTML is on the clipboard, and the changed scene is restored
