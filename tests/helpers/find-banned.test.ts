import { describe, expect, it } from 'vitest'
import { findBanned } from './find-banned.ts'

describe('findBanned', () => {
  it.each([
    ['em dash', 'a \u2014 b'],
    // Written in two parts, because this file is checked too.
    ['em dash', 'a &' + 'mdash; b'],
    ['emoji', '\u{1F916}'],
    ['emoji', '\u2705'],
    ['filler character', '\u1E8B'],
  ])('finds an %s in "%s"', (name, text) => {
    expect(findBanned(`fine\n${text}`)).toEqual([`line 2: ${name}`])
  })

  it('accepts other symbols', () => {
    expect(findBanned('× ± · ’ \u2013 → ⌘')).toEqual([])
  })
})
