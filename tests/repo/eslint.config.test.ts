import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

const eslint = new ESLint()

/** Lints code as if it were in this file. The rules that use types need a file that exists. */
async function lintScript(file: string, code: string) {
  const results = await eslint.lintText(code, { filePath: file })
  return results.flatMap((result) => result.messages.map((m) => m.ruleId))
}

// The first test loads the types of the whole project, which is slow on a busy computer.
describe('ESLint', { timeout: 30_000 }, () => {
  describe('Engine', () => {
    it.each([
      "import '../state/store.ts'",
      "import '../ui/Icon.tsx'",
      "import '../../src/stage/Stage.tsx'",
      "import 'react'",
      "import 'react-dom/client'",
    ])('blocks %s', async (code) => {
      expect(await lintScript('src/engine/move.ts', `${code}\n`)).toEqual([
        '@typescript-eslint/no-restricted-imports',
      ])
    })

    it('allows only the types of messages', async () => {
      const type = "import type { Message } from '../i18n/message.ts'\n"
      const code = "import { i18n } from '../i18n/i18n.ts'\n"
      const file = 'src/engine/move.ts'
      expect(
        await lintScript(file, `${type}export type M = Message\n`),
      ).toEqual([])
      expect(await lintScript(file, `${code}export const i = i18n\n`)).toEqual([
        '@typescript-eslint/no-restricted-imports',
      ])
    })

    it('blocks the DOM', async () => {
      const code = 'export const title = () => document.title\n'
      expect(await lintScript('src/engine/move.ts', code)).toEqual([
        'no-restricted-globals',
      ])
    })

    it('allows engine files and Vitest', async () => {
      const code = "import 'vitest'\nimport './paint-order.ts'\n"
      expect(await lintScript('src/engine/move.test.ts', code)).toEqual([])
    })

    it('leaves other layers alone', async () => {
      const code = "import 'react'\nimport '../engine/rules.ts'\n"
      expect(await lintScript('src/state/store.ts', code)).toEqual([])
    })
  })

  describe('Texts', () => {
    const lintJsx = (jsx: string) =>
      lintScript(
        'src/ui/Icon/Icon.tsx',
        `export function Example({ on, text }: Props) {\n  return ${jsx}\n}\ninterface Props {\n  on: boolean\n  text: (key: string) => string\n}\n`,
      )

    it.each([
      '<p>Nothing selected</p>',
      '<p>{"Nothing selected"}</p>',
      '<p>{`Level ${text("a")}`}</p>',
      '<p>{on ? "Show less" : text("a")}</p>',
      '<p>{on && "Solved"}</p>',
      '<button aria-label="Close" />',
      '<button aria-label={"Close"} />',
      '<button aria-label={on ? "Hide" : text("a")} />',
      '<button title={`Add to ${text("a")}`} />',
      '<input placeholder="auto" />',
    ])('blocks %s', async (jsx) => {
      const rules = await lintJsx(jsx)
      expect(rules).toContain('no-restricted-syntax')
    })

    it.each([
      '<p>{text("shell.undo")}</p>',
      '<p className="note">{on ? text("a") : text("b")}</p>',
      '<button aria-label={text("shell.close")} type="button" />',
      '<p>{text("a")} × {text("b")}</p>',
    ])('allows %s', async (jsx) => {
      expect(await lintJsx(jsx)).not.toContain('no-restricted-syntax')
    })
  })

  describe('Test helpers', () => {
    const restricted = '@typescript-eslint/no-restricted-imports'

    it.each([
      ['src/shell/TopBar.tsx', '../test/render-app.tsx'],
      ['src/state/store.ts', '../../tests/helpers/build-scene.ts'],
      ['src/engine/move.ts', '../../tests/helpers/build-scene.ts'],
      ['src/stage/Stage.tsx', '../../e2e/helpers/stage-page.ts'],
      ['e2e/stage.spec.ts', '../src/test/render-app.tsx'],
      ['e2e/stage.spec.ts', '../src/stage/__tests__/find-contexts.ts'],
      ['src/shell/TopBar.test.tsx', '../stage/__tests__/find-contexts.ts'],
      ['tests/helpers/build-scene.ts', '../../src/state/store.ts'],
      ['tests/helpers/build-scene.ts', 'react'],
      ['tests/helpers/build-scene.ts', 'vitest'],
    ])('blocks %s from importing %s', async (file, path) => {
      expect(await lintScript(file, `import '${path}'\n`)).toContain(restricted)
    })

    it.each([
      ['src/shell/TopBar.test.tsx', '../test/render-app.tsx'],
      ['src/engine/move.test.ts', '../../tests/helpers/build-scene.ts'],
      ['e2e/stage.spec.ts', '../tests/helpers/build-scene.ts'],
      ['e2e/stage.spec.ts', './helpers/stage-page.ts'],
      ['tests/helpers/build-scene.ts', '../../src/engine/scene.ts'],
    ])('allows %s to import %s', async (file, path) => {
      const rules = await lintScript(file, `import '${path}'\n`)
      expect(rules).not.toContain(restricted)
    })
  })

  describe('Structure of tests', () => {
    const unitTest = 'src/engine/move.test.ts'
    const browserTest = 'e2e/stage.spec.ts'
    const inVitest = (code: string) =>
      lintScript(
        unitTest,
        `import { describe, expect, it } from 'vitest'\n${code}\nexport { describe }\n`,
      )
    const inPlaywright = (code: string) =>
      lintScript(
        browserTest,
        `import { expect, test } from '@playwright/test'\n\n${code}\n`,
      )

    it('requires a describe around every Vitest test', async () => {
      const test = "it('works', () => { expect(1).toBe(1) })"
      expect(await inVitest(test)).toContain(
        'vitest/require-top-level-describe',
      )
      expect(await inVitest(`describe('Example', () => { ${test} })`)).toEqual(
        [],
      )
    })

    it('requires a describe around every Playwright test', async () => {
      const example = "test('works', () => { expect(1).toBe(1) })"
      const rule = 'playwright/require-top-level-describe'
      expect(await inPlaywright(example)).toContain(rule)
      expect(
        await inPlaywright(`test.describe('Example', () => { ${example} })`),
      ).toEqual([])
    })

    it.each([
      'the edge of the canvas',
      'should stop at the edge',
      'Stops there',
    ])('blocks the title "%s"', async (title) => {
      const body = `('${title}', () => { expect(1).toBe(1) })`
      expect(
        await inVitest(`describe('Example', () => { it${body} })`),
      ).toContain('vitest/valid-title')
      expect(
        await inPlaywright(`test.describe('Example', () => { test${body} })`),
      ).toContain('playwright/valid-title')
    })

    it('blocks the name of a group that starts with "the"', async () => {
      const body = "it('works', () => { expect(1).toBe(1) })"
      expect(
        await inVitest(`describe('the Stage', () => { ${body} })`),
      ).toContain('vitest/valid-title')
    })

    it.each(['it.only', 'it.skip'])('blocks %s', async (name) => {
      const body = `${name}('works', () => { expect(1).toBe(1) })`
      const rules = await inVitest(`describe('Example', () => { ${body} })`)
      expect(rules.join()).toMatch(/no-(focused|disabled)-tests/)
    })
  })

  describe('App code', () => {
    it('blocks non-null assertions, except in tests', async () => {
      const code = 'export const first = (list: string[]) => list[0]!\n'
      const rule = '@typescript-eslint/no-non-null-assertion'
      expect(await lintScript('src/engine/move.ts', code)).toEqual([rule])
      expect(await lintScript('src/engine/move.test.ts', code)).toEqual([])
    })

    it.each(['innerWidth', "matchMedia('(pointer: coarse)')"])(
      'requires window in front of %s',
      async (code) => {
        const file = 'src/shell/TopBar.tsx'
        const rule = 'no-restricted-globals'
        const line = (value: string) => `export const read = () => ${value}\n`
        expect(await lintScript(file, line(code))).toContain(rule)
        expect(await lintScript(file, line(`window.${code}`))).not.toContain(
          rule,
        )
      },
    )
  })
})
