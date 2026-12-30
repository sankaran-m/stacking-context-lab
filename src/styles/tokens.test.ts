import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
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

/** The contrast between two OKLCH colors, as defined by WCAG. */
function contrast(a: string, b: string) {
  const [lighter = 0, darker = 0] = [luminance(a), luminance(b)].sort(
    (x, y) => y - x,
  )
  return (lighter + 0.05) / (darker + 0.05)
}

function luminance(value: string) {
  const [percent = 0, chroma = 0, hue = 0] = (value.match(/[\d.]+/g) ?? []).map(
    Number,
  )
  const lightness = percent / 100
  const a = chroma * Math.cos((hue * Math.PI) / 180)
  const b = chroma * Math.sin((hue * Math.PI) / 180)
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  // Ordinary screens cut off what they cannot show.
  const clip = (channel: number) => Math.min(1, Math.max(0, channel))
  const red = clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)
  const green = clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)
  const blue = clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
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

describe('contrast', () => {
  it('is measured as WCAG defines it', () => {
    const black = 'oklch(0% 0 0)'
    const white = 'oklch(100% 0 0)'
    expect(contrast(black, white)).toBeCloseTo(21, 1)
    expect(contrast(white, white)).toBe(1)
  })

  it('is at least 4.5:1 for text', () => {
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

  it('is at least 3:1 for the focus ring and checkbox edges', () => {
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
})

it('the theme has the colors of the visual design', () => {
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
