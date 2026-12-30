import { describe, expect, it } from 'vitest'
import { edges, geometry } from '../../tests/helpers/build-geometry.ts'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { giveBackRoom, makeRoom, neededSize } from './growth.ts'
import { positions, type Position } from './scene.ts'

const own = edges([200, 150, 400, 350])
const pushed = edges([140, 100, 252, 212])
const children = [
  child('Absolute', { position: 'absolute', x: 10, y: 20 }),
  child('Relative', { position: 'relative', x: 10, y: 20 }),
  child('Fixed', { position: 'fixed', x: 10, y: 20 }),
]
const build = (position: Position) =>
  parent('A', { position, x: 60, y: 30, children })

describe('makeRoom', () => {
  it.each(['relative', 'absolute', 'fixed'] as const)(
    'moves the left and top edges of a %s parent outward',
    (position) => {
      const extended = makeRoom(build(position), own, pushed)
      expect(extended).toMatchObject({
        x: 60 - 68,
        y: 30 - 58,
        width: 200,
        height: 200,
        extraLeft: 68,
        extraTop: 58,
      })
    },
  )

  it('changes only the offsets that are measured from the parent', () => {
    const { children } = makeRoom(build('relative'), own, pushed)
    expect(children.map(({ x, y }) => [x, y])).toEqual([
      [78, 78],
      [10, 20],
      [10, 20],
    ])
  })

  it.each(['static', 'sticky'] as const)(
    'leaves a %s parent alone',
    (position) => {
      const start = build(position)
      expect(makeRoom(start, own, pushed)).toBe(start)
    },
  )

  it('changes nothing while the child is far enough inside', () => {
    const start = build('absolute')
    expect(makeRoom(start, own, edges([208, 158, 300, 300]))).toBe(start)
  })
})

describe('giveBackRoom', () => {
  const extended = scene([makeRoom(build('absolute'), own, pushed)])
  const place = (left: number, top: number) =>
    geometry({
      A: [132, 92, 400, 350],
      Absolute: [left, top, left + 112, top + 112],
      Relative: [300, 300, 350, 350],
      Fixed: [0, 0, 10, 10],
    }).boxes

  it('keeps room that a child still needs', () => {
    expect(giveBackRoom(extended, place(140, 100))).toBe(extended)
  })

  it('gives back the part that no child needs', () => {
    const [box] = giveBackRoom(extended, place(170, 100)).boxes
    expect(box).toMatchObject({ x: 22, y: -28, extraLeft: 38, extraTop: 58 })
  })

  it('restores the parent when the child is back inside', () => {
    const [box] = giveBackRoom(extended, place(208, 158)).boxes
    expect(box).toEqual(build('absolute'))
  })

  it('gives back everything when no contained child is left', () => {
    const [box] = extended.boxes
    const empty = scene([{ ...box!, children: [] }])
    expect(giveBackRoom(empty, place(0, 0)).boxes[0]).toMatchObject({
      x: 60,
      y: 30,
      extraLeft: 0,
      extraTop: 0,
    })
  })
})

describe('neededSize', () => {
  const boxes = geometry({
    A: [200, 150, 400, 350],
    Absolute: [300, 200, 500, 300],
    Relative: [210, 200, 300, 500],
    Fixed: [800, 700, 900, 790],
  }).boxes

  it.each(positions)('counts contained children of a %s parent', (position) => {
    expect(neededSize(build(position), boxes)).toEqual({
      // An absolute child is not contained by a static parent.
      width: position === 'static' ? 114 : 314,
      height: 364,
    })
  })

  it('counts a fixed child once the parent has transform or filter', () => {
    const start = parent('A', { children, options: ['filter'] })
    expect(neededSize(start, boxes)).toEqual({ width: 714, height: 654 })
  })
})
