import { describe, expect, it } from 'vitest'
import { toPseudo } from './pseudo.ts'

describe('toPseudo', () => {
  it('changes every letter outside names, CSS and placeholders', () => {
    expect(toPseudo('Set <b>{{name}}</b> to <css>z-index: auto</css>')).toBe(
      'ŠŠééţ <b>{{name}}</b> ţóó <css>z-index: auto</css>',
    )
  })
})
