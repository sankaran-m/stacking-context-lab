import { describe, expect, it } from 'vitest'
import { edges, geometry } from '../../tests/helpers/build-geometry.ts'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import {
  describeClipping,
  findClippingParent,
  findMissingParts,
  visibleBoxes,
} from './clipping.ts'
import type { FoundBox, ParentBox } from './scene.ts'

const own = [100, 100, 300, 300] as const
const inner = child('C')
const build = (values: Parameters<typeof parent>[1] = {}) =>
  parent('A', { clip: true, children: [inner], ...values })
const find = (outer: ParentBox): FoundBox => ({ box: inner, parent: outer })

describe('findClippingParent', () => {
  it('returns the parent only if it cuts off its content', () => {
    const [clips, grows] = [build(), build({ clip: false })]
    expect(findClippingParent(find(clips))).toBe(clips)
    expect(findClippingParent(find(grows))).toBeNull()
  })

  it('leaves out a child that is positioned from somewhere else', () => {
    expect(findClippingParent(find(build({ position: 'static' })))).toBeNull()
  })

  it('leaves out a child in the top layer', () => {
    const box = child('C', { position: 'fixed', topLayer: 'popover' })
    const outer = build({ options: ['transform'] })
    expect(findClippingParent({ box, parent: outer })).toBeNull()
  })

  it('returns nothing for a box on the Stage', () => {
    expect(findClippingParent({ box: build(), parent: null })).toBeNull()
  })
})

describe('visibleBoxes', () => {
  const place = geometry({ A: [...own], C: [250, 250, 400, 400] }).boxes

  it('ends a child at the inner side of the border', () => {
    expect(visibleBoxes(scene([build()]), place)).toEqual({
      A: place.A,
      C: edges([250, 250, 298, 298]),
    })
  })

  it('changes nothing without clipping', () => {
    expect(visibleBoxes(scene([build({ clip: false })]), place)).toEqual(place)
  })
})

describe('findMissingParts', () => {
  const find4 = (corners: [number, number, number, number]) =>
    findMissingParts(
      { box: inner, parent: build() },
      geometry({ A: [...own], C: corners }).boxes,
    )

  it.each([
    ['right', [200, 150, 400, 200], [[298, 150, 400, 200]]],
    ['left', [50, 150, 200, 200], [[50, 150, 102, 200]]],
    ['top', [150, 50, 200, 200], [[150, 50, 200, 102]]],
    ['bottom', [150, 200, 200, 350], [[150, 298, 200, 350]]],
  ] as const)('finds what sticks out on the %s', (_, corners, expected) => {
    expect(find4([...corners])).toEqual(
      expected.map(([left, top, right, bottom]) =>
        edges([left, top, right, bottom]),
      ),
    )
  })

  it('returns parts that do not overlap for a box larger than its parent', () => {
    expect(find4([0, 0, 400, 400])).toEqual([
      edges([0, 0, 400, 102]),
      edges([0, 102, 102, 298]),
      edges([298, 102, 400, 298]),
      edges([0, 298, 400, 400]),
    ])
  })

  it('returns the whole box if none of it can be seen', () => {
    expect(find4([350, 350, 400, 400])).toEqual([edges([350, 350, 400, 400])])
  })

  it('ignores less than a pixel, which comes from rounding', () => {
    expect(find4([200, 200, 298.6, 298.6])).toEqual([])
  })

  it('returns nothing without clipping', () => {
    const found = { box: inner, parent: build({ clip: false }) }
    const { boxes } = geometry({ A: [...own], C: [0, 0, 400, 400] })
    expect(findMissingParts(found, boxes)).toEqual([])
  })
})

describe('describeClipping', () => {
  it('names the children that are not cut off', () => {
    const children = [
      child('C', { position: 'fixed' }),
      child('D'),
      child('E', { position: 'fixed' }),
    ]
    expect(describeClipping(build({ children }))).toEqual([
      { key: 'clip.note', values: { name: 'A' } },
      { key: 'clip.notCutOff', values: { parent: 'A' }, list: ['C', 'E'] },
    ])
  })

  it('adds nothing if all of them are', () => {
    expect(describeClipping(build())).toHaveLength(1)
  })
})
