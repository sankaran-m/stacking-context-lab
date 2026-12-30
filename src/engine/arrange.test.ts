import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import {
  appendChild,
  insertCopy,
  neighborOf,
  removeBox,
  reorderBox,
} from './arrange.ts'
import type { Scene } from './scene.ts'

const start = scene([
  parent('A', { children: [child('C1'), child('C2'), child('C3')] }),
  parent('B'),
  parent('D', { children: [child('C4')] }),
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

describe('appendChild', () => {
  it('puts a child after the others', () => {
    expect(order(appendChild(start, 'A', child('new')))).toBe(
      'A(C1 C2 C3 new) B D(C4)',
    )
  })
})

describe('insertCopy', () => {
  const copy = { id: 'copy', name: 'copy' }

  it('puts the copy of a box after it, with its children', () => {
    const copied = insertCopy(start, 'A', copy)
    expect(order(copied)).toBe('A(C1 C2 C3) copy(C1 C2 C3) B D(C4)')
    expect(copied.boxes[1]!.id).toBe('copy')
  })

  it('puts the copy of a child after it, in the same parent', () => {
    expect(order(insertCopy(start, 'C1', copy))).toBe(
      'A(C1 copy C2 C3) B D(C4)',
    )
  })

  it('gives every copied child an id of its own', () => {
    const { boxes } = insertCopy(start, 'A', copy)
    const ids = boxes.flatMap(({ id, children }) => [
      id,
      ...children.map((box) => box.id),
    ])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('leaves the original alone', () => {
    const { boxes } = insertCopy(start, 'A', copy)
    expect(boxes[0]).toEqual(start.boxes[0])
  })
})

describe('removeBox', () => {
  it.each([
    ['A', 'B D(C4)'],
    ['C2', 'A(C1 C3) B D(C4)'],
    ['C4', 'A(C1 C2 C3) B D'],
    ['missing', 'A(C1 C2 C3) B D(C4)'],
  ])('leaves the rest in place without %s', (id, rest) => {
    expect(order(removeBox(start, id))).toBe(rest)
  })
})

describe('neighborOf', () => {
  it.each([
    ['C2', 'A'],
    ['A', 'B'],
    ['B', 'D'],
    ['D', 'B'],
  ])('returns the box to select after %s, which is %s', (id, neighbor) => {
    expect(neighborOf(start, id)).toBe(neighbor)
  })

  it('returns null for the only box', () => {
    expect(neighborOf(scene([parent('A')]), 'A')).toBeNull()
  })

  it('returns null for an unknown id', () => {
    expect(neighborOf(start, 'missing')).toBeNull()
  })
})

describe('reorderBox', () => {
  it.each([
    ['A', 1, 'B A(C1 C2 C3) D(C4)'],
    ['D', -1, 'A(C1 C2 C3) D(C4) B'],
    ['C1', 1, 'A(C2 C1 C3) B D(C4)'],
    ['C3', -1, 'A(C1 C3 C2) B D(C4)'],
  ] as const)('moves %s by %s place', (id, by, expected) => {
    expect(order(reorderBox(start, id, by))).toBe(expected)
  })

  it.each([
    ['A', -1],
    ['D', 1],
    ['C1', -1],
    ['C3', 1],
    ['C4', 1],
  ] as const)('keeps %s in its list when moved by %s', (id, by) => {
    expect(order(reorderBox(start, id, by))).toBe(order(start))
  })
})
