import { describe, expect, it } from 'vitest'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import { firstFreeName, newBox, newChild } from './new-boxes.ts'
import { boxColors } from './scene.ts'

const label = { id: 'new', name: 'New' }
const corner = { left: 0, top: 0 }
const sceneOf = (count: number) =>
  scene(Array.from({ length: count }, (_, place) => parent(`Box ${place}`)))
const childrenOf = (count: number) =>
  Array.from({ length: count }, (_, place) => child(`Child ${place}`))

describe('newBox', () => {
  it('makes an absolute box of 200 × 200 with z-index 1', () => {
    const { box } = newBox(startingScene(), corner, label)
    expect(box).toMatchObject({
      ...label,
      position: 'absolute',
      zIndex: 1,
      width: 200,
      height: 200,
      children: [],
    })
  })

  it('starts from the visible corner, in whole pixels', () => {
    const { box } = newBox(sceneOf(0), { left: 120.4, top: 299.7 }, label)
    expect([box.x, box.y]).toEqual([120, 300])
  })

  it.each([
    [0, 80, 60],
    [1, 124, 96],
    [5, 300, 240],
    [6, 80, 60],
    [7, 124, 96],
  ])('steps on with %s boxes on the Stage, to %s, %s', (count, x, y) => {
    expect(newBox(sceneOf(count), corner, label).offset).toEqual({ x, y })
  })

  it('takes the next color for each box, and starts again', () => {
    const colors = Array.from(
      { length: 8 },
      (_, count) => newBox(sceneOf(count), corner, label).box.color,
    )
    expect(colors).toEqual([...boxColors.slice(1), 'gray', 'blue'])
  })
})

describe('newChild', () => {
  it('makes an absolute child of 112 × 112 with z-index 1', () => {
    expect(newChild(parent('A'), label).box).toMatchObject({
      ...label,
      position: 'absolute',
      zIndex: 1,
      width: 112,
      height: 112,
    })
  })

  it.each([
    [0, 16, 48],
    [1, 52, 80],
    [7, 268, 272],
  ])('steps on beside %s children, to %s, %s', (count, x, y) => {
    const box = parent('A', { children: childrenOf(count) })
    expect(newChild(box, label).offset).toEqual({ x, y })
  })

  it.each([
    ['blue', 0, 'amber'],
    ['blue', 2, 'purple'],
    ['purple', 0, 'gray'],
    ['teal', 1, 'green'],
  ] as const)(
    'has a color after its parent: %s with %s children gives %s',
    (color, count, expected) => {
      const box = parent('A', { color, children: childrenOf(count) })
      expect(newChild(box, label).box.color).toBe(expected)
    },
  )

  it('stays in the flow of a static parent', () => {
    const { box, offset } = newChild(parent('A', { position: 'static' }), label)
    expect(box).toMatchObject({ position: 'relative', x: 0, y: 0 })
    expect(offset).toEqual({ x: 0, y: 0 })
  })

  it('is absolute in a static parent with a transform, which holds it', () => {
    const box = parent('A', { position: 'static', options: ['transform'] })
    expect(newChild(box, label).box.position).toBe('absolute')
  })
})

describe('firstFreeName', () => {
  const nameOf = (place: number) => `Box ${place}`

  it('returns the first name in an empty scene', () => {
    expect(firstFreeName(scene([]), nameOf)).toBe('Box 1')
  })

  it('fills a gap, and counts the names of children too', () => {
    const boxes = [parent('Box 1', { children: [child('Box 2')] })]
    const taken = scene([...boxes, parent('Box 4')])
    expect(firstFreeName(taken, nameOf)).toBe('Box 3')
  })

  it('goes on after the last name', () => {
    const taken = scene([parent('Box 1'), parent('Box 2')])
    expect(firstFreeName(taken, nameOf)).toBe('Box 3')
  })

  it('ends for a translation that forgot the number', () => {
    expect(firstFreeName(scene([parent('Box')]), () => 'Box')).toBe('Box')
  })
})
