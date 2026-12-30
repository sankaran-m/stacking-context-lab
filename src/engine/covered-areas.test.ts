import { describe, expect, it } from 'vitest'
import {
  edges,
  geometry,
  overlapping,
} from '../../tests/helpers/build-geometry.ts'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import { findCoveredAreas } from './covered-areas.ts'
import type { Geometry } from './geometry.ts'
import { findOverlaps } from './overlaps.ts'
import { stackBoxes } from './paint-order.ts'
import type { Position, Scene } from './scene.ts'

function areasIn(input: Scene, name: string, places: Geometry) {
  const boxes = stackBoxes(input)
  const selected = boxes.find(({ box }) => box.name === name)!
  const { covering } = findOverlaps(boxes, selected, places)
  return findCoveredAreas(input, selected, covering, places)
}

describe('findCoveredAreas', () => {
  it('finds only the area where Header covers Modal in the starting scene', () => {
    const places = geometry({
      Header: [40, 24, 640, 120],
      Card: [40, 150, 390, 440],
      Modal: [190, 74, 450, 264],
      'Section 1': [40, 354, 640, 594],
      'Section 2': [40, 618, 640, 858],
    })
    expect(areasIn(startingScene(), 'Modal', places)).toEqual([
      {
        id: 'Header',
        area: edges([190, 74, 450, 120]),
        isCoveringPinned: true,
        isSelectedPinned: true,
      },
    ])
  })

  describe('Child of a covering box', () => {
    const input = scene([
      parent('A'),
      parent('B', { zIndex: 2, children: [child('C')] }),
    ])
    const areasWith = (C: [number, number, number, number]) =>
      areasIn(
        input,
        'A',
        geometry({ A: [0, 0, 200, 200], B: [100, 0, 300, 200], C }),
      ).map(({ id }) => id)

    it('adds nothing when its parent covers the same area', () => {
      expect(areasWith([120, 40, 180, 100])).toEqual(['B'])
    })

    it('adds nothing when it only sticks out beyond the covered box', () => {
      expect(areasWith([120, -50, 180, 100])).toEqual(['B'])
    })

    it('adds its area when it covers more than its parent', () => {
      expect(areasWith([50, 40, 180, 100])).toEqual(['B', 'C'])
    })

    it('adds its area when its parent is behind the box', () => {
      const plain = { position: 'relative', zIndex: null } as const
      const behind = scene([
        parent('B', { ...plain, children: [child('C', { zIndex: 2 })] }),
        parent('A'),
      ])
      const areas = areasIn(behind, 'A', overlapping(behind))
      expect(areas.map(({ id }) => id)).toEqual(['C'])
    })

    it('adds its area when its parent is somewhere else', () => {
      const places = geometry({
        A: [0, 0, 200, 200],
        B: [300, 0, 400, 200],
        C: [100, 0, 180, 100],
      })
      expect(areasIn(input, 'A', places).map(({ id }) => id)).toEqual(['C'])
    })
  })

  it.each([
    ['absolute', 'fixed', false, true],
    ['fixed', 'absolute', true, false],
  ] as const)(
    'says what holds still when %s is covered by %s',
    (selected, covering, isSelectedPinned, isCoveringPinned) => {
      const box = (position: Position, zIndex: number) => ({ position, zIndex })
      const input = scene([
        parent('A', box(selected, 1)),
        parent('B', box(covering, 2)),
      ])
      const places = geometry({ A: [0, 0, 100, 100], B: [0, 0, 100, 100] })
      expect(areasIn(input, 'A', places)).toMatchObject([
        { isSelectedPinned, isCoveringPinned },
      ])
    },
  )
})
