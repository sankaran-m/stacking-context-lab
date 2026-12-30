import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { boxColors } from '../engine/scene.ts'

const read = (file: string) => readFileSync(`src/${file}`, 'utf8')

describe('Box colors', () => {
  it('has the same names in styles and scripts', () => {
    const [, list = ''] =
      /\$box-colors:([^;]*);/.exec(read('styles/_box-colors.scss')) ?? []
    const names = [...list.matchAll(/'(\w+)'/g)].map(([, name]) => name)
    expect(names).toEqual(boxColors)
  })

  it.each([
    'stage/DemoBox.module.scss',
    'ui/ColorChoice/ColorChoice.module.scss',
  ])('uses the shared list in %s', (file) => {
    expect(read(file)).toContain('@each $color in $box-colors')
  })

  it.each(boxColors)('has every token for %s', (color) => {
    const tokens = read('styles/_tokens.scss')
    for (const part of ['soft', 'solid', 'border']) {
      expect(tokens).toContain(`--box-${color}-${part}:`)
    }
  })
})
