import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

const eslint = new ESLint()

/** Lints code as if it were in this file. The rules that use types need a file that exists. */
async function lintScript(file: string, code: string) {
  const results = await eslint.lintText(code, { filePath: file })
  return results.flatMap((result) => result.messages.map((m) => m.ruleId))
}

describe('ESLint keeps the engine independent', () => {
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
    expect(await lintScript(file, `${type}export type M = Message\n`)).toEqual(
      [],
    )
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

describe('ESLint keeps text in the catalogue', () => {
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
