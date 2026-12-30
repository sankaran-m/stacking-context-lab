import { describe, expect, it } from 'vitest'
import { contrast } from './contrast.ts'

const black = 'oklch(0% 0 0)'
const white = 'oklch(100% 0 0)'

describe('contrast', () => {
  it('returns 21 for black and white, in any order', () => {
    expect(contrast(black, white)).toBeCloseTo(21, 1)
    expect(contrast(white, black)).toBeCloseTo(21, 1)
  })

  it('returns 1 for two equal colors', () => {
    expect(contrast(white, white)).toBe(1)
  })
})
