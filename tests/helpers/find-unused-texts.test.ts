import { describe, expect, it } from 'vitest'
import { findUnusedTexts } from './find-unused-texts.ts'

describe('findUnusedTexts', () => {
  it.each([
    "text('a.b')",
    'text("a.b")',
    'text(`a.b`)',
    "<p title={text('a.b')} />",
    'text(`a.${name}`)',
  ])('accepts %s as a use', (code) => {
    expect(findUnusedTexts(['a.b'], [code])).toEqual([])
  })

  it.each([
    "// text('a.b')",
    "/* text('a.b') */",
    "<p>{/* text('a.b') */}</p>",
    "text('a.bc')",
    'text(`b.${name}`)',
    "// It's not used: text(\n'a'",
  ])('ignores %s', (code) => {
    expect(findUnusedTexts(['a.b'], [code])).toEqual(['a.b'])
  })

  it('counts both plural forms as one text', () => {
    const keys = ['a.b_one', 'a.b_other']
    expect(findUnusedTexts(keys, ["text('a.b')"])).toEqual([])
  })

  it('looks in every file', () => {
    expect(findUnusedTexts(['a.b', 'a.c'], ["'a.b'", "'a.c'"])).toEqual([])
  })
})
