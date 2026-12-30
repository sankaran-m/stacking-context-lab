# Tasks

## 1. Catalogue

- [x] 1.1 Add i18next, the English catalogue from `openspec/design/wording.md` and typed keys; verify a misspelled key fails `npm run build`
- [x] 1.2 Define messages for the engine; verify the engine still imports no package
- [x] 1.3 Build the rich text component; verify names with markup, CSS in code and lists of reasons
- [x] 1.4 Add plurals, lists and the page language; verify their scenarios and the fallback to English

## 2. Checks

- [x] 2.1 Add the lint rule for text in components; verify it fails for visible text and for an `aria-label`
- [x] 2.2 Add the made-up test language and a browser check for text outside the catalogue; verify it fails when one text is written directly
- [x] 2.3 Add a check that every entry is used and every `wording.md` text has an entry; verify it fails when one is removed
