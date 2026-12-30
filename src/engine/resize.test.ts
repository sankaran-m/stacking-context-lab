import { describe, expect, it } from 'vitest'
import { edges, geometry } from '../../tests/helpers/build-geometry.ts'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { findHandles, handles, resizeBox, type Handle } from './resize.ts'
import type { ParentBox } from './scene.ts'

type Values = Partial<Omit<ParentBox, 'options'>> & { shift?: boolean }

/** Pulls a handle of a relative box at 40, 150 and returns its left, top, width and height. */
function pull(
  size: [width: number, height: number],
  handle: Handle,
  by: [x: number, y: number],
  { shift = false, ...values }: Values = {},
) {
  const [width, height] = size
  const start = scene([
    parent('A', { position: 'relative', x: 0, y: 0, width, height, ...values }),
  ])
  const at = geometry({
    A: [40, 150, 40 + width, 150 + height],
    C: [58, 200, 170, 312],
  })
  const { boxes } = resizeBox(
    start,
    'A',
    handle,
    { x: by[0], y: by[1] },
    at,
    !shift,
  )
  const box = boxes[0]!
  return [box.x, box.y, box.width, box.height]
}

describe('resizeBox', () => {
  it('snaps an edge to 10px', () => {
    expect(pull([350, 290], 'e', [47, 0])).toEqual([0, 0, 400, 290])
  })

  it('snaps an edge to the length of the other side', () => {
    expect(pull([400, 290], 'e', [-103, 0])).toEqual([0, 0, 290, 290])
  })

  it('keeps the proportions at a corner', () => {
    expect(pull([290, 290], 'se', [44, 10])).toEqual([0, 0, 330, 330])
  })

  it('sizes both sides freely at a corner while Shift is held', () => {
    expect(pull([330, 330], 'se', [44, 10], { shift: true })).toEqual([
      0, 0, 370, 340,
    ])
  })

  it('keeps the opposite side in place at the left and top', () => {
    expect(pull([200, 200], 'nw', [-20, -20])).toEqual([-20, -20, 220, 220])
    expect(pull([300, 200], 'w', [51, 0])).toEqual([50, 0, 250, 200])
  })

  it('stops at the smallest and largest size', () => {
    expect(pull([200, 200], 'e', [-999, 0])).toEqual([0, 0, 120, 200])
    expect(pull([200, 200], 's', [0, -999])).toEqual([0, 0, 200, 80])
    expect(pull([200, 200], 'e', [9999, 0])).toEqual([0, 0, 1200, 200])
  })

  it('stops at the edge of the canvas', () => {
    expect(pull([200, 200], 'w', [-999, 0])).toEqual([-40, 0, 240, 200])
  })

  it('keeps a parent as large as its children need', () => {
    const children = [child('C')]
    expect(pull([200, 200], 'e', [-999, 0], { children })).toEqual([
      0, 0, 144, 200,
    ])
  })

  it('makes a parent that cuts off its content as small as any other', () => {
    const values = { children: [child('C')], clip: true }
    expect(pull([200, 200], 'e', [-999, 0], values)).toEqual([0, 0, 120, 200])
  })

  it('stores the size without the room added on the left', () => {
    const extended = { extraLeft: 50, width: 150 }
    expect(pull([200, 200], 'e', [47, 0], extended)[2]).toBe(200)
  })

  it('changes nothing until the handle moves', () => {
    expect(pull([226, 188], 'se', [0, 0])).toEqual([0, 0, 226, 188])
  })
})

describe('findHandles', () => {
  const large = edges([0, 0, 200, 200])

  it.each(['relative', 'absolute', 'fixed'] as const)(
    'gives a %s box all eight handles',
    (position) => {
      expect(findHandles(child('C', { position }), large)).toEqual(handles)
    },
  )

  it.each(['static', 'sticky'] as const)(
    'gives a %s box three handles',
    (position) => {
      expect(findHandles(child('C', { position }), large)).toEqual([
        'e',
        'se',
        's',
      ])
    },
  )

  it('leaves out the middle of an edge shorter than 64px', () => {
    const box = child('C')
    expect(findHandles(box, edges([0, 0, 63, 64]))).toEqual([
      'nw',
      'ne',
      'e',
      'se',
      'sw',
      'w',
    ])
    expect(findHandles(box, edges([0, 0, 64, 63]))).not.toContain('e')
  })
})
