import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { checkAnchor, checkLevel, describeAnchor } from './describe-anchor.ts'
import { stackBoxes } from './paint-order.ts'
import type { Option, Position } from './scene.ts'

const fixed = child('C', { position: 'fixed', zIndex: null })
const parentWith = (options: Option[], zIndex: number | null = null) =>
  parent('A', { position: 'relative', zIndex, options, children: [fixed] })

describe('describeAnchor', () => {
  const keysOf = (position: Position, stickyTop = 0) => {
    const box = child('C', { position, stickyTop })
    const inside = describeAnchor({ box, parent: parentWith([]) })
    const onStage = describeAnchor({ box: parent('C', box), parent: null })
    return [onStage, inside].map((messages) => messages.map(({ key }) => key))
  }

  it.each(['static', 'relative', 'fixed'] as const)(
    'gives one sentence for %s, on the Stage and in a parent',
    (position) => {
      const key = `positioned.${position}`
      expect(keysOf(position)).toEqual([[key], [key]])
    },
  )

  it('adds that a sticky child never leaves its parent', () => {
    expect(keysOf('sticky')).toEqual([
      ['positioned.sticky'],
      ['positioned.sticky', 'positioned.stickyChild'],
    ])
  })

  it('gives the distance where a sticky box sticks', () => {
    const box = parent('A', { position: 'sticky', stickyTop: 20 })
    expect(describeAnchor({ box, parent: null })).toEqual([
      { key: 'positioned.stickyDistance', values: { distance: 20 } },
    ])
  })

  it('names the parent that anchors an absolute child', () => {
    expect(describeAnchor({ box: child('C'), parent: parentWith([]) })).toEqual(
      [{ key: 'positioned.absoluteInParent', values: { parent: 'A' } }],
    )
  })

  it('skips a static parent of an absolute child', () => {
    expect(
      describeAnchor({
        box: child('C'),
        parent: parent('A', { position: 'static' }),
      }),
    ).toEqual([{ key: 'positioned.absoluteOnStage' }])
  })
})

describe('checkAnchor', () => {
  it.each([[[]], [['isolation', 'opacity']]] as [Option[]][])(
    'passes when the parent uses %s',
    (options) => {
      expect(checkAnchor(fixed, parentWith(options)).hasPassed).toBe(true)
    },
  )

  it.each([
    [['transform'], 'transform'],
    [['filter'], 'filter'],
    [['transform', 'filter'], 'transform'],
  ] as [Option[], string][])(
    'fails when the parent uses %s',
    (options, property) => {
      const { hasPassed, detail } = checkAnchor(fixed, parentWith(options))
      expect(hasPassed).toBe(false)
      expect(detail.values).toEqual({ name: 'C', parent: 'A', property })
    },
  )
})

describe('Top layer', () => {
  const open = { position: 'fixed', topLayer: 'popover' } as const

  it('is mentioned before the offsets, with or without a parent', () => {
    const box = child('C', open)
    const messages = [
      describeAnchor({ box, parent: parentWith(['transform']) }),
      describeAnchor({ box: parent('C', open), parent: null }),
    ]
    expect(messages.map((list) => list.map(({ key }) => key))).toEqual([
      ['topLayer.childAnchor', 'positioned.fixed'],
      ['topLayer.boxAnchor', 'positioned.fixed'],
    ])
  })

  it('replaces the level of a parent that holds a fixed child', () => {
    const [stacked] = stackBoxes(scene([parent('A', open)]))
    expect(checkLevel(fixed, stacked!)).toMatchObject({
      hasPassed: false,
      detail: {
        key: 'topLayer.heldDetail',
        values: { parent: 'A' },
        list: ['popover'],
      },
    })
  })
})

describe('checkLevel', () => {
  const check = (options: Option[], zIndex: number | null) => {
    const [stacked] = stackBoxes(scene([parentWith(options, zIndex)]))
    return checkLevel(fixed, stacked!)
  }

  it('passes when the parent is not a stacking context', () => {
    expect(check([], null)).toMatchObject({
      hasPassed: true,
      title: { values: { value: 'auto' } },
    })
  })

  it('fails with every cause and the level of the parent', () => {
    expect(check(['opacity'], 3)).toMatchObject({
      hasPassed: false,
      title: { values: { value: 'auto', parent: 'A' } },
      detail: {
        values: { parent: 'A', level: 3 },
        list: ['z-index: 3', 'opacity: 0.95'],
      },
    })
  })
})
