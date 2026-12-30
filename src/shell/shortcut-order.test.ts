import { describe, expect, it } from 'vitest'
import en from '../i18n/en.json'
import { compareShortcuts, shortcutOrder } from './shortcut-order.ts'

describe('shortcutOrder', () => {
  it('has a place for every shortcut in the catalogue', () => {
    expect(shortcutOrder.toSorted()).toEqual(
      Object.keys(en.shortcut).toSorted(),
    )
  })
})

describe('compareShortcuts', () => {
  const sort = (...labels: string[]) =>
    labels
      .map((label) => ({ label }))
      .sort(compareShortcuts)
      .map(({ label }) => label)

  it('sorts by the order of help', () => {
    expect(sort('shortcut.help', 'shortcut.move', 'shortcut.undoRedo')).toEqual(
      ['shortcut.undoRedo', 'shortcut.move', 'shortcut.help'],
    )
  })

  it('puts a label without a place last', () => {
    expect(sort('shell.undo', 'shortcut.help', 'shortcut.move')).toEqual([
      'shortcut.move',
      'shortcut.help',
      'shell.undo',
    ])
  })
})
