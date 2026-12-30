import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contrast } from '../../tests/helpers/contrast.ts'
import { boxColors } from '../engine/scene.ts'

type Theme = 'light' | 'dark'
type Token = Record<Theme, string>

const color = String.raw`oklch\([^)]*\)`

/** Every color in the theme, with its value in both themes. */
function readTokens(): Map<string, Token> {
  const source = readFileSync('src/styles/_tokens.scss', 'utf8')
  const pattern = new RegExp(
    String.raw`--([\w-]+):\s*(?:light-dark\(\s*(${color}),\s*(${color})\s*\)|(${color}));`,
    'g',
  )
  return new Map(
    [...source.matchAll(pattern)].map(([, name = '', light, dark, both]) => [
      name,
      { light: light ?? both ?? '', dark: dark ?? both ?? '' },
    ]),
  )
}

const tokens = readTokens()

function get(name: string, theme: Theme) {
  const token = tokens.get(name)
  if (!token) throw new Error(`No color named ${name}`)
  return token[theme]
}

function lowContrast(pairs: [front: string, back: string][], minimum: number) {
  return pairs.flatMap(([front, back]) =>
    (['light', 'dark'] as const).flatMap((theme) => {
      const ratio = contrast(get(front, theme), get(back, theme))
      return ratio >= minimum
        ? []
        : [`${front} on ${back} in ${theme}: ${ratio.toFixed(2)}`]
    }),
  )
}

describe('Theme colors', () => {
  it('gives text a contrast of at least 4.5:1', () => {
    expect(
      lowContrast(
        [
          ['foreground', 'background'],
          ['foreground', 'muted'],
          ['foreground', 'canvas'],
          ['foreground', 'covered-soft'],
          ['foreground', 'passed-soft'],
          ['foreground', 'selection-soft'],
          ['popover-foreground', 'popover'],
          ['primary-foreground', 'primary'],
          ['accent-foreground', 'accent'],
          ['muted-foreground', 'background'],
          ['muted-foreground', 'muted'],
          ['muted-foreground', 'canvas'],
          ['muted-foreground', 'accent'],
          ['muted-foreground', 'popover'],
          ['muted-foreground', 'selection-soft'],
          ['destructive', 'destructive-soft'],
          ['selection-foreground', 'background'],
          ['selection-foreground', 'selection-soft'],
          ['context', 'background'],
          ['context', 'context-soft'],
          ['covered', 'background'],
          ['covered', 'covered-soft'],
          ['passed', 'passed-soft'],
          ['ignored', 'muted'],
          ['ignored', 'ignored-soft'],
          ['on-label', 'selection'],
          ['on-label', 'context-label'],
          ['on-label', 'viewport-label'],
          ['on-label', 'covered-line'],
          ['message-foreground', 'message'],
          ['message-link', 'message'],
          ...boxColors.flatMap((color): [string, string][] => [
            ['box-ink', `box-${color}-soft`],
            ['box-ink', `box-${color}-solid`],
          ]),
        ],
        4.5,
      ),
    ).toEqual([])
  })

  it('gives the focus ring and checkbox edges a contrast of at least 3:1', () => {
    expect(
      lowContrast(
        [
          ['ring', 'background'],
          ['ring', 'canvas'],
          ['ring', 'muted'],
          ['ring', 'popover'],
          ['input', 'background'],
          ['input', 'muted'],
        ],
        3,
      ),
    ).toEqual([])
  })

  it('matches the visual design', () => {
    const design = readFileSync('openspec/design/visual-design.md', 'utf8')
    const rows = design.matchAll(
      /^\| `--([\w-]+)`\s*\|[^|]*\| `(.*?)`\s*\| `(.*?)`\s*\|/gm,
    )
    const boxRows = design.matchAll(
      /^\| (\w+)\s*\| `(oklch.*?)`\s*\| `(oklch.*?)`\s*\| `(oklch.*?)`\s*\|/gm,
    )
    const expected = new Map([
      ...[...rows].map(
        ([, name = '', light, dark]) => [name, { light, dark }] as const,
      ),
      ...[...boxRows].flatMap(([, name, soft, solid, border]) =>
        Object.entries({ soft, solid, border }).map(
          ([part, value]) =>
            [`box-${name}-${part}`, { light: value, dark: value }] as const,
        ),
      ),
    ])
    expect(expected.size).toBe(28 + 7 * 3)
    for (const [name, value] of expected) {
      expect(tokens.get(name), name).toEqual(value)
    }
  })
})
