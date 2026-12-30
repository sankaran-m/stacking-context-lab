import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { findPlace, relocate, type Place } from './relocate.ts'
import { findBox, type Scene } from './scene.ts'

const start = scene([
  parent('A', { children: [child('C1'), child('C2')] }),
  parent('B'),
  parent('D', { children: [child('C3')] }),
])

/** The names in DOM order, such as "A(C1 C2) B". */
const order = ({ boxes }: Scene) =>
  boxes
    .map(({ name, children }) =>
      children.length > 0
        ? `${name}(${children.map((box) => box.name).join(' ')})`
        : name,
    )
    .join(' ')

describe('findPlace', () => {
  it.each([
    ['B', 'A', 0.1, 'before'],
    ['B', 'A', 0.25, 'inside'],
    ['B', 'A', 0.75, 'inside'],
    ['B', 'A', 0.9, 'after'],
    ['C1', 'B', 0.5, 'inside'],
    ['B', 'C1', 0.4, 'before'],
    ['B', 'C1', 0.6, 'after'],
    ['A', 'B', 0.4, 'before'],
    ['A', 'B', 0.6, 'after'],
  ])('puts %s, held over %s at %s, %s it', (id, target, height, side) => {
    expect(findPlace(start, id, target, height)).toEqual({ side, target })
  })

  it.each([
    ['a box over itself', 'B', 'B'],
    ['a box with children over a child of its own', 'A', 'C1'],
    ['a box with children over the child of another box', 'A', 'C3'],
    ['a box that is gone', 'missing', 'B'],
  ])('returns null for %s', (_, id, target) => {
    expect(findPlace(start, id, target, 0.5)).toBeNull()
  })

  it.each([0, 0.5, 1])('takes any box over the Stage, at %s', (height) => {
    const place = { side: 'inside', target: null }
    expect(findPlace(start, 'A', null, height)).toEqual(place)
  })
})

describe('relocate', () => {
  it.each<[string, Place, string]>([
    ['B', { side: 'before', target: 'A' }, 'B A(C1 C2) D(C3)'],
    ['A', { side: 'after', target: 'D' }, 'B D(C3) A(C1 C2)'],
    ['B', { side: 'inside', target: 'A' }, 'A(C1 C2 B) D(C3)'],
    ['B', { side: 'before', target: 'C2' }, 'A(C1 B C2) D(C3)'],
    ['C1', { side: 'after', target: 'C2' }, 'A(C2 C1) B D(C3)'],
    ['C1', { side: 'after', target: 'C3' }, 'A(C2) B D(C3 C1)'],
    ['C1', { side: 'inside', target: null }, 'A(C2) B D(C3) C1'],
    ['C1', { side: 'before', target: 'A' }, 'C1 A(C2) B D(C3)'],
    ['A', { side: 'inside', target: null }, 'B D(C3) A(C1 C2)'],
  ])('moves %s to %o', (id, place, expected) => {
    expect(order(relocate(start, id, place))).toBe(expected)
  })

  it('leaves everything that only a parent has behind', () => {
    const options = scene([
      parent('A', {
        options: ['opacity', 'transform'],
        display: 'flex',
        clip: true,
      }),
      parent('B'),
    ])
    const moved = relocate(options, 'A', { side: 'inside', target: 'B' })
    expect(Object.keys(findBox(moved, 'A')!.box).sort()).toEqual(
      Object.keys(child('A')).sort(),
    )
  })

  it.each([null, 'B'])(
    'leaves a box in the top layer, moved to %s',
    (target) => {
      const open = { position: 'fixed', topLayer: 'popover' } as const
      const from = scene([
        parent('A', { children: [child('C', open)] }),
        parent('B'),
      ])
      const moved = relocate(from, 'C', { side: 'inside', target })
      expect(findBox(moved, 'C')!.box).toMatchObject(open)
    },
  )

  it('makes a small child large enough for the Stage, with its solid fill', () => {
    const small = child('C', { width: 48, height: 40 })
    const moved = relocate(scene([parent('A', { children: [small] })]), 'C', {
      side: 'inside',
      target: null,
    })
    expect(moved.boxes[1]).toMatchObject({
      width: 120,
      height: 80,
      solid: true,
      children: [],
    })
  })

  it('makes a very large box fit the limits of a child', () => {
    const boxes = [parent('A', { width: 1200, height: 1100 }), parent('B')]
    const moved = relocate(scene(boxes), 'A', { side: 'inside', target: 'B' })
    expect(findBox(moved, 'A')!.box).toMatchObject({ width: 900, height: 900 })
  })
})
