import { describe, expect, it } from 'vitest'
import {
  actionCases,
  differences,
  runCases,
  sceneCases,
} from './expected-results.ts'

const allCases = [...sceneCases, ...actionCases]

describe('Recorded cases', () => {
  it('includes 61 scenes and 363 actions', () => {
    expect(sceneCases).toHaveLength(61)
    expect(actionCases).toHaveLength(363)
  })

  it('gives each case its own name', () => {
    expect(new Set(allCases.map((c) => c.case)).size).toBe(424)
  })

  it('gives a position for every box', () => {
    const missing = [
      ...sceneCases.map((c) => ({ ...c, after: c.scene })),
      ...actionCases.map((c) => ({ ...c, after: c.result })),
    ].filter(({ after, positions }) => {
      const names = after.boxes.flatMap((b) => [
        b.name,
        ...(b.children ?? []).map((child) => child.name),
      ])
      return names.some((name) => positions[name]?.length !== 4)
    })
    expect(missing).toEqual([])
  })
})

describe('runCases', () => {
  it('returns nothing when every result matches', () => {
    const found = runCases(
      allCases,
      (c) => c,
      (c) => structuredClone(c),
    )
    expect(found).toEqual([])
  })

  it('names the case and the value that differs', () => {
    const found = runCases(
      sceneCases,
      (c) => c.positions,
      (c) =>
        c.case === 'scene 0'
          ? { ...c.positions, Card: [40, 150, 390, 442] }
          : c.positions,
      1,
    )
    expect(found).toEqual(['scene 0 > Card.3: expected 440, got 442'])
  })
})

describe('differences', () => {
  it('allows numbers to differ by the tolerance', () => {
    expect(differences([10, 20], [10.9, 20], 1)).toEqual([])
  })

  it('reports numbers that differ by more than the tolerance', () => {
    expect(differences([10, 20], [11.1, 20], 1)).toHaveLength(1)
  })

  it.each([
    ['missing and extra values', { a: 1 }, { b: 1 }, 2],
    ['reordered values', ['x', 'y'], ['y', 'x'], 2],
    ['a value in place of null', null, 0, 1],
    ['an object in place of a list', [], {}, 1],
  ])('reports %s', (_, expected, actual, count) => {
    expect(differences(expected, actual)).toHaveLength(count)
  })
})
