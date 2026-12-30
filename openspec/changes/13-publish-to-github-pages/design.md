# Design

## Context

The build already works from any folder, because `01-set-up-project` set relative asset paths and the browser tests run in a sub-folder. The app has no routes, so it needs no redirect or 404 page. Copying to the clipboard needs HTTPS, which GitHub Pages provides.

## Goals / Non-Goals

**Goals:**

- The live site always comes from a commit that passed every check.
- Publishing needs no manual steps after the first setup.

**Non-Goals:**

- A custom domain, preview sites for pull requests, analytics or offline use.

## Decisions

### 1. Publish from the workflow, not from a branch

The workflow uploads the built `dist/` folder straight to Pages, so built files are never committed.

_Alternative:_ a `gh-pages` branch. It would add a second history full of generated files.

### 2. Two jobs: check, then publish

The first job installs with `npm ci`, runs lint, type, unit, browser and expected-results checks, and uploads the build. The second publishes that same build, and runs only if the first succeeds. What was tested is exactly what goes live.

### 3. Least access

Only the publish job gets `pages: write` and `id-token: write`. Everything else is read-only. Actions are pinned to a fixed version, and Node to the version set in `01-set-up-project`.

### 4. One publish at a time

If two pushes arrive close together, a running publish finishes and only the newest waiting one follows.

## Risks / Trade-offs

- [A bad version passes the checks and goes live] → Revert the commit on `main`, which publishes the previous version again.
- [Browser tests make publishing slower] → Accepted, because the live site is what they protect.
- [GitHub Pages caches files for a short time] → Built files have hashed names, so a visitor never gets a mix of old and new files after reloading.
