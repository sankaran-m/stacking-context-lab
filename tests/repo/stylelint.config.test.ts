import stylelint from 'stylelint'
import { describe, expect, it } from 'vitest'

async function lintStyle(file: string, code: string) {
  const { results } = await stylelint.lint({ code, codeFilename: file })
  return results.flatMap((result) => result.warnings)
}

/** The warnings of the project's own rules, without those of the shared preset. */
async function lintGuardrails(file: string, code: string) {
  const guardrails = [
    'color-named',
    'color-no-hex',
    'declaration-property-value-disallowed-list',
    'function-disallowed-list',
    'property-disallowed-list',
  ]
  const warnings = await lintStyle(file, code)
  return warnings.filter(({ rule }) => guardrails.includes(rule))
}

describe('Stylelint', () => {
  describe('Demo boxes and their ancestors', () => {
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
      const warnings = await lintGuardrails(
        'src/stage/DemoBox.module.scss',
        `.box { ${declaration}; }`,
      )
      expect(warnings).toHaveLength(1)
      expect(warnings[0]?.text).toContain(declaration.split(':')[0])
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
    ])(
      'leaves %s alone, because it never contains a demo box',
      async (file) => {
        expect(await lintStyle(file, '.a { opacity: 0.5; }')).toEqual([])
      },
    )

    it('accepts an exception only with a reason', async () => {
      const exception = (reason: string) =>
        `.stage {\n  // stylelint-disable-next-line property-disallowed-list${reason}\n  isolation: isolate;\n}`
      const file = 'src/stage/Stage.module.scss'
      expect(await lintStyle(file, exception(''))).toHaveLength(1)
      expect(await lintStyle(file, exception(' -- approved'))).toEqual([])
    })
  })

  describe('Colors', () => {
    it.each([
      'color: #0070f3',
      'color: red',
      'color: oklch(50% 0.2 250)',
      'background: rgb(0 0 0 / 50%)',
      'border: 1px solid light-dark(var(--a), var(--b))',
    ])('blocks %s', async (declaration) => {
      const file = 'src/ui/Example.module.scss'
      expect(await lintGuardrails(file, `.a { ${declaration}; }`)).toHaveLength(
        1,
      )
    })

    it('allows tokens and plain keywords', async () => {
      const code =
        '.a { color: var(--foreground); background: transparent; border: 1px solid currentcolor; }'
      expect(await lintStyle('src/ui/Example.module.scss', code)).toEqual([])
    })

    it('allows colors where the tokens are defined', async () => {
      const code = ':root { --a: oklch(50% 0.2 250); }'
      expect(await lintStyle('src/styles/_tokens.scss', code)).toEqual([])
    })
  })

  describe('Class names', () => {
    const file = 'src/ui/Button/Button.module.scss'

    it('allows camelCase', async () => {
      expect(
        await lintStyle(file, '.hiddenPanels { color: inherit; }'),
      ).toEqual([])
    })

    it.each(['hidden-panels', 'HiddenPanels'])('blocks %s', async (name) => {
      expect(
        await lintStyle(file, `.${name} { color: inherit; }`),
      ).toHaveLength(1)
    })
  })
})
