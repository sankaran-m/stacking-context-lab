import { describe, expect, it } from 'vitest'
import { assertDefined } from './assert-defined.ts'

describe('assertDefined', () => {
  it.each([0, '', false])('returns the value %s', (value) => {
    expect(assertDefined(value, 'value')).toBe(value)
  })

  it.each([null, undefined])('names what is missing for %s', (value) => {
    expect(() => assertDefined(value, 'canvas')).toThrow('Missing canvas')
  })
})
