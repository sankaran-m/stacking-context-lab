import { ESLint } from 'eslint'
import stylelint from 'stylelint'
import { describe, expect, it } from 'vitest'

async function lintStyle(file: string, code: string) {
  const { results } = await stylelint.lint({ code, codeFilename: file })
  return results.flatMap((result) => result.warnings.map((w) => w.text))
}

describe('Stylelint guards demo boxes and their ancestors', () => {
  const blocked = [
    'opacity: 0.5',
    'transform: none',
    'translate: 1px',
    'rotate: 1deg',
    'scale: 2',
    'filter: none',
    'backdrop-filter: none',
    '-webkit-backdrop-filter: none',
    'backface-visibility: hidden',
    'transform-style: preserve-3d',
    'perspective: 1px',
    'isolation: isolate',
    'contain: paint',
    'container: stage / size',
    'container-type: size',
    'content-visibility: auto',
    'will-change: top',
    'mix-blend-mode: multiply',
    'clip-path: inset(0)',
    'mask: none',
    'mask-image: none',
    '-webkit-mask-image: none',
    'offset-path: none',
    'view-transition-name: box',
    'z-index: 1',
    'animation: fade 1s',
    'animation-name: fade',
    'position: fixed',
    'position: sticky',
  ]

  it.each(blocked)('blocks %s', async (declaration) => {
    const warnings = await lintStyle(
      'src/stage/DemoBox.module.scss',
      `.box { ${declaration}; }`,
    )
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain(declaration.split(':')[0])
  })

  it('allows harmless properties', async () => {
    const code = '.box { position: absolute; transition: width 0.2s; }'
    expect(await lintStyle('src/stage/DemoBox.module.scss', code)).toEqual([])
  })

  it.each([
    'src/index.scss',
    'src/App.module.scss',
    'src/styles/_reset.scss',
    'src/shell/AppShell.module.scss',
    'src/new-folder/New.module.scss',
  ])('checks %s', async (file) => {
    expect(await lintStyle(file, '.a { opacity: 0.5; }')).toHaveLength(1)
  })

  it.each([
    'src/panels/Tree.module.scss',
    'src/shell/Toast.module.scss',
    'src/stage/scene3d/Scene3d.module.scss',
  ])('leaves %s alone, because it never contains a demo box', async (file) => {
    expect(await lintStyle(file, '.a { opacity: 0.5; }')).toEqual([])
  })

  it('accepts an exception only with a reason', async () => {
    const exception = (reason: string) =>
      `.stage {\n  // stylelint-disable-next-line property-disallowed-list${reason}\n  isolation: isolate;\n}`
    const file = 'src/stage/Stage.module.scss'
    expect(await lintStyle(file, exception(''))).toHaveLength(1)
    expect(await lintStyle(file, exception(' -- approved'))).toEqual([])
  })
})

const eslint = new ESLint()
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
    expect(await lintScript('src/engine/rules.ts', `${code}\n`)).toEqual([
      '@typescript-eslint/no-restricted-imports',
    ])
  })

  it('allows only the types of messages', async () => {
    const type = "import type { Message } from '../i18n/message.ts'\n"
    const code = "import { i18n } from '../i18n/i18n.ts'\n"
    const file = 'src/engine/rules.ts'
    expect(await lintScript(file, `${type}export type M = Message\n`)).toEqual(
      [],
    )
    expect(await lintScript(file, `${code}export const i = i18n\n`)).toEqual([
      '@typescript-eslint/no-restricted-imports',
    ])
  })

  it('blocks the DOM', async () => {
    const code = 'export const title = () => document.title\n'
    expect(await lintScript('src/engine/rules.ts', code)).toEqual([
      'no-restricted-globals',
    ])
  })

  it('allows engine files and Vitest', async () => {
    const code = "import 'vitest'\nimport './paint-order.ts'\n"
    expect(await lintScript('src/engine/rules.test.ts', code)).toEqual([])
  })

  it('leaves other layers alone', async () => {
    const code = "import 'react'\nimport '../engine/rules.ts'\n"
    expect(await lintScript('src/state/store.ts', code)).toEqual([])
  })
})

describe('ESLint keeps text in the catalogue', () => {
  const lintJsx = (jsx: string) =>
    lintScript(
      'src/ui/Example.tsx',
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
