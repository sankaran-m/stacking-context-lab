import { describe, expect, it } from 'vitest'

const rect = (left: number, width = 10) => new DOMRect(left, 0, width, 10)

describe('compareRects', () => {
  it('makes toEqual tell two places apart', () => {
    expect(rect(0)).not.toEqual(rect(1))
    expect(rect(0)).toEqual(rect(0))
  })

  it('makes toEqual tell two sizes apart, also inside other values', () => {
    expect([{ place: rect(0, 10) }]).not.toEqual([{ place: rect(0, 11) }])
    expect([{ place: rect(0, 10) }]).toEqual([{ place: rect(0, 10) }])
  })

  it('leaves every other value to toEqual', () => {
    expect({ left: 0 }).toEqual({ left: 0 })
    expect({ left: 0 }).not.toEqual({ left: 1 })
  })
})
