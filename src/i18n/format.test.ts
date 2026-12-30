import { describe, expect, it } from 'vitest'
import { listParts, toPlainText } from './format.ts'
import { i18n } from './i18n.ts'

const join = (language: string, items: string[]) =>
  listParts(language, items)
    .map(({ value }) => value)
    .join('')

describe('listParts', () => {
  it('joins a list by the rules of the language', () => {
    expect(join('en', ['A', 'B', 'C'])).toBe('A, B, and C')
    expect(join('de', ['A', 'B', 'C'])).toBe('A, B und C')
  })
})

describe('toPlainText', () => {
  it('leaves out the tags', () => {
    expect(
      toPlainText(i18n, {
        key: 'fix.setLevel',
        values: { name: 'Card', level: 2 },
      }),
    ).toBe('Set Card to z-index: 2')
  })

  it.each([
    [['K'], 'K is now positioned from Card'],
    [['K', 'L'], 'K and L are now positioned from Card'],
  ])('chooses the plural for %s', (list, expected) => {
    const values = { parent: 'Card' }
    expect(
      toPlainText(i18n, { key: 'message.positionedFromParent', values, list }),
    ).toBe(expected)
  })

  it.each(['<b>x</b> {{name}}', '<names/>', '$& $1', '{{parent}}'])(
    'shows the name %s as typed',
    (name) => {
      const values = { name, parent: 'Card' }
      expect(toPlainText(i18n, { key: 'message.movedInto', values })).toBe(
        `${name} moved into Card`,
      )
    },
  )
})
