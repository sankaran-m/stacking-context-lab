import { describe, expect, it } from 'vitest'
import {
  edges,
  geometry,
  overlapping,
} from '../../tests/helpers/build-geometry.ts'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import type { Geometry } from './geometry.ts'
import { findOverlaps, intersect } from './overlaps.ts'
import { stackBoxes, type StackedBox } from './paint-order.ts'
import type { Scene } from './scene.ts'

function overlapsIn(input: Scene, name: string, places: Geometry) {
  const boxes = stackBoxes(input)
  const selected = boxes.find(({ box }) => box.name === name)!
  const { covering, covered } = findOverlaps(boxes, selected, places)
  const names = (found: StackedBox[]) => found.map(({ box }) => box.name)
  return { covering: names(covering), covered: names(covered) }
}

describe('findOverlaps', () => {
  it('separates the boxes in front from the boxes behind', () => {
    const input = scene([
      parent('A', { zIndex: 3 }),
      parent('B', { zIndex: 2 }),
      parent('C', { zIndex: 1 }),
    ])
    expect(overlapsIn(input, 'B', overlapping(input))).toEqual({
      covering: ['A'],
      covered: ['C'],
    })
  })

  it.each([
    ['1px to the side', [99, 0, 200, 100], []],
    ['1px below', [0, 99, 100, 200], []],
    ['1px in both directions', [99, 99, 200, 200], []],
    ['1.5px in both directions', [98.5, 98.5, 200, 200], ['B']],
  ] as const)('needs more than %s', (_, place, covering) => {
    const input = scene([parent('A'), parent('B')])
    const places = geometry({ A: [0, 0, 100, 100], B: [...place] })
    expect(overlapsIn(input, 'A', places).covering).toEqual(covering)
  })

  describe('Child and parent', () => {
    const withChild = (zIndex: number) =>
      scene([
        parent('A', {
          position: 'relative',
          zIndex: null,
          children: [child('C', { zIndex })],
        }),
      ])
    const resting = withChild(1)
    const behind = withChild(-1)

    it.each(['A', 'C'])(
      'leaves out a child that rests on its parent for %s',
      (name) => {
        expect(overlapsIn(resting, name, overlapping(resting))).toEqual({
          covering: [],
          covered: [],
        })
      },
    )

    it('includes the parent that covers its own child', () => {
      expect(overlapsIn(behind, 'C', overlapping(behind)).covering).toEqual([
        'A',
      ])
    })

    it('includes the child that a parent covers', () => {
      expect(overlapsIn(behind, 'A', overlapping(behind)).covered).toEqual([
        'C',
      ])
    })
  })
})

describe('intersect', () => {
  it('gives the area that two boxes share', () => {
    expect(
      intersect(edges([0, 0, 100, 100]), edges([40, -20, 200, 60])),
    ).toEqual(edges([40, 0, 100, 60]))
  })
})
