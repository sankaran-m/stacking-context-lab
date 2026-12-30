import { describe, expect, it } from 'vitest'
import { geometry } from '../../tests/helpers/build-geometry.ts'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { moveBox } from './move.ts'
import { findBox, type Position } from './scene.ts'

const at = geometry({ A: [200, 150, 400, 350], C: [218, 200, 330, 312] })
const withParent = (position: Position, childPosition: Position = 'absolute') =>
  scene([
    parent('A', {
      position,
      children: [child('C', { position: childPosition })],
    }),
  ])
const offsets = (...args: Parameters<typeof moveBox>) => {
  const { box } = findBox(moveBox(...args), args[1])!
  return [box.x, box.y]
}

describe('moveBox', () => {
  it('keeps a box that scrolls on the canvas', () => {
    const start = withParent('absolute')
    expect(offsets(start, 'A', { x: 50, y: 30 }, at)).toEqual([250, 180])
    expect(offsets(start, 'A', { x: -999, y: -999 }, at)).toEqual([0, 0])
    expect(offsets(start, 'A', { x: 9999, y: 9999 }, at)).toEqual([1400, 1300])
  })

  it('keeps a pinned box in the visible frame', () => {
    const start = withParent('fixed')
    expect(offsets(start, 'A', { x: 9999, y: 9999 }, at)).toEqual([680, 592])
  })

  it('keeps room for the parent of a contained child', () => {
    const moved = moveBox(withParent('absolute'), 'C', { x: -999, y: 0 }, at)
    const { box, parent } = findBox(moved, 'C')!
    expect([parent!.x, parent!.extraLeft, box.x]).toEqual([0, 200, 6])
  })

  it('lets a child that its parent does not contain leave it', () => {
    const start = withParent('static', 'absolute')
    const moved = moveBox(start, 'C', { x: -999, y: 0 }, at)
    expect(findBox(moved, 'C')!.box.x).toBe(16 - 218)
    expect(findBox(moved, 'A')!.box).toMatchObject({ x: 200, extraLeft: 0 })
  })

  it.each(['static', 'sticky', 'absolute'] as const)(
    'lets a child leave a %s parent that cuts off its content',
    (position) => {
      const inner = child('C', { position: 'relative' })
      const start = scene([
        parent('A', { position, clip: true, children: [inner] }),
      ])
      const moved = moveBox(start, 'C', { x: -999, y: 0 }, at)
      // It stops 8px from the edge of the canvas, where a parent that grows would need the room.
      expect(findBox(moved, 'C')!.box.x).toBe(16 - 210)
      expect(findBox(moved, 'A')!.box).toMatchObject({ x: 200, extraLeft: 0 })
    },
  )

  it('returns to the start exactly, whatever happened in between', () => {
    const start = withParent('absolute')
    expect(moveBox(start, 'C', { x: 0, y: 0 }, at)).toBe(start)
  })

  it('leaves static and unknown boxes alone', () => {
    const start = withParent('static')
    expect(moveBox(start, 'A', { x: 10, y: 10 }, at)).toBe(start)
    expect(moveBox(start, 'X', { x: 10, y: 10 }, at)).toBe(start)
  })

  it('leaves a box outside that is already there, but lets it come back', () => {
    const outside = geometry({ A: [850, 700, 1050, 900] })
    const start = scene([parent('A', { position: 'fixed', x: 850, y: 700 })])
    expect(offsets(start, 'A', { x: 5, y: 5 }, outside)).toEqual([850, 700])
    expect(offsets(start, 'A', { x: -5, y: 0 }, outside)).toEqual([845, 700])
  })
})
