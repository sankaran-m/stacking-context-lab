import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import type { Message } from '../i18n/message.ts'
import { findComparison, stackBoxes } from './paint-order.ts'
import { explainLevels, explainOrder } from './reasons.ts'
import type { Scene } from './scene.ts'

const plain = { position: 'relative', zIndex: null } as const
const inFlow = { position: 'static', zIndex: null } as const
const keysOf = (messages: Message[]) => messages.map(({ key }) => key)

function compare(input: Scene, frontName: string, backName: string) {
  const boxes = stackBoxes(input)
  const find = (name: string) => boxes.find(({ box }) => box.name === name)!
  const covering = find(frontName)
  const covered = find(backName)
  const { a, b, context } = findComparison(covering, covered)
  const compared = { front: a!, back: b!, context }
  return { compared, covering, covered }
}

function orderIn(input: Scene, front: string, back: string) {
  const { compared, covering, covered } = compare(input, front, back)
  return explainOrder(compared, covering, covered)
}

describe('explainLevels', () => {
  const level = (zIndex: number) => ({ zIndex })

  it.each([
    ['different levels', level(2), level(1), 'higherLevel'],
    ['a level over normal flow', level(2), inFlow, 'aboveFlow'],
    ['normal flow over a negative level', inFlow, level(-1), 'belowFlow'],
    ['the same level', level(1), level(1), 'sameLevel'],
    ['two boxes in normal flow', inFlow, inFlow, 'bothInFlow'],
  ] as const)('names the rule for %s', (_, front, back, rule) => {
    const onStage = scene([parent('Back', back), parent('Front', front)])
    const inside = scene([
      parent('A', { children: [child('Back', back), child('Front', front)] }),
    ])
    expect(
      [onStage, inside].map((input) => {
        const [first] = explainLevels(compare(input, 'Front', 'Back').compared)
        return [first!.key, first!.values!.parent]
      }),
    ).toEqual([
      [`reason.${rule}`, undefined],
      [`reason.${rule}Inside`, 'A'],
    ])
  })

  describe('Top layer', () => {
    const open = { position: 'fixed', topLayer: 'popover' } as const

    it.each([
      [{ zIndex: 9999 }, 'topLayer.overPage'],
      [open, 'topLayer.both'],
    ] as const)('gives the reason over a box with %o', (back, key) => {
      const input = scene([parent('Back', back), parent('Front', open)])
      expect(explainLevels(compare(input, 'Front', 'Back').compared)).toEqual([
        { key, values: { front: 'Front', back: 'Back' } },
      ])
    })
  })

  describe('Level 0', () => {
    const reasonFor = (values: Parameters<typeof parent>[1]) =>
      explainLevels(
        compare(
          scene([parent('A', values), parent('B', { zIndex: 1 })]),
          'B',
          'A',
        ).compared,
      ).slice(1)

    it('comes from auto on a positioned box', () => {
      expect(reasonFor({ ...plain, options: ['opacity'] })).toEqual([
        { key: 'reason.zeroFromAuto', values: { name: 'A' } },
      ])
    })

    it('comes from the first option of a static box', () => {
      const options = ['filter', 'opacity'] as const
      expect(reasonFor({ ...inFlow, options: [...options] })).toEqual([
        {
          key: 'reason.zeroFromCss',
          values: { name: 'A', css: 'opacity: 0.95' },
        },
      ])
    })

    it('needs no reason when it is the z-index', () => {
      expect(reasonFor({ zIndex: 0 })).toEqual([])
    })

    it('needs no reason when levels match', () => {
      const input = scene([parent('A', plain), parent('B', plain)])
      expect(keysOf(explainLevels(compare(input, 'B', 'A').compared))).toEqual([
        'reason.sameLevel',
      ])
    })
  })
})

describe('explainOrder', () => {
  it('says first what holds the covered box, and then what brings the covering one', () => {
    const input = scene([
      parent('A', { children: [child('C')] }),
      parent('B', { children: [child('D')] }),
    ])
    expect(keysOf(orderIn(input, 'D', 'C'))).toEqual([
      'reason.heldByParent',
      'reason.parentCounts',
      'reason.sameLevel',
    ])
  })

  it('gives every cause of the stacking context that holds a box', () => {
    const input = scene([
      parent('A', { options: ['transform'], children: [child('C', plain)] }),
      parent('B'),
    ])
    expect(orderIn(input, 'B', 'C')[0]).toEqual({
      key: 'reason.groupedByParent',
      values: { parent: 'A', name: 'C' },
      list: ['z-index: 1', 'transform: translateZ(0)'],
    })
  })

  it('does not say that a parent holds a z-index with no effect', () => {
    const children = [child('C', { position: 'static', zIndex: 5 })]
    const input = scene([parent('A', { children }), parent('B')])
    expect(orderIn(input, 'B', 'C')[0]!.key).toBe('reason.groupedByParent')
  })

  it.each([
    ['covered', 'B', 'C', { zIndex: 1 }],
    ['covering', 'C', 'B', { zIndex: -1 }],
  ] as const)(
    'stacks a %s static child as part of its parent',
    (_, front, back, values) => {
      const input = scene([
        parent('A', { ...plain, children: [child('C', inFlow)] }),
        parent('B', values),
      ])
      expect(orderIn(input, front, back)[0]).toEqual({
        key: 'reason.staticChild',
        values: { name: 'C', parent: 'A' },
      })
    },
  )

  it('needs one sentence for a child behind its own parent', () => {
    const input = scene([
      parent('A', { ...plain, children: [child('C', { zIndex: -1 })] }),
    ])
    expect(orderIn(input, 'A', 'C')).toEqual([
      {
        key: 'reason.behindParent',
        values: { parent: 'A', name: 'C', value: -1 },
      },
    ])
  })
})
