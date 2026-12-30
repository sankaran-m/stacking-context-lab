import { describe, expect, it } from 'vitest'
import { listParts, toPlainText } from './format.ts'
import { i18n } from './i18n.ts'
import { pseudoLanguage, toPseudo } from './pseudo.ts'

const join = (language: string, items: string[]) =>
  listParts(language, items)
    .map(({ value }) => value)
    .join('')

describe('lists', () => {
  it('follow the rules of the language', () => {
    expect(join('en', ['A', 'B', 'C'])).toBe('A, B, and C')
    expect(join('de', ['A', 'B', 'C'])).toBe('A, B und C')
  })
})

describe('plain text', () => {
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
  ])('chooses the plural for %j', (list, expected) => {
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

describe('the test language', () => {
  it('changes every letter outside names, CSS and placeholders', () => {
    expect(toPseudo('Set <b>{{name}}</b> to <css>z-index: auto</css>')).toBe(
      'ŠŠééţ <b>{{name}}</b> ţóó <css>z-index: auto</css>',
    )
  })

  it('falls back to English for a missing text', () => {
    const other = i18n.cloneInstance({ lng: pseudoLanguage })
    const shell = { redo: toPseudo('Redo') }
    other.addResourceBundle(pseudoLanguage, 'translation', { shell })
    expect(toPlainText(other, { key: 'shell.undo' })).toBe('Undo')
    expect(toPlainText(other, { key: 'shell.redo' })).toBe(toPseudo('Redo'))
  })
})
