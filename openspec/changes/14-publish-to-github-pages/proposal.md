# Proposal

## Why

The lab is most useful as a link that people can open and share. GitHub Pages can host it for free, because the app is static and needs no server.

## What Changes

- Add a GitHub Actions workflow that runs every check, builds the app, and publishes it to GitHub Pages.
- Publish after each push to `main`, or when started by hand. A failed check leaves the live site as it was.
- Add the site address and publishing steps to the README.

**Depends on:** `13-add-export`.

**Needs from the repository owner:** a GitHub repository with this project on `main`, and **Settings → Pages → Source** set to **GitHub Actions**. The site is public. On GitHub's free plan, the repository must be public too.

## Capabilities

### New Capabilities

- `site-publishing`: when the site is published, and what must be true first.

### Modified Capabilities

None.

## Impact

- **Code:** one workflow file under `.github/workflows/`, and the README. No app code changes.
- **Dependencies:** none in the app. The workflow uses GitHub's official actions.
- **Access:** the workflow can publish Pages and read the repository, and nothing else. It needs no secrets.
