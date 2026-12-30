import { describe, expect, it } from 'vitest'
import {
  actionCases,
  differences,
  runCases,
  sceneCases,
} from './expected-results.ts'

describe('expected results', () => {
  it('has 61 scenes and 363 actions, each with its own name', () => {
    expect(sceneCases).toHaveLength(61)
    expect(actionCases).toHaveLength(363)
    const names = [...sceneCases, ...actionCases].map((c) => c.case)
    expect(new Set(names).size).toBe(424)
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

  it('passes when every result matches', () => {
    const all = [...sceneCases, ...actionCases]
    expect(
      runCases(
        all,
        (c) => c,
        (c) => structuredClone(c),
      ),
    ).toEqual([])
  })

  it('fails and names the case when one value differs', () => {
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
  it('allows numbers to differ by the tolerance only', () => {
    expect(differences([10, 20], [10.9, 20], 1)).toEqual([])
    expect(differences([10, 20], [11.1, 20], 1)).toHaveLength(1)
  })

  it('reports missing, extra and reordered values', () => {
    expect(differences({ a: 1 }, { b: 1 })).toHaveLength(2)
    expect(differences(['x', 'y'], ['y', 'x'])).toHaveLength(2)
    expect(differences(null, 0)).toHaveLength(1)
    expect(differences([], {})).toHaveLength(1)
  })
})
